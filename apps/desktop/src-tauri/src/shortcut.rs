use std::{ffi::OsStr, os::windows::ffi::OsStrExt, path::Path};
use tauri::{AppHandle, Manager};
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
pub fn create(app: &AppHandle, id: &str, lang: &str) -> Result<(), String> {
    let title = super::catalog::title(id).ok_or("unknown")?;
    let desktop = app.path().desktop_dir().map_err(|_| "shortcut")?;
    let dest = desktop.join(format!("{title} · GAVIX.lnk"));
    let temp = tempfile::Builder::new()
        .suffix(".lnk")
        .tempfile_in(desktop)
        .map_err(|_| "shortcut")?
        .into_temp_path();
    save(&temp, id, lang)?;
    temp.persist_noclobber(dest).map_err(|e| {
        if e.error.kind() == std::io::ErrorKind::AlreadyExists {
            "exists"
        } else {
            "shortcut"
        }
    })?;
    Ok(())
}
