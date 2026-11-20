use crate::catalog::ONLINE;
use serde::{Deserialize, Serialize};
use std::sync::LazyLock;
use uuid::Uuid;

#[derive(Deserialize)]
struct Snapshot {
    games: Vec<PublisherGame>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct PublisherGame {
    id: String,
    title: String,
    embed_url: String,
    width: u16,
    height: u16,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Game {
    pub id: String,
    pub title: String,
    pub source: Source,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Source {
    kind: &'static str,
    pub source_id: String,
    pub width: u16,
    pub height: u16,
}

pub static GAMES: LazyLock<Vec<Game>> = LazyLock::new(|| {
    let snapshot: Snapshot =
        serde_json::from_str(include_str!("../../../web/src/data/y8-demo.json"))
            .expect("reviewed publisher snapshot");
    let namespace = Uuid::parse_str(ONLINE).expect("legacy Y8 id");
    snapshot
        .games
        .into_iter()
        .filter(|g| {
            !g.id.is_empty()
                && g.id
                    .bytes()
                    .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'_')
                && g.embed_url == format!("https://y8.com/embed/{}", g.id)
                && g.width > 0
                && g.height > 0
        })
        .map(|g| Game {
            id: if g.id == "animal_jigsaw_puzzle" {
                ONLINE.into()
            } else {
                Uuid::new_v5(&namespace, g.id.as_bytes()).to_string()
            },
            title: g.title,
            source: Source {
                kind: "Y8",
                source_id: g.id,
                width: g.width,
                height: g.height,
            },
        })
        .collect()
});
pub fn find(id: &str) -> Option<&'static Game> {
    GAMES.iter().find(|g| g.id == id)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;
    #[test]
    fn every_reviewed_game_has_a_distinct_id_and_legacy_links_survive() {
        let raw: Snapshot =
            serde_json::from_str(include_str!("../../../web/src/data/y8-demo.json")).unwrap();
        assert_eq!(GAMES.len(), raw.games.len());
        assert_eq!(
            GAMES.iter().map(|g| &g.id).collect::<HashSet<_>>().len(),
            GAMES.len()
        );
        assert_eq!(
            find(ONLINE).unwrap().source.source_id,
            "animal_jigsaw_puzzle"
        );
    }
}
