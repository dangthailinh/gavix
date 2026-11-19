//! Hosted Creator Studio runs in its own private WebView with no launcher IPC permission.
use crate::platform::{self, Platform};
use tauri::{webview::Cookie, AppHandle, Manager, WebviewUrl, WebviewWindowBuilder};

pub fn open(app: &AppHandle, api: &Platform, lang: &str) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("creator-studio") {
        window.unminimize().map_err(|_| "window")?;
        return window.set_focus().map_err(|_| "window".into());
    }
    let page = api.url(&format!("/{}/studio", platform::locale(lang)))?;
    let target = page.origin();
    let secure = page.scheme() == "https";
    let host = page.host_str().ok_or("address")?.to_owned();
    let (name, value) = api.session_cookie().ok_or("expired")?;
    let profile = app
        .path()
        .app_local_data_dir()
        .map_err(|_| "storage")?
        .join("studio-profile");
    let window = WebviewWindowBuilder::new(
        app,
        "creator-studio",
        WebviewUrl::External("about:blank".parse().unwrap()),
    )
    .data_directory(profile)
    .incognito(true)
    .visible(false)
    .on_navigation(move |url| url.as_str() == "about:blank" || url.origin() == target)
    .on_new_window(|_, _| tauri::webview::NewWindowResponse::Deny)
    .title("GAVIX Creator Studio")
    .inner_size(1152., 768.)
    .build()
    .map_err(|_| "window")?;
    let cookie = Cookie::build((name, value))
        .domain(host)
        .path("/")
        .http_only(true)
        .secure(secure)
        .build();
    let result = window
        .set_cookie(cookie)
        .and_then(|_| window.navigate(page))
        .and_then(|_| window.show())
        .and_then(|_| window.set_focus());
    if result.is_err() {
        let _ = window.close();
        return Err("window".into());
    }
    Ok(())
}
