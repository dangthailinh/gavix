use crate::{package_file, packages::Packages, platform};
use std::{fs::OpenOptions, os::windows::fs::OpenOptionsExt};
use tauri::{
    http::{Request, Response},
    AppHandle, Manager, UriSchemeContext, Url, WebviewUrl, WebviewWindowBuilder, Wry,
};
const CONTROL: &str = "http://gavixcontrol.localhost";

const FRAME_POLICY:&str="default-src 'none'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' blob: data:; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; worker-src 'self' blob:; frame-src 'none'; form-action 'none'; base-uri 'self'; frame-ancestors http://gavixcontrol.localhost";
const CONTROL_POLICY:&str="default-src 'none'; script-src 'self'; style-src 'self'; frame-src http://gavixpkg.localhost; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
pub fn open(app: &AppHandle, id: &str, lang: &str) -> Result<(), String> {
    let packages = app.state::<Packages>();
    let _op = packages.operation.lock().map_err(|_| "storage")?;
    let label = format!("package-{id}");
    if let Some(w) = app.get_webview_window(&label) {
        w.unminimize().map_err(|_| "window")?;
        return w.set_focus().map_err(|_| "window".into());
    }
    let m = packages.installed(id)?.ok_or("install")?;
    let archive = packages.zip(&m);
    // On Windows a read-only sharing handle pins the verified file until the window is destroyed.
    let lock = OpenOptions::new()
        .read(true)
        .share_mode(1)
        .open(&archive)
        .map_err(|_| "storage")?;
    package_file::validate(&archive, m.bytes, &m.sha256, &m.entry_point)?;
    let url =
        Url::parse(&format!("{CONTROL}/?lang={}", platform::locale(lang))).map_err(|_| "window")?;
    let allowed = url.clone();
    let window=WebviewWindowBuilder::new(app,&label,WebviewUrl::External(url))
   .on_navigation(move|u|u==&allowed)
   .on_new_window(|_,_|tauri::webview::NewWindowResponse::Deny)
   .data_directory(packages.root.join("profiles").join(id))
   .additional_browser_args("--proxy-server=http://127.0.0.1:9 --proxy-bypass-list=<-loopback>;gavixpkg.localhost;gavixcontrol.localhost --force-webrtc-ip-handling-policy=disable_non_proxied_udp")
   .title(format!("{} · GAVIX",m.title)).inner_size(1040.,680.).build().map_err(|_|"window")?;
    let guard = std::sync::Mutex::new(Some(lock));
    window.on_window_event(move |event| {
        if matches!(event, tauri::WindowEvent::Destroyed) {
            let _ = guard.lock().map(|mut g| g.take());
        }
    });
    Ok(())
}
fn reply(status: u16, mime: &str, policy: &str, body: Vec<u8>) -> Response<Vec<u8>> {
    Response::builder()
        .status(status)
        .header("Content-Type", mime)
        .header("Content-Security-Policy", policy)
        .header("X-Content-Type-Options", "nosniff")
        .header("Cache-Control", "no-store")
        .header("Referrer-Policy", "no-referrer")
        .body(body)
        .expect("static headers")
}
pub fn serve(
    ctx: UriSchemeContext<'_, Wry>,
    req: Request<Vec<u8>>,
    wrapper: bool,
) -> Response<Vec<u8>> {
    let missing = || reply(404, "text/plain", "default-src 'none'", vec![]);
    let Some(id) = ctx.webview_label().strip_prefix("package-") else {
        return missing();
    };
    if req.method() != "GET" {
        return missing();
    }
    let packages = ctx.app_handle().state::<Packages>();
    let Ok(Some(m)) = packages.installed(id) else {
        return missing();
    };
    let path = req.uri().path().trim_start_matches('/');
    if wrapper {
        let (mime, body) = match path {
            "" => {
                let title = m
                    .title
                    .replace('&', "&amp;")
                    .replace('<', "&lt;")
                    .replace('>', "&gt;");
                let html = include_str!("../../player/index.html")
                    .replace("GAME_NAME", &title)
                    .replace("GAME_MODE", "package")
                    .replace("GAME_SLUG", &m.entry_point.replace(' ', "%20"));
                ("text/html; charset=utf-8", html.into_bytes())
            }
            "player.css" => (
                "text/css",
                include_bytes!("../../player/player.css").to_vec(),
            ),
            "player.js" => (
                "application/javascript",
                include_bytes!("../../player/player.js").to_vec(),
            ),
            _ => return missing(),
        };
        return reply(200, mime, CONTROL_POLICY, body);
    }
    let name = path.replace("%20", " ");
    let name = if name.is_empty() || name.ends_with('/') {
        format!("{name}index.html")
    } else {
        name
    };
    let Some(mime) = package_file::asset_mime(&name) else {
        return missing();
    };
    let Some(bytes) = package_file::asset(&packages.zip(&m), &name) else {
        return missing();
    };
    reply(200, mime, FRAME_POLICY, bytes)
}
