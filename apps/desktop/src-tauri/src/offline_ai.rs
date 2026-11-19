use crate::{launcher_only, package_file, packages::Manifest};
use reqwest::blocking::Client;
use serde::Deserialize;
use sha2::{Digest, Sha256};
use std::{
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

#[derive(Deserialize)]
pub struct Game {
    pub slug: String,
    #[serde(flatten)]
    pub manifest: Manifest,
    files: Vec<Asset>,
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
    for asset in &game.files {
        progress(total)?;
        let res = client
            .get(&asset.url)
            .header("Accept-Encoding", "identity")
            .send()
            .map_err(|_| "network")?;
        if !res.status().is_success() {
            return Err("unavailable".into());
        }
        if res.content_length().is_some_and(|n| n != asset.bytes) {
            return Err("changed".into());
        }
        zip.start_file(&asset.path, options)
            .map_err(|_| "storage")?;
        let mut source = res.take(asset.bytes + 1);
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
            zip.write_all(&buf[..n]).map_err(|_| "storage")?;
            progress(total + count)?;
        }
        if count != asset.bytes || format!("{:x}", hash.finalize()) != asset.sha256 {
            return Err("changed".into());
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
