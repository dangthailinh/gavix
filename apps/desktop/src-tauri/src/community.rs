use crate::{
    launcher_only,
    platform::{self, Platform},
};
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, WebviewWindow};
use uuid::Uuid;

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Page<T> {
    items: Vec<T>,
    has_more: bool,
}
#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Hub {
    game_id: String,
    title: String,
}
#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Author {
    display_name: String,
}
#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Entry {
    id: String,
    body: String,
    author: Author,
    created_at: String,
    rating: Option<u8>,
}
#[derive(Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Feed {
    Reviews,
    Comments,
}

#[tauri::command]
pub async fn community_hubs(
    window: WebviewWindow,
    app: AppHandle,
    query: String,
    page: u32,
) -> Result<Page<Hub>, String> {
    launcher_only(&window)?;
    if query.chars().count() > 100 || page > 1000 {
        return Err("query".into());
    }
    tauri::async_runtime::spawn_blocking(move || {
        let platform = Platform::new(&app, false)?;
        let mut url = platform.url("/api/v1/games")?;
        url.query_pairs_mut()
            .append_pair("q", &query)
            .append_pair("page", &page.to_string());
        Platform::json(platform.client.get(url))
    })
    .await
    .map_err(|_| "service")?
}
#[tauri::command]
pub async fn community_entries(
    window: WebviewWindow,
    app: AppHandle,
    id: String,
    feed: Feed,
    page: u32,
) -> Result<Page<Entry>, String> {
    launcher_only(&window)?;
    let uuid = Uuid::parse_str(&id).map_err(|_| "query")?;
    if page > 1000 {
        return Err("query".into());
    }
    let kind = match feed {
        Feed::Reviews => "reviews",
        Feed::Comments => "comments",
    };
    tauri::async_runtime::spawn_blocking(move || {
        Platform::new(&app, false)?.get(&format!("/api/v1/games/{uuid}/{kind}?page={page}"))
    })
    .await
    .map_err(|_| "service")?
}
#[tauri::command]
pub fn open_community(
    window: WebviewWindow,
    lang: String,
    id: Option<String>,
) -> Result<(), String> {
    launcher_only(&window)?;
    let path = match id {
        Some(value) => format!("games/{}", Uuid::parse_str(&value).map_err(|_| "query")?),
        None => "community".into(),
    };
    let url = tauri::Url::parse(&format!(
        "{}/{}/{path}",
        platform::origin(),
        platform::locale(&lang)
    ))
    .map_err(|_| "address")?;
    platform::browser(&url)
}
