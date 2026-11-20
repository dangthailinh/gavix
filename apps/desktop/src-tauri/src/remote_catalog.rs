use crate::{
    launcher_only,
    library::Library,
    platform::{self, Platform},
};
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, WebviewWindow};
use uuid::Uuid;

#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AiGame {
    pub id: String,
    pub title: String,
    #[serde(default)]
    pub description: Option<String>,
    #[serde(default)]
    pub play_url: Option<String>,
    pub genres: Vec<String>,
    pub creator: Option<String>,
    pub visibility: String,
}
#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Page {
    pub items: Vec<AiGame>,
    pub has_more: bool,
}
#[tauri::command]
pub async fn ai_page(
    window: WebviewWindow,
    app: AppHandle,
    page: u32,
    query: String,
) -> Result<Page, String> {
    launcher_only(&window)?;
    if page > 10000 || query.chars().count() > 100 {
        return Err("query".into());
    }
    tauri::async_runtime::spawn_blocking(move || {
        let p = Platform::new(&app, false)?;
        let mut url = p.url("/api/v1/ai-games")?;
        url.query_pairs_mut()
            .append_pair("page", &page.to_string())
            .append_pair("q", &query);
        let mut response: Page = Platform::json(p.client.get(url))?;
        response.items.retain(|g| {
            g.visibility == "PUBLISHED" && Uuid::parse_str(&g.id).is_ok() && !g.title.is_empty()
        });
        app.state::<Library>().cache_ai(&response.items)?;
        Ok(response)
    })
    .await
    .map_err(|_| "service")?
}
#[tauri::command]
pub fn saved_ai(window: WebviewWindow, app: AppHandle) -> Result<Vec<AiGame>, String> {
    launcher_only(&window)?;
    app.state::<Library>().saved_ai()
}
pub fn launch(app: &AppHandle, id: &str, lang: &str) -> Result<(), String> {
    let uuid = Uuid::parse_str(id).map_err(|_| "unknown")?;
    let p = Platform::new(app, false)?;
    let game: AiGame = p.get(&format!("/api/v1/ai-games/{uuid}"))?;
    if game.id != id || game.visibility != "PUBLISHED" {
        return Err("unavailable".into());
    }
    // The GAVIX page rechecks its embed policy and handles publisher-only games.
    platform::browser(&p.url(&format!("/{}/ai-games/{uuid}", platform::locale(lang)))?)
}
