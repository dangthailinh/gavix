use crate::{launcher_only, package_file, platform::Platform};
use reqwest::{blocking::Client, redirect::Policy};
use rusqlite::{params, Connection, OptionalExtension};
use serde::{Deserialize, Serialize};
use std::{
    fs,
    path::PathBuf,
    sync::{Condvar, Mutex},
    time::{Duration, Instant},
};
use tauri::{AppHandle, Manager, WebviewWindow};
use uuid::Uuid;
type R<T> = Result<T, String>;
fn storage<T>(_: T) -> String {
    "storage".into()
}
#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Manifest {
    pub game_id: String,
    pub release_id: String,
    pub title: String,
    pub version_label: String,
    pub bytes: u64,
    pub sha256: String,
    pub entry_point: String,
    pub etag: String,
}
impl Manifest {
    pub fn valid(&self) -> bool {
        [&self.game_id, &self.release_id]
            .iter()
            .all(|id| Uuid::parse_str(id).is_ok_and(|u| u.to_string() == id.as_str()))
            && self.sha256.len() == 64
            && self
                .sha256
                .bytes()
                .all(|b| b.is_ascii_digit() || matches!(b, b'a'..=b'f'))
            && (1..=package_file::MAX).contains(&self.bytes)
            && !self.etag.is_empty()
            && !self.title.trim().is_empty()
    }
}
#[derive(Deserialize)]
struct Ticket {
    manifest: Manifest,
    url: String,
}
#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Page {
    items: Vec<Manifest>,
    has_more: bool,
}
#[derive(Serialize)]
pub struct Job {
    manifest: Manifest,
    status: String,
    done: u64,
    error: Option<String>,
}
#[derive(Serialize)]
pub struct Snapshot {
    jobs: Vec<Job>,
    installed: Vec<Manifest>,
}
pub struct Packages {
    db: Mutex<Connection>,
    pub root: PathBuf,
    wake: Condvar,
    pending: Mutex<bool>,
    pub operation: Mutex<()>,
}
impl Packages {
    pub fn open(app: &AppHandle) -> R<Self> {
        let root = app
            .path()
            .app_local_data_dir()
            .map_err(storage)?
            .join("packages");
        Self::open_directory(root)
    }
    fn open_directory(root: PathBuf) -> R<Self> {
        fs::create_dir_all(&root).map_err(storage)?;
        let db = Connection::open(root.join("packages.sqlite3")).map_err(storage)?;
        db.execute_batch("CREATE TABLE IF NOT EXISTS installed(id TEXT PRIMARY KEY,manifest TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY,manifest TEXT NOT NULL,status TEXT NOT NULL,done INTEGER NOT NULL DEFAULT 0,error TEXT,icon INTEGER NOT NULL);
      UPDATE jobs SET status='queued' WHERE status IN ('downloading','verifying','installing','waiting');").map_err(storage)?;
        Ok(Self {
            db: Mutex::new(db),
            root,
            wake: Condvar::new(),
            pending: Mutex::new(true),
            operation: Mutex::new(()),
        })
    }
    pub fn installed(&self, id: &str) -> R<Option<Manifest>> {
        let db = self.db.lock().map_err(storage)?;
        let data: Option<String> = db
            .query_row("SELECT manifest FROM installed WHERE id=?", [id], |r| {
                r.get(0)
            })
            .optional()
            .map_err(storage)?;
        data.map(|s| serde_json::from_str(&s).map_err(storage))
            .transpose()
    }
    pub fn zip(&self, m: &Manifest) -> PathBuf {
        self.root.join(format!("{}-{}.zip", m.release_id, m.sha256))
    }
    fn partial(&self, m: &Manifest) -> PathBuf {
        self.zip(m).with_extension("part")
    }
    fn signal(&self) {
        if let Ok(mut p) = self.pending.lock() {
            *p = true;
            self.wake.notify_one()
        }
    }
    fn snapshot(&self) -> R<Snapshot> {
        let db = self.db.lock().map_err(storage)?;
        let mut stmt = db
            .prepare("SELECT manifest,status,done,error FROM jobs ORDER BY rowid")
            .map_err(storage)?;
        let records = stmt
            .query_map([], |r| {
                Ok((
                    r.get::<_, String>(0)?,
                    r.get::<_, String>(1)?,
                    r.get::<_, i64>(2)? as u64,
                    r.get::<_, Option<String>>(3)?,
                ))
            })
            .map_err(storage)?;
        let mut jobs = vec![];
        for r in records {
            let (m, status, done, error) = r.map_err(storage)?;
            jobs.push(Job {
                manifest: serde_json::from_str(&m).map_err(storage)?,
                status,
                done,
                error,
            })
        }
        let mut stmt = db
            .prepare("SELECT manifest FROM installed ORDER BY rowid")
            .map_err(storage)?;
        let mut installed = vec![];
        for s in stmt
            .query_map([], |r| r.get::<_, String>(0))
            .map_err(storage)?
        {
            installed.push(serde_json::from_str(&s.map_err(storage)?).map_err(storage)?)
        }
        Ok(Snapshot { jobs, installed })
    }
    #[cfg(feature = "signed-updater")]
    pub fn can_restart(&self) -> bool {
        self.db.lock().ok().and_then(|db| db.query_row("SELECT NOT EXISTS(SELECT 1 FROM jobs WHERE status IN ('queued','downloading','verifying','installing','waiting'))",[],|r|r.get(0)).ok()).unwrap_or(false)
    }
    pub(crate) fn enqueue(&self, app: &AppHandle, id: &str, icon: bool) -> R<()> {
        let uid = Uuid::parse_str(id).map_err(|_| "unknown")?;
        let m = if let Some(game) = crate::offline_ai::release(id) {
            game.manifest.clone()
        } else {
            let api = Platform::new(app, true)?;
            let t: Ticket = api.get(&format!("/api/v1/desktop/packages/{uid}/ticket"))?;
            t.manifest
        };
        if !m.valid() || m.release_id != id {
            return Err("manifest".into());
        }
        if self
            .installed(&m.game_id)?
            .is_some_and(|installed| installed.release_id == m.release_id)
        {
            return Ok(());
        }
        let db = self.db.lock().map_err(storage)?;
        let changed=db.execute("INSERT INTO jobs(id,manifest,status,icon) VALUES(?,?,'queued',?) ON CONFLICT(id) DO UPDATE SET manifest=excluded.manifest,status='queued',done=0,error=NULL,icon=excluded.icon WHERE jobs.status IN ('error','done','paused')",params![m.game_id,serde_json::to_string(&m).map_err(storage)?,icon]).map_err(storage)?;
        if changed == 0 {
            return Err("busy".into());
        }
        drop(db);
        self.signal();
        Ok(())
    }
    fn next(&self, app: &AppHandle) -> R<Option<(Manifest, bool)>> {
        let db = self.db.lock().map_err(storage)?;
        let mut stmt = db.prepare("SELECT id,manifest,icon FROM jobs WHERE status IN ('queued','waiting') ORDER BY rowid").map_err(storage)?;
        let rows = stmt
            .query_map([], |r| {
                Ok((
                    r.get::<_, String>(0)?,
                    r.get::<_, String>(1)?,
                    r.get::<_, bool>(2)?,
                ))
            })
            .map_err(storage)?;
        let mut selected = None;
        for row in rows {
            let (id, data, icon) = row.map_err(storage)?;
            if app.get_webview_window(&format!("package-{id}")).is_none() {
                selected = Some((data, icon));
                break;
            }
            db.execute(
                "UPDATE jobs SET status='waiting' WHERE id=? AND status='queued'",
                [id],
            )
            .map_err(storage)?;
        }
        let Some((data, icon)) = selected else {
            return Ok(None);
        };
        let m: Manifest = serde_json::from_str(&data).map_err(storage)?;
        db.execute(
            "UPDATE jobs SET status='downloading',error=NULL WHERE id=?",
            [&m.game_id],
        )
        .map_err(storage)?;
        Ok(Some((m, icon)))
    }
    fn transfer(&self, app: &AppHandle, m: &Manifest, icon: bool) -> R<()> {
        if !m.valid() {
            return Err("manifest".into());
        }
        let cdn = Client::builder()
            .redirect(Policy::none())
            .timeout(Duration::from_secs(300))
            .build()
            .map_err(|_| "network")?;
        if let Some(game) = crate::offline_ai::release(&m.release_id) {
            let stage = tempfile::NamedTempFile::new_in(&self.root).map_err(storage)?;
            let mut last = None::<Instant>;
            let installed = crate::offline_ai::download(game, &cdn, stage.path(), |n| {
                if last.is_none_or(|t| t.elapsed() >= Duration::from_millis(150)) || n == m.bytes {
                    let db = self.db.lock().map_err(storage)?;
                    if db
                        .execute(
                            "UPDATE jobs SET done=? WHERE id=? AND status='downloading'",
                            params![n as i64, m.game_id],
                        )
                        .map_err(storage)?
                        == 0
                    {
                        return Err("paused".into());
                    }
                    last = Some(Instant::now());
                }
                Ok(())
            })?;
            {
                let db = self.db.lock().map_err(storage)?;
                if db
                    .execute(
                        "UPDATE jobs SET status='verifying' WHERE id=? AND status='downloading'",
                        [&m.game_id],
                    )
                    .map_err(storage)?
                    == 0
                {
                    return Err("paused".into());
                }
            }
            stage.persist(self.partial(&installed)).map_err(storage)?;
            return self.finish_install(app, &installed, icon);
        }
        let api = Platform::new(app, true)?;
        let temp = self.partial(m);
        let dest = self.zip(m);
        for attempt in 0..2 {
            let t: Ticket =
                api.get(&format!("/api/v1/desktop/packages/{}/ticket", m.release_id))?;
            if t.manifest != *m {
                return Err("changed".into());
            }
            if dest.exists() {
                break;
            }
            let url = tauri::Url::parse(&t.url).map_err(|_| "manifest")?;
            if !(url.scheme() == "https"
                || (url.scheme() == "http"
                    && url.host_str() == Some("127.0.0.1")
                    && api.base.host_str() == Some("127.0.0.1")))
                || !url.username().is_empty()
                || url.password().is_some()
            {
                return Err("manifest".into());
            }
            let mut last: Option<Instant> = None;
            let res = package_file::download(&cdn, url, &temp, m, |bytes| {
                if last.is_none_or(|t| t.elapsed() >= Duration::from_millis(150))
                    || bytes == m.bytes
                {
                    let db = self.db.lock().map_err(storage)?;
                    if db
                        .execute(
                            "UPDATE jobs SET done=? WHERE id=? AND status='downloading'",
                            params![bytes as i64, m.game_id],
                        )
                        .map_err(storage)?
                        == 0
                    {
                        return Err("paused".into());
                    }
                    last = Some(Instant::now())
                }
                Ok(())
            });
            if res.as_ref().err().map(String::as_str) == Some("linkExpired") && attempt == 0 {
                continue;
            }
            res?;
            break;
        }
        {
            let db = self.db.lock().map_err(storage)?;
            if db
                .execute(
                    "UPDATE jobs SET status='verifying',done=? WHERE id=? AND status='downloading'",
                    params![m.bytes as i64, m.game_id],
                )
                .map_err(storage)?
                == 0
            {
                return Err("paused".into());
            }
        }
        let archive = if dest.exists() { &dest } else { &temp };
        if let Err(e) = package_file::validate(archive, m.bytes, &m.sha256, &m.entry_point) {
            if e == "checksum" || e == "size" {
                fs::remove_file(archive).map_err(storage)?;
            }
            return Err(e);
        }
        let final_ticket: Ticket =
            api.get(&format!("/api/v1/desktop/packages/{}/ticket", m.release_id))?;
        if final_ticket.manifest != *m {
            return Err("changed".into());
        }
        self.finish_install(app, m, icon)
    }
    fn finish_install(&self, app: &AppHandle, m: &Manifest, icon: bool) -> R<()> {
        let _op = self.operation.lock().map_err(storage)?;
        if app
            .get_webview_window(&format!("package-{}", m.game_id))
            .is_some()
        {
            self.db
                .lock()
                .map_err(storage)?
                .execute("UPDATE jobs SET status='waiting' WHERE id=?", [&m.game_id])
                .map_err(storage)?;
            return Ok(());
        }
        self.activate(m)?;
        if icon && self.shortcut(app, m, "vi").is_err() {
            self.db
                .lock()
                .map_err(storage)?
                .execute("UPDATE jobs SET error='shortcut' WHERE id=?", [&m.game_id])
                .map_err(storage)?;
        }
        Ok(())
    }
    // Recoverable if the process stops after the rename but before SQLite commits.
    fn activate(&self, m: &Manifest) -> R<()> {
        let temp = self.partial(m);
        let dest = self.zip(m);
        if !dest.exists() {
            fs::rename(&temp, &dest).map_err(storage)?;
        }
        let old = self.installed(&m.game_id)?;
        {
            let mut db = self.db.lock().map_err(storage)?;
            let tx = db.transaction().map_err(storage)?;
            tx.execute(
                "INSERT OR REPLACE INTO installed VALUES(?,?)",
                params![m.game_id, serde_json::to_string(m).map_err(storage)?],
            )
            .map_err(storage)?;
            tx.execute(
                "UPDATE jobs SET status='done',error=NULL WHERE id=?",
                [&m.game_id],
            )
            .map_err(storage)?;
            tx.commit().map_err(storage)?;
        }
        if let Some(old) = old {
            if self.zip(&old) != dest {
                let _ = fs::remove_file(self.zip(&old));
            }
        }
        Ok(())
    }
    pub fn shortcut(&self, app: &AppHandle, m: &Manifest, lang: &str) -> R<()> {
        let desktop = app.path().desktop_dir().map_err(storage)?;
        app.state::<crate::library::Library>()
            .named_shortcut(&m.game_id, &m.title, lang, &desktop, false)
    }
    pub fn start_worker(app: AppHandle) {
        std::thread::spawn(move || {
            let state = app.state::<Self>();
            loop {
                let Ok(lock) = state.pending.lock() else {
                    break;
                };
                let Ok((mut flag, _)) =
                    state
                        .wake
                        .wait_timeout_while(lock, Duration::from_secs(4), |p| !*p)
                else {
                    break;
                };
                *flag = false;
                drop(flag);
                if let Ok(Some((m, icon))) = state.next(&app) {
                    if app
                        .get_webview_window(&format!("package-{}", m.game_id))
                        .is_some()
                    {
                        if let Ok(db) = state.db.lock() {
                            let _=db.execute("UPDATE jobs SET status='waiting' WHERE id=? AND status='downloading'",[&m.game_id]);
                        }
                        continue;
                    }
                    if let Err(code) = state.transfer(&app, &m, icon) {
                        if code == "paused" {
                            continue;
                        }
                        if let Ok(db) = state.db.lock() {
                            let _=db.execute("UPDATE jobs SET status='error',error=? WHERE id=? AND status IN ('downloading','verifying','installing')",params![code,m.game_id]);
                        }
                    }
                }
            }
        });
    }
    pub(crate) fn action(&self, app: &AppHandle, id: &str, action: &str) -> R<()> {
        let _op = self.operation.lock().map_err(storage)?;
        if action == "uninstall" {
            if app.get_webview_window(&format!("package-{id}")).is_some() {
                return Err("playing".into());
            }
            let m = self.installed(id)?.ok_or("unknown")?;
            let mut db = self.db.lock().map_err(storage)?;
            let active:bool=db.query_row("SELECT EXISTS(SELECT 1 FROM jobs WHERE id=? AND status NOT IN ('done','error'))",[id],|r|r.get(0)).map_err(storage)?;
            if active {
                return Err("busy".into());
            }
            app.state::<crate::library::Library>()
                .remove_managed(id, &app.path().desktop_dir().map_err(storage)?)?;
            let tx = db.transaction().map_err(storage)?;
            tx.execute("DELETE FROM installed WHERE id=?", [id])
                .map_err(storage)?;
            tx.execute("DELETE FROM jobs WHERE id=?", [id])
                .map_err(storage)?;
            tx.commit().map_err(storage)?;
            if self.zip(&m).exists() {
                fs::remove_file(self.zip(&m)).map_err(storage)?
            }
            return Ok(());
        }
        let sql=match action{"pause"=>"UPDATE jobs SET status='paused' WHERE id=? AND status IN ('queued','downloading','waiting')","resume"=>"UPDATE jobs SET status='queued',error=NULL WHERE id=? AND status IN ('error','paused')",_=>return Err("unknown".into())};
        self.db
            .lock()
            .map_err(storage)?
            .execute(sql, [id])
            .map_err(storage)?;
        self.signal();
        Ok(())
    }
}
#[tauri::command]
pub fn package_snapshot(window: WebviewWindow, app: AppHandle) -> R<Snapshot> {
    launcher_only(&window)?;
    app.state::<Packages>().snapshot()
}
#[tauri::command]
pub async fn package_catalog(window: WebviewWindow, app: AppHandle, page: u32) -> R<Page> {
    launcher_only(&window)?;
    tauri::async_runtime::spawn_blocking(move || {
        let api = Platform::new(&app, false)?;
        let mut response: Page = api.get(&format!("/api/v1/desktop/packages?page={page}"))?;
        response.items.retain(Manifest::valid);
        Ok(response)
    })
    .await
    .map_err(|_| "service")?
}
#[tauri::command]
pub async fn package_action(
    window: WebviewWindow,
    app: AppHandle,
    id: String,
    action: String,
    icon: bool,
) -> R<()> {
    launcher_only(&window)?;
    tauri::async_runtime::spawn_blocking(move || {
        let p = app.state::<Packages>();
        if action == "install" {
            p.enqueue(&app, &id, icon)
        } else {
            p.action(&app, &id, &action)
        }
    })
    .await
    .map_err(|_| "service")?
}

#[cfg(test)]
#[path = "package_queue_tests.rs"]
mod queue_tests;

#[cfg(test)]
#[path = "package_update_acceptance.rs"]
mod update_acceptance;
