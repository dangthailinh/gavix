#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod account;
mod catalog;
mod community;
mod library;
mod package_file;
mod package_player;
mod packages;
mod offline_ai;
mod platform;
mod player;
mod provider;
mod remote_catalog;
mod shortcut;
#[cfg(feature = "desktop-studio")]
mod studio;
mod updater;
mod vault;
mod y8;
use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindow, WebviewWindowBuilder};

fn launcher_only(window: &WebviewWindow) -> Result<(), String> {
    if window.label() == "main" {
        Ok(())
    } else {
        Err("access".into())
    }
}
#[tauri::command]
fn desktop_catalog(window: WebviewWindow) -> Result<&'static [y8::Game], String> {
    launcher_only(&window)?;
    Ok(&y8::GAMES)
}
#[tauri::command]
fn saved_games(window: WebviewWindow, app: AppHandle) -> Result<Vec<String>, String> {
    launcher_only(&window)?;
    app.state::<library::Library>().saved()
}
#[tauri::command]
fn set_saved(window: WebviewWindow, app: AppHandle, id: String, saved: bool) -> Result<(), String> {
    launcher_only(&window)?;
    let desktop = app.path().desktop_dir().map_err(|_| "shortcut")?;
    app.state::<library::Library>()
        .set_saved(&id, saved, &desktop)
}
#[tauri::command]
fn installed(window: WebviewWindow, app: AppHandle) -> Result<bool, String> {
    launcher_only(&window)?;
    Ok(catalog::ready(&app))
}
#[tauri::command]
fn install_sample(window: WebviewWindow, app: AppHandle) -> Result<(), String> {
    launcher_only(&window)?;
    catalog::install(&app)
}
#[tauri::command]
async fn launch_game(
    window: WebviewWindow,
    app: AppHandle,
    id: String,
    lang: String,
) -> Result<(), String> {
    launcher_only(&window)?;
    if app.state::<packages::Packages>().installed(&id)?.is_some() {
        return tauri::async_runtime::spawn_blocking(move || {
            package_player::open(&app, &id, &lang)
        })
        .await
        .map_err(|_| "window")?;
    }
    if app.state::<library::Library>().ai_title(&id)?.is_some() {
        return tauri::async_runtime::spawn_blocking(move || {
            remote_catalog::launch(&app, &id, &lang)
        })
        .await
        .map_err(|_| "service")?;
    }
    app.state::<player::PlayerServer>().open(&app, &id, &lang)
}
#[tauri::command]
async fn create_shortcut(
    window: WebviewWindow,
    app: AppHandle,
    id: String,
    lang: String,
) -> Result<(), String> {
    launcher_only(&window)?;
    if id == catalog::OFFLINE && !catalog::ready(&app) {
        return Err("install".into());
    }
    tauri::async_runtime::spawn_blocking(move || {
        let pkgs = app.state::<packages::Packages>();
        if let Some(m) = pkgs.installed(&id)? {
            return pkgs.shortcut(&app, &m, &lang);
        }
        let desktop = app.path().desktop_dir().map_err(|_| "shortcut")?;
        app.state::<library::Library>().shortcut(
            &id,
            if lang == "en" { "en" } else { "vi" },
            &desktop,
        )
    })
    .await
    .map_err(|_| "shortcut")?
}
fn home(app: &AppHandle) -> tauri::Result<()> {
    if let Some(w) = app.get_webview_window("main") {
        w.unminimize()?;
        w.show()?;
        w.set_focus()?;
        return Ok(());
    }
    WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
        .title("GAVIX Launcher")
        .inner_size(1280., 800.)
        .min_inner_size(640., 440.)
        .on_navigation(|u| {
            (u.scheme() == "http" || u.scheme() == "https")
                && u.host_str() == Some("tauri.localhost")
                || u.scheme() == "tauri" && u.host_str() == Some("localhost")
        })
        .on_new_window(|_, _| tauri::webview::NewWindowResponse::Deny)
        .build()?;
    Ok(())
}
fn startup(app: &AppHandle, args: &[String]) -> Result<(), String> {
    if args.len() == 1 && offline_ai::select(app, &args[0]) {
        home(app).map_err(|_| "window")?;
        if let Some(main) = app.get_webview_window("main") {
            let _ = main.eval("window.dispatchEvent(new Event('gavix:offline-selection'))");
        }
        return Ok(());
    }
    if args.first().map(String::as_str) == Some("--play") {
        let id = args.get(1).ok_or("unknown")?;
        let lang = if args.get(2).map(String::as_str) == Some("--lang")
            && args.get(3).map(String::as_str) == Some("en")
        {
            "en"
        } else {
            "vi"
        };
        if app.state::<packages::Packages>().installed(id)?.is_some()
            && package_player::open(app, id, lang).is_ok()
        {
            return Ok(());
        }
        if app.state::<library::Library>().ai_title(id)?.is_some() {
            let handle = app.clone();
            let id = id.to_owned();
            let lang = lang.to_owned();
            // Keep a working home window if the network is unavailable or the entry was withdrawn.
            home(app).map_err(|_| "window")?;
            tauri::async_runtime::spawn_blocking(move || {
                remote_catalog::launch(&handle, &id, &lang)
            });
            return Ok(());
        }
        if app
            .state::<player::PlayerServer>()
            .open(app, id, lang)
            .is_ok()
        {
            return Ok(());
        }
    }
    home(app).map_err(|_| "window".into())
}
fn main() {
    let builder = tauri::Builder::default();
    #[cfg(feature = "signed-updater")]
    let builder = builder.plugin(tauri_plugin_updater::Builder::new().build());
    builder
        .register_uri_scheme_protocol("gavixpkg", |ctx, req| {
            package_player::serve(ctx, req, false)
        })
        .register_uri_scheme_protocol("gavixcontrol", |ctx, req| {
            package_player::serve(ctx, req, true)
        })
        .plugin(tauri_plugin_single_instance::init(|app, args, _| {
            let _ = startup(app, &args[1..]);
        }))
        .invoke_handler(tauri::generate_handler![
            updater::launcher_update,
            account::account_action,
            community::community_hubs,
            community::community_entries,
            community::open_community,
            remote_catalog::ai_page,
            remote_catalog::saved_ai,
            packages::package_action,
            packages::package_snapshot,
            packages::package_catalog,
            offline_ai::take_offline_selection,
            desktop_catalog,
            saved_games,
            set_saved,
            installed,
            install_sample,
            launch_game,
            create_shortcut
        ])
        .setup(|app| {
            let handle = app.handle().clone();
            app.manage(offline_ai::Selection::default());
            app.manage(library::Library::open(&handle)?);
            app.manage(packages::Packages::open(&handle)?);
            packages::Packages::start_worker(handle.clone());
            app.manage(player::PlayerServer::start(handle.clone())?);
            startup(&handle, &std::env::args().skip(1).collect::<Vec<_>>())?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("GAVIX startup failed");
}

#[cfg(test)]
mod windows_acceptance;
