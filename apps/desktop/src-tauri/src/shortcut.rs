use sha2::{Digest, Sha256};
use std::{ffi::OsStr, os::windows::ffi::OsStrExt, path::Path};
use windows::{
    core::{Interface, PCWSTR},
    Win32::{
        System::Com::{
            CoCreateInstance, CoInitializeEx, CoUninitialize, IPersistFile, CLSCTX_INPROC_SERVER,
            COINIT_APARTMENTTHREADED,
        },
        UI::Shell::{IShellLinkW, ShellLink},
    },
};

fn wide(value: &OsStr) -> Vec<u16> {
    value.encode_wide().chain(Some(0)).collect()
}
fn save(path: &Path, id: &str, lang: &str) -> Result<(), String> {
    let exe = std::env::current_exe().map_err(|_| "shortcut")?;
    let target = wide(exe.as_os_str());
    let args = wide(OsStr::new(&format!("--play {id} --lang {lang}")));
    let file = wide(path.as_os_str());
    unsafe {
        CoInitializeEx(None, COINIT_APARTMENTTHREADED)
            .ok()
            .map_err(|_| "shortcut")?;
        let result = (|| -> windows::core::Result<()> {
            let link: IShellLinkW = CoCreateInstance(&ShellLink, None, CLSCTX_INPROC_SERVER)?;
            link.SetPath(PCWSTR(target.as_ptr()))?;
            link.SetArguments(PCWSTR(args.as_ptr()))?;
            link.SetIconLocation(PCWSTR(target.as_ptr()), 0)?;
            let storage: IPersistFile = link.cast()?;
            storage.Save(PCWSTR(file.as_ptr()), true)
        })();
        CoUninitialize();
        result.map_err(|_| "shortcut".into())
    }
}
pub fn create(
    desktop: &Path,
    title: &str,
    id: &str,
    lang: &str,
    mut reserve: impl FnMut(&str, &[u8]) -> Result<(), String>,
) -> Result<(), String> {
    let title: String = title
        .chars()
        .map(|c| {
            if c.is_control() || r#"<>:"/\|?*"#.contains(c) {
                '_'
            } else {
                c
            }
        })
        .collect();
    let temp = tempfile::Builder::new()
        .suffix(".lnk")
        .tempfile_in(desktop)
        .map_err(|_| "shortcut")?
        .into_temp_path();
    save(&temp, id, lang)?;
    let digest = Sha256::digest(std::fs::read(&temp).map_err(|_| "shortcut")?).to_vec();
    let mut temp = temp;
    for n in 1..=1000 {
        let name = if n == 1 {
            format!("{title} Â· GAVIX.lnk")
        } else {
            format!("{title} Â· GAVIX ({n}).lnk")
        };
        let dest = desktop.join(&name);
        if dest.try_exists().map_err(|_| "shortcut")? {
            continue;
        }
        // Commit the identity before publishing, so restart can recognize the link
        // even if the process exits immediately after Windows creates it.
        reserve(&name, &digest)?;
        match temp.persist_noclobber(dest) {
            Ok(()) => return Ok(()),
            Err(e) if e.error.kind() == std::io::ErrorKind::AlreadyExists => {
                temp = e.path;
            }
            Err(_) => return Err("shortcut".into()),
        }
    }
    Err("exists".into())
}
