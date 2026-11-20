//! Opt-in acceptance test with the local DesktopDistributionIntegrationTests fixture.
use crate::{
    account,
    library::Library,
    package_player,
    packages::Packages,
    platform::{Platform, Session},
};
use serde_json::{json, Value};
use std::{
    collections::HashMap,
    fs,
    path::PathBuf,
    time::{Duration, Instant},
};
use tauri::{AppHandle, Manager};

fn authorize(app: &AppHandle, page: &tauri::Url) -> Result<(), String> {
    let info = tauri::Url::parse(&format!(
        "http://localhost/?{}",
        page.fragment().ok_or("fragment")?
    ))
    .map_err(|_| "fragment")?
    .query_pairs()
    .into_owned()
    .collect::<HashMap<_, _>>();
    let browser = Platform::new(app, false)?;
    let post = |path: &str, body: Value| -> Result<Value, String> {
        let req = browser.client.post(browser.url(path)?);
        Platform::json(
            browser
                .csrf(req)?
                .header("X-Turnstile-Token", uuid::Uuid::new_v4().to_string())
                .json(&body),
        )
    };
    post(
        "/api/v1/auth/sessions",
        json!({"email":"launcher-test@example.test","password":std::env::var("GAVIX_DESKTOP_QA_PASSWORD").map_err(|_|"fixture password")?}),
    )?;
    let grant = post(
        "/api/v1/auth/desktop/grants",
        json!({"challenge":info["challenge"],"state":info["state"]}),
    )?;
    let port = info["port"].parse::<u16>().map_err(|_| "port")?;
    let mut url =
        tauri::Url::parse(&format!("http://127.0.0.1:{port}/callback")).map_err(|_| "url")?;
    url.query_pairs_mut()
        .append_pair("code", grant["code"].as_str().ok_or("code")?)
        .append_pair("state", &info["state"]);
    std::thread::spawn(move || {
        let _ = reqwest::blocking::get(url);
    });
    Ok(())
}
pub(crate) fn until(check: impl Fn() -> bool, seconds: u64) -> Result<(), String> {
    let start = Instant::now();
    while !check() {
        if start.elapsed() > Duration::from_secs(seconds) {
            return Err("fixture timeout".into());
        }
        std::thread::sleep(Duration::from_millis(100));
    }
    Ok(())
}
fn exercise(app: &AppHandle, dir: PathBuf) -> Result<(), String> {
    let fixture: Value =
        serde_json::from_slice(&fs::read(dir.join("ready.json")).map_err(|_| "fixture")?)
            .map_err(|_| "fixture")?;
    let release = fixture["release"].as_str().ok_or("release")?;
    let game = fixture["game"].as_str().ok_or("game")?;
    account::login(app.clone(), "vi".into(), |url| authorize(app, url))
        .map_err(|e| format!("login: {e}"))?;
    let api = Platform::new(app, true)?;
    let session: Session = api.get("/api/v1/auth/session")?;
    if session.user.is_none() {
        return Err("desktop session".into());
    }
    #[cfg(feature = "desktop-studio")]
    {
        crate::studio::open(app, &api, "vi")?;
        let window = app.get_webview_window("creator-studio").ok_or("studio")?;
        until(|| window.url().is_ok_and(|u| u.path() == "/vi/studio"), 30)?;
        until(
            || {
                let (tx, rx) = std::sync::mpsc::channel();
                window
                    .eval_with_callback("document.readyState", move |s| {
                        let _ = tx.send(s);
                    })
                    .is_ok()
                    && rx
                        .recv_timeout(Duration::from_secs(2))
                        .is_ok_and(|s| s.contains("complete"))
            },
            30,
        )?;
        window.eval(r#"(async()=>{
            try {
              const response=await fetch('/api/v1/auth/session');
              const session=await response.json();
              if (!session.user?.roles?.includes('CREATOR')) throw Error();
              const csrf=await fetch('/api/v1/auth/csrf').then(r=>r.json());
              const r=await fetch('/api/v1/studio/games',{method:'POST',headers:{'Content-Type':'application/json',[csrf.headerName]:csrf.token},
                body:JSON.stringify({clientRequestId:crypto.randomUUID(),metadata:{title:'Circuit draft',description:'GAVIX desktop acceptance',category:'puzzle',categories:['puzzle'],platform:'HTML5',aiAssisted:false}})});
              if(!r.ok) throw Error();
              const draft=await r.json();
              const read=await fetch('/api/v1/studio/games/'+draft.id);
              document.title=read.ok?'GAVIX QA draft saved':'GAVIX QA draft failed';
            }catch{document.title='GAVIX QA draft failed'}
        })()"#).map_err(|_|"studio script")?;
        until(
            || {
                let (tx, rx) = std::sync::mpsc::channel();
                window
                    .eval_with_callback("document.title", move |s| {
                        let _ = tx.send(s);
                    })
                    .is_ok()
                    && rx
                        .recv_timeout(Duration::from_secs(2))
                        .is_ok_and(|s| s.contains("GAVIX QA draft saved"))
            },
            25,
        )?;
        window.close().map_err(|_| "studio close")?;
    }
    let library = app.state::<Library>();
    let page: crate::remote_catalog::Page = api.get("/api/v1/ai-games?page=0")?;
    let ai = page.items.first().ok_or("empty AI catalog")?;
    library.cache_ai(&page.items)?;
    library.set_saved(&ai.id, true, &dir)?;
    let reopened = Library::open(app)?;
    if !reopened
        .saved_ai()?
        .iter()
        .any(|g| g.id == ai.id && g.title == ai.title)
    {
        return Err("AI library persistence".into());
    }
    library.set_saved(&ai.id, false, &dir)?;
    let packages = app.state::<Packages>();
    packages.enqueue(app, release, false)?;
    packages.action(app, game, "pause")?;
    packages.action(app, game, "resume")?;
    until(|| packages.installed(game).ok().flatten().is_some(), 60)?;
    // End the desktop session before opening the installed package.
    Platform::send(api.csrf(api.client.delete(api.url("/api/v1/auth/session")?))?)?;
    crate::vault::clear(&api.path)?;
    package_player::open(app, game, "vi")?;
    if packages.action(app, game, "uninstall").err().as_deref() != Some("playing") {
        return Err("open game uninstall guard".into());
    }
    fs::write(dir.join("player-open"), std::process::id().to_string())
        .map_err(|_| "fixture marker")?;
    until(|| dir.join("player-played").exists(), 100)?;
    app.get_webview_window(&format!("package-{game}"))
        .ok_or("player closed")?
        .close()
        .map_err(|_| "window")?;
    until(
        || app.get_webview_window(&format!("package-{game}")).is_none(),
        8,
    )?;
    packages.action(app, game, "uninstall")?;
    if packages.installed(game)?.is_some() {
        return Err("uninstall".into());
    }
    Ok(())
}
#[test]
#[ignore = "requires disposable loopback API, S3 and a Windows desktop"]
fn real_windows_install_play_and_uninstall() {
    assert_eq!(crate::platform::origin(), "http://127.0.0.1:39871");
    let dir = PathBuf::from(std::env::var("GAVIX_DESKTOP_QA_DIR").expect("fixture dir"));
    run_window_test(dir, exercise);
}

