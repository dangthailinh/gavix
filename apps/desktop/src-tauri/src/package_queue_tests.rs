use super::*;

#[test]
fn restart_after_rename_keeps_old_release_until_atomic_activation() {
    let root = tempfile::tempdir().unwrap();
    let game = Uuid::new_v4().to_string();
    let make = |version: &str| Manifest {
        game_id: game.clone(),
        release_id: Uuid::new_v4().to_string(),
        title: "Game".into(),
        version_label: version.into(),
        bytes: 1,
        sha256: "0".repeat(64),
        entry_point: "index.html".into(),
        etag: "v".into(),
    };
    let old = make("1");
    let new = make("2");
    let open = || Packages::open_directory(root.path().into()).unwrap();
    let state = open();
    fs::write(state.partial(&old), b"a").unwrap();
    state.activate(&old).unwrap();
    let old_zip = state.zip(&old);
    let updated = serde_json::to_string(&new).unwrap();
    state
        .db
        .lock()
        .unwrap()
        .execute(
            "INSERT INTO jobs(id,manifest,status,done,icon) VALUES (?,?,'verifying',1,0)",
            params![game, updated],
        )
        .unwrap();
    fs::write(state.partial(&new), b"b").unwrap();
    fs::rename(state.partial(&new), state.zip(&new)).unwrap();
    drop(state);
    let state = open();
    assert_eq!(state.snapshot().unwrap().jobs[0].status, "queued");
    assert_eq!(state.installed(&game).unwrap().as_ref(), Some(&old));
    assert_eq!(fs::read(&old_zip).unwrap(), b"a");
    state.activate(&new).unwrap();
    assert_eq!(state.snapshot().unwrap().jobs[0].status, "done");
    assert_eq!(state.installed(&game).unwrap(), Some(new));
    assert!(!old_zip.exists());
}
