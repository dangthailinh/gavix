use super::*;
use crate::packages::Manifest;
use tiny_http::{Header, Response, Server};
use zip::{write::SimpleFileOptions, ZipWriter};

fn manifest(bytes: u64) -> Manifest {
    Manifest {
        game_id: uuid::Uuid::new_v4().to_string(),
        release_id: uuid::Uuid::new_v4().to_string(),
        title: "Fixture".into(),
        version_label: "1".into(),
        bytes,
        sha256: "0".repeat(64),
        entry_point: "index.html".into(),
        etag: "fixture".into(),
    }
}
#[test]
fn resumed_transfers_handle_partial_and_full_responses() {
    for status in [200u16, 206] {
        let root = tempfile::tempdir().unwrap();
        let path = root.path().join("fixture.part");
        std::fs::write(&path, b"abc").unwrap();
        let server = Server::http("127.0.0.1:0").unwrap();
        let url = format!("http://{}", server.server_addr());
        let worker = std::thread::spawn(move || {
            let req = server.recv().unwrap();
            assert!(req
                .headers()
                .iter()
                .any(|h| h.field.equiv("Range") && h.value.as_str() == "bytes=3-"));
            assert!(req
                .headers()
                .iter()
                .any(|h| h.field.equiv("If-Range") && h.value.as_str() == "\"fixture\""));
            let data = if status == 206 {
                &b"def"[..]
            } else {
                &b"abcdef"[..]
            };
            let mut response = Response::from_data(data)
                .with_status_code(status)
                .with_header(Header::from_bytes("ETag", "\"fixture\"").unwrap());
            if status == 206 {
                response = response
                    .with_header(Header::from_bytes("Content-Range", "bytes 3-5/6").unwrap());
            }
            req.respond(response).unwrap();
        });
        let client = reqwest::blocking::Client::builder()
            .no_proxy()
            .build()
            .unwrap();
        download(&client, url.parse().unwrap(), &path, &manifest(6), |_| {
            Ok(())
        })
        .unwrap();
        worker.join().unwrap();
        assert_eq!(std::fs::read(path).unwrap(), b"abcdef");
    }
}
#[test]
fn zip_must_match_reviewed_hash_size_and_html_entry() {
    let root = tempfile::tempdir().unwrap();
    let path = root.path().join("fixture.zip");
    let mut zip = ZipWriter::new(File::create(&path).unwrap());
    zip.start_file("index.html", SimpleFileOptions::default())
        .unwrap();
    zip.write_all(b"<title>Fixture</title>").unwrap();
    zip.finish().unwrap();
    let data = std::fs::read(&path).unwrap();
    let hash = format!("{:x}", Sha256::digest(&data));
    let n = data.len() as u64;
    assert!(validate(&path, n, &hash, "index.html").is_ok());
    assert_eq!(
        validate(&path, n + 1, &hash, "index.html").unwrap_err(),
        "size"
    );
    assert_eq!(
        validate(&path, n, &"0".repeat(64), "index.html").unwrap_err(),
        "checksum"
    );
    assert_eq!(
        validate(&path, n, &hash, "missing.html").unwrap_err(),
        "entry"
    );
    assert!(asset(&path, "../index.html").is_none());
}

#[test]
fn insufficient_space_preserves_partial_before_resume_or_full_restart() {
    let dir = tempfile::tempdir().unwrap();
    for start in [0, 3] {
        let path = dir.path().join("item.part");
        std::fs::write(&path, b"abc").unwrap();
        assert_eq!(open_partial(&path, 6, 3, start, 2).unwrap_err(), "space");
        assert_eq!(std::fs::read(&path).unwrap(), b"abc");
        let mut file = open_partial(&path, 6, 3, start, 3).unwrap();
        file.write_all(if start == 0 { b"abcdef" } else { b"def" })
            .unwrap();
        drop(file);
        assert_eq!(std::fs::read(path).unwrap(), b"abcdef");
    }
}
