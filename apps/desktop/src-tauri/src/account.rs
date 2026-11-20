use crate::{
    launcher_only,
    platform::{self, Account, Platform, Session},
    vault,
};
use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine};
use sha2::{Digest, Sha256};
use std::{
    sync::atomic::{AtomicBool, Ordering},
    time::{Duration, Instant},
};
use tauri::{AppHandle, WebviewWindow};
use tiny_http::{Header, Method, Response, Server};
static BUSY: AtomicBool = AtomicBool::new(false);
static CANCEL: AtomicBool = AtomicBool::new(false);
struct Guard;
impl Drop for Guard {
    fn drop(&mut self) {
        BUSY.store(false, Ordering::Release)
    }
}
fn nonce() -> String {
    let mut raw = Vec::with_capacity(32);
    for _ in 0..2 {
        raw.extend_from_slice(uuid::Uuid::new_v4().as_bytes())
    }
    URL_SAFE_NO_PAD.encode(raw)
}
pub(crate) fn login(
    app: AppHandle,
    lang: String,
    open: impl FnOnce(&tauri::Url) -> Result<(), String>,
) -> Result<Account, String> {
    if BUSY.swap(true, Ordering::AcqRel) {
        return Err("busy".into());
    }
    let _guard = Guard;
    CANCEL.store(false, Ordering::Release);
    let platform = Platform::new(&app, false)?;
    let server = Server::http("127.0.0.1:0").map_err(|_| "loopback")?;
    let addr = server.server_addr().to_ip().ok_or("loopback")?;
    let verifier = nonce();
    let state = nonce();
    let challenge = URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()));
    let mut page = platform.url(&format!("/{}/desktop-connect", platform::locale(&lang)))?;
    page.set_fragment(Some(&format!(
        "port={}&state={state}&challenge={challenge}",
        addr.port()
    )));
    open(&page)?;
    let deadline = Instant::now() + Duration::from_secs(240);
    while Instant::now() < deadline && !CANCEL.load(Ordering::Acquire) {
        let Some(req) = server
            .recv_timeout(Duration::from_millis(250))
            .map_err(|_| "loopback")?
        else {
            continue;
        };
        let code = if req.method() == &Method::Get
            && req
                .headers()
                .iter()
                .any(|h| h.field.equiv("Host") && h.value.as_str() == addr.to_string())
        {
            callback(req.url(), &state)
        } else {
            None
        };
        let Some(code) = code else {
            let _ = req.respond(Response::empty(400));
            continue;
        };
        let exchange = platform
            .client
            .post(platform.url("/api/v1/auth/desktop/exchange")?);
        let result: Result<Account, String> = platform
            .csrf(exchange)
            .and_then(|req| {
                Platform::json(
                    req.json(&serde_json::json!({"code":code,"verifier":verifier,"state":state})),
                )
            })
            .and_then(|account| {
                platform.persist()?;
                Ok(account)
            });
        let ok = result.is_ok();
        let msg = match (ok, lang == "en") {
            (true, true) => "Connected. Return to GAVIX Launcher.",
            (true, false) => "Đã kết nối. Anh có thể quay lại GAVIX Launcher.",
            (false, true) => "Connection failed. Return to the launcher to retry.",
            _ => "Kết nối chưa thành công. Quay lại launcher để thử lại.",
        };
        let _ = req.respond(
            Response::from_string(msg)
                .with_status_code(if ok { 200 } else { 400 })
                .with_header(Header::from_bytes("Cache-Control", "no-store").unwrap())
                .with_header(
                    Header::from_bytes("Content-Type", "text/plain; charset=utf-8").unwrap(),
                ),
        );
        return result;
    }
    Err(if CANCEL.load(Ordering::Acquire) {
        "cancelled"
    } else {
        "timeout"
    }
    .into())
}
fn callback(path: &str, state: &str) -> Option<String> {
    let query = path.strip_prefix("/callback?")?;
    let mut code = None;
    let mut found = false;
    for (key, value) in tauri::Url::parse(&format!("http://127.0.0.1/?{query}"))
        .ok()?
        .query_pairs()
    {
        match key.as_ref() {
            "state" if !found && value == state => found = true,
            "code"
                if code.is_none()
                    && value.len() == 43
                    && value
                        .bytes()
                        .all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_') =>
            {
                code = Some(value.into_owned())
            }
            _ => return None,
        }
    }
    if found {
        code
    } else {
        None
    }
}
#[tauri::command]
pub async fn account_action(
    window: WebviewWindow,
    app: AppHandle,
    action: String,
    lang: String,
) -> Result<Option<Account>, String> {
    launcher_only(&window)?;
    if action == "cancel" {
        CANCEL.store(true, Ordering::Release);
        return Ok(None);
    }
    tauri::async_runtime::spawn_blocking(move || {
        if action == "login" {
            return login(app, lang, platform::browser).map(Some);
        }
        let p = Platform::new(&app, true)?;
        match action.as_str() {
            "status" => {
                if !p.path.is_file() {
                    return Ok(None);
                }
                let session: Session = p.get("/api/v1/auth/session")?;
                Ok(session.user)
            }
            "logout" => {
                if BUSY.load(Ordering::Acquire) {
                    return Err("busy".into());
                }
                #[cfg(feature = "desktop-studio")]
                if let Some(window) = tauri::Manager::get_webview_window(&app, "creator-studio") {
                    window.close().map_err(|_| "window")?;
                }
                let req = p.client.delete(p.url("/api/v1/auth/session")?);
                let result = p.csrf(req).and_then(Platform::send);
                vault::clear(&p.path)?;
                result.map(|_| None).map_err(|_| "localLogout".into())
            }
            "studio" => {
                let s: Session = p.get("/api/v1/auth/session")?;
                let user = s.user.ok_or("expired")?;
                if !user.roles.iter().any(|r| r == "CREATOR" || r == "ADMIN") {
                    return Err("forbidden".into());
                }
                #[cfg(feature = "desktop-studio")]
                crate::studio::open(&app, &p, &lang)?;
                #[cfg(not(feature = "desktop-studio"))]
                platform::browser(&p.url(&format!("/{}/studio", platform::locale(&lang)))?)?;
                Ok(Some(user))
            }
            _ => Err("unknown".into()),
        }
    })
    .await
    .map_err(|_| "service")?
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn callback_requires_matching_single_state() {
        let state = nonce();
        let c = nonce();
        let p = format!("/callback?state={state}&code={c}");
        assert_eq!(callback(&p, &state), Some(c.clone()));
        assert!(callback(&p, "wrong").is_none());
        assert!(callback(&format!("{p}&code={c}"), &state).is_none());
        assert!(callback(&p.replace("/callback", "/other"), &state).is_none());
    }
}
