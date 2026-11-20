use sha2::{Digest, Sha256};
use std::{
    collections::HashSet,
    fs::File,
    io::{Read, Write},
    path::Path,
};
use zip::ZipArchive;
pub const MAX: u64 = 100 * 1024 * 1024;
const ENTRY: u64 = 32 * 1024 * 1024;
pub fn asset_mime(name: &str) -> Option<&'static str> {
    Some(
        match name.rsplit('.').next()?.to_ascii_lowercase().as_str() {
            "html" => "text/html; charset=utf-8",
            "js" | "mjs" => "application/javascript",
            "css" => "text/css",
            "json" => "application/json",
            "wasm" => "application/wasm",
            "png" => "image/png",
            "jpg" | "jpeg" => "image/jpeg",
            "webp" => "image/webp",
            "gif" => "image/gif",
            "svg" => "image/svg+xml",
            "ico" => "image/x-icon",
            "ogg" => "audio/ogg",
            "wav" => "audio/wav",
            "mp3" => "audio/mpeg",
            "m4a" => "audio/mp4",
            "gz" => "application/gzip",
            "mp4" => "video/mp4",
            "webm" => "video/webm",
            "woff" => "font/woff",
            "woff2" => "font/woff2",
            "ttf" => "font/ttf",
            "glb" => "model/gltf-binary",
            "gltf" => "model/gltf+json",
            "ktx2" => "image/ktx2",
            "data" | "bin" | "fbx" | "fbz" | "vrma" | "vrm" | "nav" | "pak" | "hdr" | "basis" | "pck" => "application/octet-stream",
            "txt" => "text/plain",
            _ => return None,
        },
    )
}
fn safe_name(name: &str) -> bool {
    !name.is_empty()
        && name.len() <= 240
        && name.split('/').all(|part| {
            !part.is_empty()
                && !part.starts_with('.')
                && !part.ends_with(['.', ' '])
                && part.len() <= 100
                && part
                    .bytes()
                    .all(|c| c.is_ascii_alphanumeric() || b"._- @+".contains(&c))
        })
}
pub fn validate(path: &Path, bytes: u64, hash: &str, entry: &str) -> Result<(), String> {
    let file = File::open(path).map_err(|_| "storage")?;
    if bytes == 0 || bytes > MAX || file.metadata().map_err(|_| "storage")?.len() != bytes {
        return Err("size".into());
    }
    let mut digest = Sha256::new();
    std::io::copy(&mut &file, &mut digest).map_err(|_| "storage")?;
    if format!("{:x}", digest.finalize()) != hash {
        return Err("checksum".into());
    }
    let mut zip =
        ZipArchive::new(File::open(path).map_err(|_| "storage")?).map_err(|_| "archive")?;
    if zip.len() > 2048 || !safe_name(entry) || !entry.to_ascii_lowercase().ends_with(".html") {
        return Err("archive".into());
    }
    let mut total = 0u64;
    let mut found = false;
    let mut names = HashSet::new();
    for i in 0..zip.len() {
        let asset = zip.by_index(i).map_err(|_| "archive")?;
        let entry_name = asset.name().map_err(|_| "archive")?;
        let name = entry_name.trim_end_matches('/');
        if !safe_name(name)
            || !names.insert(name.to_ascii_lowercase())
            || asset.is_symlink()
            || asset.encrypted()
        {
            return Err("archive".into());
        }
        if asset.is_dir() {
            continue;
        }
        if asset_mime(name).is_none() || asset.size() > ENTRY {
            return Err("archive".into());
        }
        found |= name == entry;
        let expected = asset.size();
        total = total.checked_add(expected).ok_or("archive")?;
        if total > 256 * 1024 * 1024
            || std::io::copy(&mut asset.take(expected + 1), &mut std::io::sink())
                .map_err(|_| "archive")?
                != expected
        {
            return Err("archive".into());
        }
    }
    if found {
        Ok(())
    } else {
        Err("entry".into())
    }
}
// Assets are served from the verified ZIP. Creator-supplied paths never become filesystem paths.
pub fn asset(path: &Path, name: &str) -> Option<Vec<u8>> {
    if !safe_name(name) {
        return None;
    }
    let mut zip = ZipArchive::new(File::open(path).ok()?).ok()?;
    let item = zip.by_name(name).ok()?;
    if item.size() > ENTRY {
        return None;
    }
    let mut out = Vec::new();
    item.take(ENTRY + 1).read_to_end(&mut out).ok()?;
    (out.len() as u64 <= ENTRY).then_some(out)
}
fn open_partial(
    path: &Path,
    expected: u64,
    existing: u64,
    start: u64,
    available: u64,
) -> Result<File, String> {
    if available < expected.saturating_sub(existing) {
        return Err("space".into());
    }
    std::fs::OpenOptions::new()
        .create(true)
        .write(true)
        .append(start > 0)
        .truncate(start == 0)
        .open(path)
        .map_err(|_| "storage".into())
}
pub fn download<F>(
    client: &reqwest::blocking::Client,
    url: reqwest::Url,
    path: &Path,
    manifest: &crate::packages::Manifest,
    mut progress: F,
) -> Result<(), String>
where
    F: FnMut(u64) -> Result<(), String>,
{
    let expected = manifest.bytes;
    let mut start = std::fs::metadata(path).map_or(0, |m| m.len());
    if start > expected {
        File::create(path).map_err(|_| "storage")?;
        start = 0
    }
    progress(start)?;
    if start == expected {
        return Ok(());
    }
    let existing = start;
    let mut req = client.get(url).header("Accept-Encoding", "identity");
    let tag = format!("\"{}\"", manifest.etag.trim_matches('"'));
    if start > 0 {
        req = req
            .header("Range", format!("bytes={start}-"))
            .header("If-Range", &tag)
    }
    let mut response = req.send().map_err(|_| "network")?;
    let status = response.status().as_u16();
    if matches!(status, 401 | 403) {
        return Err("linkExpired".into());
    }
    if status != 200 && status != 206 {
        return Err("network".into());
    }
    if response.headers().get("etag").and_then(|s| s.to_str().ok()) != Some(&tag) {
        return Err("etag".into());
    }
    if status == 206 {
        let range = format!("bytes {start}-{}/{expected}", expected - 1);
        if response
            .headers()
            .get("content-range")
            .and_then(|v| v.to_str().ok())
            != Some(&range)
        {
            return Err("range".into());
        }
    } else {
        start = 0
    }
    if response
        .content_length()
        .is_some_and(|n| n != expected - start)
    {
        return Err("size".into());
    }
    let available = fs2::available_space(path.parent().ok_or("storage")?).map_err(|_| "storage")?;
    let mut target = open_partial(path, expected, existing, start, available)?;
    let mut cursor = start;
    let mut buffer = [0u8; 65536];
    loop {
        let n = response.read(&mut buffer).map_err(|_| "network")?;
        if n == 0 {
            break;
        }
        cursor += n as u64;
        if cursor > expected {
            return Err("size".into());
        }
        target.write_all(&buffer[..n]).map_err(|_| "storage")?;
        progress(cursor)?;
    }
    target.sync_all().map_err(|_| "storage")?;
    if cursor == expected {
        Ok(())
    } else {
        Err("network".into())
    }
}

#[cfg(test)]
#[path = "package_file_tests.rs"]
mod tests;
