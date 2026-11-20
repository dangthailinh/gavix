use crate::{launcher_only, package_file, packages::Manifest};
use reqwest::blocking::Client;
use serde::Deserialize;
use sha2::{Digest, Sha256};
use std::{
    collections::BTreeMap,
    fs::File,
    io::{Read, Write},
    path::Path,
    sync::{LazyLock, Mutex},
};
use tauri::{AppHandle, Manager, WebviewWindow};
use zip::{write::SimpleFileOptions, CompressionMethod, ZipWriter};

#[derive(Deserialize)]
struct Asset {
    path: String,
    url: String,
    bytes: u64,
    sha256: String,
}

impl Asset {
    // A workstation can prefetch publisher assets before installing a whole library.
    // Only verified bytes may replace a network transfer. A bad cache entry is a miss.
    fn open(&self, client: &Client, root: &Path) -> Result<Box<dyn Read>, String> {
        use std::io::{Seek, SeekFrom};
        let cached = root.join("prefetch").join(&self.sha256);
        if let Ok(mut file) = File::open(cached) {
            if file.metadata().is_ok_and(|s| s.len() == self.bytes) {
                let mut hash = Sha256::new();
                if std::io::copy(&mut Read::take(&mut file, self.bytes + 1), &mut hash).is_ok()
                    && format!("{:x}", hash.finalize()) == self.sha256
                    && file.seek(SeekFrom::Start(0)).is_ok()
                {
                    return Ok(Box::new(file));
                }
            }
        }
        let res = client
            .get(&self.url)
            .header("Accept-Encoding", "identity")
            .send()
            .map_err(|_| "network")?;
        if !res.status().is_success() {
            return Err("unavailable".into());
        }
        if res.content_length().is_some_and(|n| n != self.bytes) {
            return Err("changed".into());
        }
        Ok(Box::new(res))
    }
}

#[derive(Deserialize)]
pub struct Game {
    pub slug: String,
    #[serde(flatten)]
    pub manifest: Manifest,
}
#[derive(Deserialize)]
struct Sources {
    files: Vec<Asset>,
    #[serde(default)]
    rewrites: BTreeMap<String, String>,
}

static SOURCES: LazyLock<BTreeMap<String, Sources>> = LazyLock::new(|| {
    serde_json::from_str(include_str!("../resources/offline-sources.json"))
        .expect("catalog sources")
});

impl Sources {
    fn rewrite_text(&self, path: &str) -> bool {
        !self.rewrites.is_empty()
            && matches!(
                path.rsplit('.').next(),
                Some("html" | "js" | "mjs" | "css" | "json" | "gltf")
            )
    }
}

pub static GAMES: LazyLock<Vec<Game>> = LazyLock::new(|| {
    serde_json::from_str(include_str!("../../../web/src/data/offline-ai.json"))
        .expect("reviewed catalog")
});

pub fn release(id: &str) -> Option<&'static Game> {
    GAMES.iter().find(|g| g.manifest.release_id == id)
}

