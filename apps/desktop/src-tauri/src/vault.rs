use std::{fs, io::Write, path::Path};
use windows::{
    core::PCWSTR,
    Win32::{
        Foundation::{LocalFree, HLOCAL},
        Security::Cryptography::{
            CryptProtectData, CryptUnprotectData, CRYPTPROTECT_UI_FORBIDDEN, CRYPT_INTEGER_BLOB,
        },
    },
};

fn transform(input: &[u8], protect: bool) -> Result<Vec<u8>, String> {
    if input.is_empty() || input.len() > 65536 {
        return Err("storage".into());
    }
    let blob = CRYPT_INTEGER_BLOB {
        cbData: input.len() as u32,
        pbData: input.as_ptr() as *mut u8,
    };
    let mut out = CRYPT_INTEGER_BLOB::default();
    unsafe {
        if protect {
            CryptProtectData(
                &blob,
                PCWSTR::null(),
                None,
                None,
                None,
                CRYPTPROTECT_UI_FORBIDDEN,
                &mut out,
            )
        } else {
            CryptUnprotectData(
                &blob,
                None,
                None,
                None,
                None,
                CRYPTPROTECT_UI_FORBIDDEN,
                &mut out,
            )
        }
        .map_err(|_| "storage")?;
        let result = std::slice::from_raw_parts(out.pbData, out.cbData as usize).to_vec();
        std::ptr::write_bytes(out.pbData, 0, out.cbData as usize);
        let _ = LocalFree(Some(HLOCAL(out.pbData.cast())));
        Ok(result)
    }
}
pub fn save(path: &Path, cookie: &str) -> Result<(), String> {
    let parent = path.parent().ok_or("storage")?;
    fs::create_dir_all(parent).map_err(|_| "storage")?;
    let mut file = tempfile::NamedTempFile::new_in(parent).map_err(|_| "storage")?;
    file.write_all(&transform(cookie.as_bytes(), true)?)
        .and_then(|_| file.as_file().sync_all())
        .map_err(|_| "storage")?;
    file.persist(path).map_err(|_| "storage")?;
    Ok(())
}
pub fn read(path: &Path) -> Result<Option<String>, String> {
    match fs::read(path) {
        Ok(raw) => Ok(Some(
            String::from_utf8(transform(&raw, false)?).map_err(|_| "storage")?,
        )),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(_) => Err("storage".into()),
    }
}
pub fn clear(path: &Path) -> Result<(), String> {
    match fs::remove_file(path) {
        Ok(()) => Ok(()),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(_) => Err("storage".into()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn windows_vault_round_trip() {
        let d = tempfile::tempdir().unwrap();
        let p = d.path().join("session.bin");
        save(&p, "session=test").unwrap();
        assert!(!fs::read(&p)
            .unwrap()
            .windows(12)
            .any(|v| v == b"session=test"));
        assert_eq!(read(&p).unwrap().as_deref(), Some("session=test"));
        clear(&p).unwrap();
        assert!(read(&p).unwrap().is_none());
    }
}
