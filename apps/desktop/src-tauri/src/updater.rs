use crate::launcher_only;
use tauri::{AppHandle, WebviewWindow};

#[tauri::command]
pub async fn launcher_update(
    window: WebviewWindow,
    app: AppHandle,
    action: String,
    version: String,
) -> Result<Option<String>, String> {
    launcher_only(&window)?;
    #[cfg(not(feature = "signed-updater"))]
    {
        let _ = (app, action, version);
        Ok(None)
    }
    #[cfg(feature = "signed-updater")]
    {
        use tauri::Manager;
        use tauri_plugin_updater::UpdaterExt;
        if action == "available" {
            return Ok(Some(app.package_info().version.to_string()));
        }
        if !matches!(action.as_str(), "check" | "install") {
            return Err("unknown".into());
        }
        let release = app
            .updater()
            .map_err(|_| "config")?
            .check()
            .await
            .map_err(|_| "network")?;
        let Some(release) = release else {
            return Ok(None);
        };
        if action == "check" {
            return Ok(Some(release.version));
        }
        if version != release.version {
            return Err("changed".into());
        }
        let can_exit = || {
            app.webview_windows().keys().all(|k| k == "main")
                && app.state::<crate::packages::Packages>().can_restart()
        };
        if !can_exit() {
            return Err("busy".into());
        }
        let bytes = release
            .download(|_, _| {}, || {})
            .await
            .map_err(|_| "signature")?;
        if !can_exit() {
            return Err("busy".into());
        }
        release.install(&bytes).map_err(|_| "install")?;
        Ok(Some(version))
    }
}