// Only the bundled catalog selects a remote resource. Verify each publisher file before activation.
pub fn download(
    game: &Game,
    client: &Client,
    stage: &Path,
    mut progress: impl FnMut(u64) -> Result<(), String>,
) -> Result<Manifest, String> {
    let m = &game.manifest;
    let mut total = 0;
    if fs2::available_space(stage.parent().ok_or("storage")?).map_err(|_| "storage")?
        < m.bytes + 65536
    {
        return Err("space".into());
    }
    let mut zip = ZipWriter::new(File::create(stage).map_err(|_| "storage")?);
    let options = SimpleFileOptions::default().compression_method(CompressionMethod::Stored);
    let sources = SOURCES.get(&m.release_id).ok_or("manifest")?;
    for asset in &sources.files {
        progress(total)?;
        let source = asset.open(client, stage.parent().ok_or("storage")?)?;
        zip.start_file(&asset.path, options)
            .map_err(|_| "storage")?;
        if asset.bytes > 32 * 1024 * 1024 {
            return Err("size".into());
        }
        let mut text = sources.rewrite_text(&asset.path).then(Vec::new);
        let mut source = source.take(asset.bytes + 1);
        let mut hash = Sha256::new();
        let mut count = 0;
        let mut buf = [0; 65536];
        loop {
            let n = source.read(&mut buf).map_err(|_| "network")?;
            if n == 0 {
                break;
            }
            count += n as u64;
            if count > asset.bytes {
                return Err("changed".into());
            }
            hash.update(&buf[..n]);
            if let Some(data) = &mut text {
                data.extend_from_slice(&buf[..n]);
            } else {
                zip.write_all(&buf[..n]).map_err(|_| "storage")?;
            }
            progress(total + count)?;
        }
        if count != asset.bytes || format!("{:x}", hash.finalize()) != asset.sha256 {
            return Err("changed".into());
        }
        // Rebase only reviewed URLs in verified text. Assets keep working without an Internet origin.
        if let Some(data) = text {
            let mut data = String::from_utf8(data).map_err(|_| "archive")?;
            for (source, local) in &sources.rewrites {
                if data.contains(source) {
                    data = data.replace(source, local);
                }
            }
            zip.write_all(data.as_bytes()).map_err(|_| "storage")?;
        }
        total += count;
    }
    let file = zip.finish().map_err(|_| "storage")?;
    file.sync_all().map_err(|_| "storage")?;
    let mut installed = m.clone();
    installed.bytes = file.metadata().map_err(|_| "storage")?.len();
    drop(file);
    let mut hash = Sha256::new();
    std::io::copy(&mut File::open(stage).map_err(|_| "storage")?, &mut hash)
        .map_err(|_| "storage")?;
    installed.sha256 = format!("{:x}", hash.finalize());
    package_file::validate(
        stage,
        installed.bytes,
        &installed.sha256,
        &installed.entry_point,
    )?;
    Ok(installed)
}

#[derive(Default)]
pub struct Selection(Mutex<Option<String>>);

pub fn select(app: &AppHandle, arg: &str) -> bool {
    let Some(game) = GAMES
        .iter()
        .find(|g| arg == format!("gavix://install/{}", g.slug))
    else {
        return false;
    };
    if let Ok(mut selection) = app.state::<Selection>().0.lock() {
        *selection = Some(game.manifest.title.clone());
    }
    true
}

#[tauri::command]
pub fn take_offline_selection(
    window: WebviewWindow,
    app: AppHandle,
) -> Result<Option<String>, String> {
    launcher_only(&window)?;
    let state = app.state::<Selection>();
    let mut selection = state.0.lock().map_err(|_| "storage")?;
    Ok(selection.take())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;
    #[test]
    fn each_offline_release_has_a_complete_unique_source_list() {
        let mut games = HashSet::new();
        let mut releases = HashSet::new();
        let mut slugs = HashSet::new();
        for game in GAMES.iter() {
            let m = &game.manifest;
            assert!(m.valid() && games.insert(&m.game_id) && releases.insert(&m.release_id));
            assert!(slugs.insert(&game.slug));
            let source = &SOURCES[&m.release_id];
            let mut names = HashSet::new();
            assert_eq!(m.bytes, source.files.iter().map(|f| f.bytes).sum::<u64>());
            assert!(source.files.iter().any(|f| f.path == m.entry_point));
            for asset in &source.files {
                assert!(asset.bytes > 0 && asset.bytes <= 32 * 1024 * 1024);
                assert!(
                    asset.sha256.len() == 64 && asset.sha256.bytes().all(|c| c.is_ascii_hexdigit())
                );
                assert!(names.insert(asset.path.to_ascii_lowercase()));
                assert!(
                    package_file::asset_mime(&asset.path).is_some(),
                    "{}",
                    asset.path
                );
                assert!(asset.url.starts_with("https://"));
            }
        }
        assert_eq!(SOURCES.len(), releases.len());
    }
}
