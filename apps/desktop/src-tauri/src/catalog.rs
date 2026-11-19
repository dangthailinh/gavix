use sha2::{Digest, Sha256};
use std::{
    fs,
    io::{Read, Write},
    path::{Path, PathBuf},
};
use tauri::{AppHandle, Manager};

pub const OFFLINE: &str = "eee00746-a9ae-5514-b52c-060a5d8c7b85";
pub const ONLINE: &str = "1bbf72b1-3a7b-53dd-9d63-e0fecc286168";
pub const ASSETS: &[(&str, &[u8])] = &[
    ("index.html", include_bytes!("../../game/index.html")),
    ("game.css", include_bytes!("../../game/game.css")),
    ("game.js", include_bytes!("../../game/game.js")),
];
pub fn title(id: &str) -> Option<&'static str> {
    match id {
        OFFLINE => Some("Circuit 15"),
        ONLINE => Some("Animal Jigsaw Puzzle"),
        _ => None,
    }
}
fn root(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(app
        .path()
        .app_local_data_dir()
        .map_err(|_| "storage")?
        .join("games")
        .join(OFFLINE))
}
fn matches(path: &Path, expected: &[u8]) -> bool {
    let Ok(file) = fs::File::open(path) else {
        return false;
    };
    let mut bytes = Vec::new();
    file.take(expected.len() as u64 + 1)
        .read_to_end(&mut bytes)
        .is_ok()
        && Sha256::digest(&bytes) == Sha256::digest(expected)
}
pub fn ready(app: &AppHandle) -> bool {
    root(app).is_ok_and(|r| {
        ASSETS
            .iter()
            .all(|(name, data)| matches(&r.join("v1").join(name), data))
    })
}
pub fn install(app: &AppHandle) -> Result<(), String> {
    if ready(app) {
        return Ok(());
    }
    let root = root(app)?;
    fs::create_dir_all(&root).map_err(|_| "storage")?;
    let stage = tempfile::tempdir_in(&root).map_err(|_| "storage")?;
    for (name, data) in ASSETS {
        let path = stage.path().join(name);
        let mut file = fs::File::create_new(&path).map_err(|_| "storage")?;
        file.write_all(data)
            .and_then(|_| file.sync_all())
            .map_err(|_| "storage")?;
        if !matches(&path, data) {
            return Err("verify".into());
        }
    }
    let target = root.join("v1");
    // Preserve damaged or interrupted installs for recovery.
    if target.exists() {
        fs::rename(
            &target,
            root.join(format!("recovery-{}", uuid::Uuid::new_v4())),
        )
        .map_err(|_| "storage")?;
    }
    fs::rename(stage.path(), target).map_err(|_| "storage".to_string())
}
pub fn read_asset(app: &AppHandle, name: &str) -> Option<Vec<u8>> {
    let (_, expected) = ASSETS.iter().find(|(n, _)| *n == name)?;
    let mut data = Vec::new();
    fs::File::open(root(app).ok()?.join("v1").join(name))
        .ok()?
        .take(expected.len() as u64 + 1)
        .read_to_end(&mut data)
        .ok()?;
    (Sha256::digest(&data) == Sha256::digest(expected)).then_some(data)
}