pub(crate) fn run_window_test(
    dir: PathBuf,
    exercise: fn(&AppHandle, PathBuf) -> Result<(), String>,
) {
    let mut ctx = tauri::generate_context!();
    ctx.config_mut().identifier = format!("vn.khanhlab.gavix.qa-{}", uuid::Uuid::new_v4());
    let app = tauri::Builder::default()
        .any_thread()
        .register_uri_scheme_protocol("gavixpkg", |ctx, req| {
            package_player::serve(ctx, req, false)
        })
        .register_uri_scheme_protocol("gavixcontrol", |ctx, req| {
            package_player::serve(ctx, req, true)
        })
        .setup(move |app| {
            let handle = app.handle().clone();
            app.manage(Library::open(&handle)?);
            app.manage(Packages::open(&handle)?);
            Packages::start_worker(handle.clone());
            tauri::WebviewWindowBuilder::new(
                app,
                "fixture",
                tauri::WebviewUrl::External("about:blank".parse()?),
            )
            .visible(false)
            .build()?;
            std::thread::spawn(move || {
                let result = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                    exercise(&handle, dir)
                }));
                let exit = match result {
                    Ok(Ok(())) => 0,
                    other => {
                        eprintln!("Windows acceptance: {other:?}");
                        1
                    }
                };
                handle.exit(exit);
            });
            Ok(())
        })
        .build(ctx)
        .unwrap();
    assert_eq!(app.run_return(|_, _| {}), 0);
}
