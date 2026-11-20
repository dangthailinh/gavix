use crate::{
    catalog::{self, OFFLINE},
    y8,
};
use std::sync::Arc;
use tauri::{AppHandle, Manager, Url, WebviewUrl, WebviewWindowBuilder};
use tiny_http::{Header, Method, Response, Server, StatusCode};

pub struct PlayerServer {
    base: String,
}
const PLAYER: &str = include_str!("../../player/index.html");
const SCRIPT: &[u8] = include_bytes!("../../player/player.js");
const STYLE: &[u8] = include_bytes!("../../player/player.css");

impl PlayerServer {
    pub fn start(app: AppHandle) -> Result<Self, String> {
        let server = Arc::new(Server::http("127.0.0.1:0").map_err(|_| "loopback")?);
        let host = server.server_addr().to_string();
        let prefix = format!("/{}/", uuid::Uuid::new_v4());
        let base = format!("http://{host}{prefix}");
        std::thread::spawn(move || {
            for req in server.incoming_requests() {
                let valid_host = req
                    .headers()
                    .iter()
                    .any(|h| h.field.equiv("Host") && h.value.as_str() == host);
                let route = req
                    .url()
                    .split('?')
                    .next()
                    .and_then(|p| p.strip_prefix(&prefix));
                let reply = if valid_host && req.method() == &Method::Get {
                    route.and_then(|p| content(&app, p))
                } else {
                    None
                };
                let Some((body, mime, csp)) = reply else {
                    let _ = req.respond(Response::empty(StatusCode(404)));
                    continue;
                };
                let mut response = Response::from_data(body);
                for (key, value) in [
                    ("Content-Type", mime),
                    ("Content-Security-Policy", csp),
                    ("Cache-Control", "no-store"),
                    ("Referrer-Policy", "no-referrer"),
                    ("X-Content-Type-Options", "nosniff"),
                ] {
                    response.add_header(Header::from_bytes(key, value).expect("static header"));
                }
                let _ = req.respond(response);
            }
        });
        Ok(Self { base })
    }
    pub fn open(&self, app: &AppHandle, id: &str, lang: &str) -> Result<(), String> {
        let title = catalog::title(id).ok_or("unknown")?;
        if id == OFFLINE && !catalog::ready(app) {
            return Err("install".into());
        }
        let key = if id == OFFLINE { "offline" } else { "online" };
        let label = format!("player-{id}");
        if let Some(win) = app.get_webview_window(&label) {
            let _ = win.unminimize();
            return win.set_focus().map_err(|_| "window".into());
        }
        let url = Url::parse(&format!(
            "{}{id}/?lang={}",
            self.base,
            if lang == "en" { "en" } else { "vi" }
        ))
        .map_err(|_| "window")?;
        let permitted = url.clone();
        let profile = app
            .path()
            .app_local_data_dir()
            .map_err(|_| "storage")?
            .join("player-profiles")
            .join(key);
        // Register the provider failure observer before its first frame can navigate.
        let source = y8::find(id);
        let initial = if source.is_some() {
            Url::parse("about:blank").expect("static URL")
        } else {
            url.clone()
        };
        let window = WebviewWindowBuilder::new(app, &label, WebviewUrl::External(initial))
            .title(format!("{title} · GAVIX"))
            .inner_size(1040., 680.)
            .min_inner_size(420., 320.)
            .data_directory(profile)
            .on_navigation(move |url| url == &permitted || url.as_str() == "about:blank")
            .on_new_window(|_, _| tauri::webview::NewWindowResponse::Deny)
            .build()
            .map_err(|_| "window".to_string())?;
        if let Some(game) = source {
            crate::provider::monitor(&window, format!("/embed/{}", game.source.source_id))
                .map_err(|_| "window")?;
            window.navigate(url).map_err(|_| "window")?;
        }
        Ok(())
    }
}
type Payload = (Vec<u8>, &'static str, &'static str);
fn content(app: &AppHandle, route: &str) -> Option<Payload> {
    const BASE:&str="default-src 'none'; script-src 'self'; style-src 'self'; frame-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
    const ONLINE_POLICY:&str="default-src 'none'; script-src 'self'; style-src 'self'; frame-src https://y8.com https://www.y8.com https://vi.y8.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
    const GAME:&str="default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'self'";
    match route {
        path if path.ends_with('/') => {
            let id = path.strip_suffix('/')?;
            let title = catalog::title(id)?
                .replace('&', "&amp;")
                .replace('<', "&lt;")
                .replace('>', "&gt;");
            let game = y8::find(id);
            let online = game.is_some();
            let html = PLAYER
                .replace("GAME_NAME", &title)
                .replace("GAME_MODE", if online { "online" } else { "offline" })
                .replace(
                    "GAME_SLUG",
                    game.map(|g| g.source.source_id.as_str()).unwrap_or(""),
                )
                .replace(
                    "GAME_WIDTH",
                    &game.map_or(0, |g| g.source.width).to_string(),
                )
                .replace(
                    "GAME_HEIGHT",
                    &game.map_or(0, |g| g.source.height).to_string(),
                );
            Some((
                html.into_bytes(),
                "text/html; charset=utf-8",
                if online { ONLINE_POLICY } else { BASE },
            ))
        }
        "player.js" => Some((SCRIPT.to_vec(), "application/javascript", BASE)),
        "player.css" => Some((STYLE.to_vec(), "text/css", BASE)),
        path => {
            let name = path.strip_prefix("game/")?;
            let data = catalog::read_asset(app, name)?;
            let mime = match name {
                "index.html" => "text/html; charset=utf-8",
                "game.js" => "application/javascript",
                "game.css" => "text/css",
                _ => return None,
            };
            Some((data, mime, GAME))
        }
    }
}
