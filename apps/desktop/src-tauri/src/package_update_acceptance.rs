//! Exercises two versions of Circuit 15 through the real queue with a loopback fixture.
use super::*;
use crate::{
    package_player,
    windows_acceptance::{run_window_test, until},
};
use sha2::{Digest, Sha256};
use std::io::{Cursor, Write};
use std::sync::{
    atomic::{AtomicBool, Ordering},
    Arc,
};
use tiny_http::{Header, Response, Server};
use zip::{write::SimpleFileOptions, ZipWriter};

fn archive(game: &str, version: &str) -> (Manifest, Vec<u8>) {
    let mut zip = ZipWriter::new(Cursor::new(Vec::new()));
    for (name, content) in [
        (
            "index.html",
            include_bytes!("../../game/index.html").as_slice(),
        ),
        ("game.css", include_bytes!("../../game/game.css").as_slice()),
        ("game.js", include_bytes!("../../game/game.js").as_slice()),
        ("version.txt", version.as_bytes()),
    ] {
        zip.start_file(name, SimpleFileOptions::default()).unwrap();
        zip.write_all(content).unwrap();
    }
    let data = zip.finish().unwrap().into_inner();
    let hash = format!("{:x}", Sha256::digest(&data));
    (
        Manifest {
            game_id: game.into(),
            release_id: Uuid::new_v4().to_string(),
            title: "Circuit 15 QA".into(),
            version_label: version.into(),
            bytes: data.len() as u64,
            sha256: hash.clone(),
            entry_point: "index.html".into(),
            etag: hash,
        },
        data,
    )
}

fn serve(releases: [(Manifest, Vec<u8>); 2], corrupt: Arc<AtomicBool>, origin: &str) -> R<()> {
    let addr = origin
        .strip_prefix("http://127.0.0.1:")
        .ok_or("loopback required")?
        .parse::<u16>()
        .map_err(storage)?;
    let server = Server::http(("127.0.0.1", addr)).map_err(storage)?;
    let base = origin.to_owned();
    std::thread::spawn(move || {
        for req in server.incoming_requests() {
            let mut response = Response::from_data(Vec::<u8>::new()).with_status_code(404);
            for (m, bytes) in &releases {
                let object = format!("/files/{}", m.release_id);
                if req.url() == format!("/api/v1/desktop/packages/{}/ticket", m.release_id) {
                    let ticket = serde_json::json!({"manifest":m,"url":format!("{base}{object}"),"expiresIn":180});
                    response = Response::from_data(ticket.to_string().into_bytes()).with_header(
                        Header::from_bytes("Content-Type", "application/json").unwrap(),
                    );
                    break;
                }
                if req.url() == object {
                    let mut body = bytes.clone();
                    if m.version_label == "2" && corrupt.load(Ordering::Acquire) {
                        body[0] ^= 1;
                    }
                    response = Response::from_data(body).with_header(
                        Header::from_bytes("ETag", format!("\"{}\"", m.etag)).unwrap(),
                    );
                    break;
                }
            }
            let _ = req.respond(response);
        }
    });
    Ok(())
}

fn close_game(app: &AppHandle, game: &str) -> R<()> {
    let label = format!("package-{game}");
    app.get_webview_window(&label)
        .ok_or("player missing")?
        .close()
        .map_err(storage)?;
    until(|| app.get_webview_window(&label).is_none(), 10)
}

fn exercise(app: &AppHandle, dir: PathBuf) -> R<()> {
    let game = Uuid::new_v4().to_string();
    let (v1, file1) = archive(&game, "1");
    let (v2, file2) = archive(&game, "2");
    let corrupt = Arc::new(AtomicBool::new(true));
    serve(
        [(v1.clone(), file1), (v2.clone(), file2)],
        corrupt.clone(),
        &crate::platform::origin(),
    )?;
    let packages = app.state::<Packages>();
    let is_installed = |m: &Manifest| packages.installed(&game).ok().flatten().as_ref() == Some(m);
    let job_is = |status: &str, error: Option<&str>| {
        packages.snapshot().is_ok_and(|snapshot| {
            snapshot
                .jobs
                .iter()
                .any(|j| j.manifest == v2 && j.status == status && j.error.as_deref() == error)
        })
    };
    packages.enqueue(app, &v1.release_id, false)?;
    until(|| is_installed(&v1), 25)?;
    package_player::open(app, &game, "vi")?;
    packages.enqueue(app, &v2.release_id, false)?;
    until(|| job_is("waiting", None), 15)?;
    if !is_installed(&v1) {
        return Err("active game changed during play".into());
    }
    close_game(app, &game)?;
    until(|| job_is("error", Some("checksum")), 25)?;
    if !is_installed(&v1) || packages.partial(&v2).exists() {
        return Err("corrupt release retained".into());
    }
    package_player::open(app, &game, "vi")?;
    fs::write(dir.join("player-open"), std::process::id().to_string()).map_err(storage)?;
    until(|| dir.join("player-played").exists(), 80)?;
    corrupt.store(false, Ordering::Release);
    packages.action(app, &game, "resume")?;
    until(|| job_is("waiting", None), 15)?;
    close_game(app, &game)?;
    until(|| is_installed(&v2) && job_is("done", None), 25)?;
    if crate::package_file::asset(&packages.zip(&v2), "version.txt").as_deref() != Some(b"2")
        || packages.zip(&v1).exists()
    {
        return Err("new release did not replace the original".into());
    }
    packages.action(app, &game, "uninstall")?;
    Ok(())
}

#[test]
#[ignore = "requires Windows UI automation and a dedicated loopback fixture port"]
fn defers_update_and_preserves_playable_release_on_checksum_failure() {
    let origin = crate::platform::origin();
    assert!(origin.starts_with("http://127.0.0.1:"));
    let dir = PathBuf::from(
        std::env::var("GAVIX_DESKTOP_QA_DIR").expect("dedicated empty fixture directory"),
    );
    assert!(
        dir.is_dir() && !dir.join("player-played").exists() && !dir.join("player-open").exists()
    );
    run_window_test(dir, exercise);
}
