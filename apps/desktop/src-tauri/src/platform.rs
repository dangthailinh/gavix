use crate::vault;
use reqwest::{
    blocking::{Client, RequestBuilder, Response},
    cookie::{CookieStore, Jar},
    redirect::Policy,
};
use serde::{de::DeserializeOwned, Deserialize, Serialize};
use std::{io::Read, path::PathBuf, sync::Arc, time::Duration};
use tauri::{AppHandle, Manager, Url};
use windows::{
    core::{w, PCWSTR},
    Win32::UI::{Shell::ShellExecuteW, WindowsAndMessaging::SW_SHOWNORMAL},
};
pub const PRODUCTION: &str = "https://gavix.khanhlab.id.vn";
pub fn origin() -> String {
    if let Ok(value) = std::env::var("GAVIX_DESKTOP_LOCAL_ORIGIN") {
        if let Ok(url) = Url::parse(&value) {
            if url.scheme() == "http"
                && url.host_str() == Some("127.0.0.1")
                && url.port().is_some()
                && url.username().is_empty()
                && url.password().is_none()
            {
                return url.origin().ascii_serialization();
            }
        }
    }
    PRODUCTION.into()
}
pub fn browser(url: &Url) -> Result<(), String> {
    if url.origin().ascii_serialization() != origin() {
        return Err("address".into());
    }
    let wide: Vec<u16> = url.as_str().encode_utf16().chain(Some(0)).collect();
    let status = unsafe {
        ShellExecuteW(
            None,
            w!("open"),
            PCWSTR(wide.as_ptr()),
            None,
            None,
            SW_SHOWNORMAL,
        )
    };
    if status.0 as isize <= 32 {
        Err("browser".into())
    } else {
        Ok(())
    }
}
pub fn locale(lang: &str) -> &'static str {
    if lang == "en" {
        "en"
    } else {
        "vi"
    }
}
pub struct Platform {
    pub client: Client,
    pub base: Url,
    jar: Arc<Jar>,
    pub path: PathBuf,
}
impl Platform {
    pub fn new(app: &AppHandle, restore: bool) -> Result<Self, String> {
        let base = Url::parse(&origin()).map_err(|_| "address")?;
        let jar = Arc::new(Jar::default());
        let key = base
            .port()
            .map(|p| format!("local-{p}"))
            .unwrap_or_else(|| "production".into());
        let path = app
            .path()
            .app_local_data_dir()
            .map_err(|_| "storage")?
            .join(format!("account-{key}.bin"));
        if restore {
            if let Some(value) = vault::read(&path)? {
                for pair in value.split("; ") {
                    jar.add_cookie_str(&format!("{pair}; Path=/"), &base);
                }
            }
        }
        let client = Client::builder()
            .redirect(Policy::none())
            .timeout(Duration::from_secs(12))
            .cookie_provider(jar.clone())
            .build()
            .map_err(|_| "network")?;
        Ok(Self {
            client,
            base,
            jar,
            path,
        })
    }
    pub fn url(&self, path: &str) -> Result<Url, String> {
        self.base.join(path).map_err(|_| "address".into())
    }
    pub fn get<T: DeserializeOwned>(&self, path: &str) -> Result<T, String> {
        Self::json(self.client.get(self.url(path)?))
    }
    pub fn csrf(&self, req: RequestBuilder) -> Result<RequestBuilder, String> {
        #[derive(Deserialize)]
        #[serde(rename_all = "camelCase")]
        struct Csrf {
            header_name: String,
            token: String,
        }
        let csrf: Csrf = self.get("/api/v1/auth/csrf")?;
        Ok(req
            .header("Origin", self.base.origin().ascii_serialization())
            .header(csrf.header_name, csrf.token))
    }
    pub fn send(req: RequestBuilder) -> Result<Response, String> {
        let res = req
            .header("Accept", "application/json")
            .send()
            .map_err(|_| "network")?;
        match res.status().as_u16() {
            200..=299 => Ok(res),
            300..=399 => Err("gateway".into()),
            401 => Err("expired".into()),
            403 => Err("forbidden".into()),
            404 => Err("unavailable".into()),
            _ => Err("service".into()),
        }
    }
    pub fn json<T: DeserializeOwned>(req: RequestBuilder) -> Result<T, String> {
        let res = Self::send(req)?;
        if !res
            .headers()
            .get("content-type")
            .and_then(|v| v.to_str().ok())
            .is_some_and(|s| s.starts_with("application/json"))
        {
            return Err("gateway".into());
        }
        let mut bytes = Vec::new();
        res.take(2_097_153)
            .read_to_end(&mut bytes)
            .map_err(|_| "network")?;
        if bytes.len() > 2_097_152 {
            return Err("service".into());
        }
        serde_json::from_slice(&bytes).map_err(|_| "service".into())
    }
    #[cfg(feature = "desktop-studio")]
    pub fn session_cookie(&self) -> Option<(String, String)> {
        let cookies = self.jar.cookies(&self.base)?;
        cookies
            .to_str()
            .ok()?
            .split("; ")
            .filter_map(|pair| pair.split_once('='))
            .find(|(name, _)| match self.base.scheme() {
                "https" => *name == "__Host-gavix-session",
                _ => matches!(
                    *name,
                    "GAVIX_SESSION" | "gavix-local-session" | "__Host-gavix-session"
                ),
            })
            .map(|(name, value)| (name.to_owned(), value.to_owned()))
    }
    pub fn persist(&self) -> Result<(), String> {
        let value = self.jar.cookies(&self.base).ok_or("expired")?;
        vault::save(&self.path, value.to_str().map_err(|_| "storage")?)
    }
}
#[derive(Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct Account {
    pub display_name: String,
    pub roles: Vec<String>,
}
#[derive(Deserialize)]
pub struct Session {
    pub user: Option<Account>,
}
