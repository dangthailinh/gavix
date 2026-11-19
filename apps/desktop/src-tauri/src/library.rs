use crate::{catalog, shortcut, y8};
use rusqlite::{params, Connection, OptionalExtension};
use sha2::{Digest, Sha256};
use std::{
    fs,
    path::{Path, PathBuf},
    sync::Mutex,
};
use tauri::{AppHandle, Manager};

pub struct Library(Mutex<Connection>);
type Result<T> = std::result::Result<T, String>;
fn storage<T>(_: T) -> String {
    "storage".into()
}
impl Library {
    pub fn open(app: &AppHandle) -> Result<Self> {
        let dir = app.path().app_local_data_dir().map_err(storage)?;
        fs::create_dir_all(&dir).map_err(storage)?;
        Self::from_db(Connection::open(dir.join("library.sqlite3")).map_err(storage)?)
    }
    fn from_db(db: Connection) -> Result<Self> {
        db.execute_batch("CREATE TABLE IF NOT EXISTS ai_catalog (id TEXT PRIMARY KEY, title TEXT NOT NULL, metadata TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS saved_games (id TEXT PRIMARY KEY);
            CREATE TABLE IF NOT EXISTS shortcuts (id TEXT PRIMARY KEY, name TEXT NOT NULL, digest BLOB NOT NULL);").map_err(storage)?;
        Ok(Self(Mutex::new(db)))
    }
    pub fn cache_ai(&self, games: &[crate::remote_catalog::AiGame]) -> Result<()> {
        let mut db = self.0.lock().map_err(storage)?;
        let tx = db.transaction().map_err(storage)?;
        for game in games {
            tx.execute(
                "INSERT OR REPLACE INTO ai_catalog VALUES (?,?,?)",
                params![
                    game.id,
                    game.title,
                    serde_json::to_string(game).map_err(storage)?
                ],
            )
            .map_err(storage)?;
        }
        tx.commit().map_err(storage)
    }
    pub fn saved_ai(&self) -> Result<Vec<crate::remote_catalog::AiGame>> {
        let db = self.0.lock().map_err(storage)?;
        let mut stmt = db
            .prepare("SELECT metadata FROM ai_catalog JOIN saved_games USING(id) ORDER BY title")
            .map_err(storage)?;
        let rows = stmt
            .query_map([], |row| row.get::<_, String>(0))
            .map_err(storage)?;
        rows.map(|r| serde_json::from_str(&r.map_err(storage)?).map_err(storage))
            .collect()
    }
    pub fn ai_title(&self, id: &str) -> Result<Option<String>> {
        self.0
            .lock()
            .map_err(storage)?
            .query_row("SELECT title FROM ai_catalog WHERE id=?", [id], |r| {
                r.get(0)
            })
            .optional()
            .map_err(storage)
    }
    pub fn saved(&self) -> Result<Vec<String>> {
        let db = self.0.lock().map_err(storage)?;
        let mut stmt = db
            .prepare("SELECT id FROM saved_games ORDER BY id")
            .map_err(storage)?;
        let ids = stmt
            .query_map([], |r| r.get(0))
            .map_err(storage)?
            .collect::<rusqlite::Result<Vec<_>>>()
            .map_err(storage)?;
        Ok(ids)
    }
    pub fn set_saved(&self, id: &str, saved: bool, desktop: &Path) -> Result<()> {
        if y8::find(id).is_none() && self.ai_title(id)?.is_none() {
            return Err("unknown".into());
        }
        let mut db = self.0.lock().map_err(storage)?;
        let tx = db.transaction().map_err(storage)?;
        if saved {
            tx.execute("INSERT OR IGNORE INTO saved_games VALUES (?)", [id])
                .map_err(storage)?;
        } else {
            if let Some(path) = owned_link(&tx, id, desktop)? {
                fs::remove_file(path).map_err(|_| "shortcut")?;
            }
            tx.execute("DELETE FROM shortcuts WHERE id=?", [id])
                .map_err(storage)?;
            tx.execute("DELETE FROM saved_games WHERE id=?", [id])
                .map_err(storage)?;
        }
        tx.commit().map_err(storage)
    }
    pub fn shortcut(&self, id: &str, lang: &str, desktop: &Path) -> Result<()> {
        let title = catalog::title(id)
            .map(str::to_owned)
            .or(self.ai_title(id)?)
            .ok_or("unknown")?;
        self.named_shortcut(id, &title, lang, desktop, id != catalog::OFFLINE)
    }
    pub fn remove_managed(&self, id: &str, desktop: &Path) -> Result<()> {
        let db = self.0.lock().map_err(storage)?;
        if let Some(path) = owned_link(&db, id, desktop)? {
            fs::remove_file(path).map_err(storage)?
        }
        db.execute("DELETE FROM shortcuts WHERE id=?", [id])
            .map_err(storage)?;
        Ok(())
    }
    pub fn named_shortcut(
        &self,
        id: &str,
        title: &str,
        lang: &str,
        desktop: &Path,
        save: bool,
    ) -> Result<()> {
        let db = self.0.lock().map_err(storage)?;
        if owned_link(&db, id, desktop)?.is_none() {
            shortcut::create(desktop, title, id, lang, |name, digest| {
                db.execute(
                    "INSERT OR REPLACE INTO shortcuts VALUES (?,?,?)",
                    params![id, name, digest],
                )
                .map_err(storage)?;
                Ok(())
            })?;
        }
        if save {
            db.execute("INSERT OR IGNORE INTO saved_games VALUES (?)", [id])
                .map_err(storage)?;
        }
        Ok(())
    }
}
// Record the exact shell link we created. A replacement with the same filename belongs to its owner.
fn owned_link(db: &Connection, id: &str, desktop: &Path) -> Result<Option<PathBuf>> {
    let record: Option<(String, Vec<u8>)> = db
        .query_row("SELECT name,digest FROM shortcuts WHERE id=?", [id], |r| {
            Ok((r.get(0)?, r.get(1)?))
        })
        .optional()
        .map_err(storage)?;
    let Some((name, digest)) = record else {
        return Ok(None);
    };
    if Path::new(&name).file_name() != Some(name.as_ref()) || !name.ends_with(".lnk") {
        return Err(storage(()));
    }
    let path = desktop.join(name);
    match fs::symlink_metadata(&path) {
        Ok(meta) if meta.is_file() && meta.len() < 1024 * 1024 => {
            let contents = fs::read(&path).map_err(storage)?;
            Ok((Sha256::digest(contents)[..] == digest).then_some(path))
        }
        Ok(_) => Ok(None),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(storage(e)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn links_survive_restart_and_replacements_are_preserved() {
        let dir = tempfile::tempdir().unwrap();
        let root = dir.path();
        let dbfile = root.join("library.db");
        let open = || Library::from_db(Connection::open(&dbfile).unwrap()).unwrap();
        let game = &y8::GAMES[0];
        let name = format!("{} Â· GAVIX", game.title);
        let original = root.join(format!("{name}.lnk"));
        fs::write(&original, b"my own link").unwrap();
        let db = open();
        db.shortcut(&game.id, "vi", root).unwrap();
        drop(db);
        let db = open();
        assert_eq!(db.saved().unwrap(), vec![game.id.clone()]);
        let managed = root.join(format!("{name} (2).lnk"));
        assert!(managed.exists());
        db.shortcut(&game.id, "vi", root).unwrap();
        assert!(!root.join(format!("{name} (3).lnk")).exists());
        fs::remove_file(&managed).unwrap();
        db.shortcut(&game.id, "vi", root).unwrap();
        assert!(managed.exists());
        fs::write(&managed, b"my replacement").unwrap();
        db.set_saved(&game.id, false, root).unwrap();
        assert!(db.saved().unwrap().is_empty());
        assert_eq!(fs::read(original).unwrap(), b"my own link");
        assert_eq!(fs::read(managed).unwrap(), b"my replacement");
        db.shortcut(&game.id, "vi", root).unwrap();
        let third = root.join(format!("{name} (3).lnk"));
        assert!(third.exists());
        db.set_saved(&game.id, false, root).unwrap();
        assert!(!third.exists());
    }
}
