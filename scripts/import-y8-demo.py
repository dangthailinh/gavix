"""Import a curated set of official publisher embeds, never executable builds.

Manual invocation: python scripts/import-y8-demo.py
No runtime crawling; a failed or changed upstream document preserves the snapshot.
"""
import json
import re
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request, urlopen

SOURCE = "https://www.y8.com/games_for_your_website"
SELECTED = (
    "puppy_match_html5", "animal_jigsaw_puzzle", "block_sort",
    "world_flags_quiz_webgl", "neon_jump_webgl", "solitaire_hawaiian",
    "ping_pong_3d_webgl", "car_push_driving", "word_connect_webgl",
    "diary_maggie_smoothie_craze", "lexi_desert_glow", "snake_rush_3d",
)
TARGET = Path(__file__).resolve().parents[1] / "apps/web/src/data/y8-demo.json"
LIMIT = 2_000_000


class EmbedMarkup(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.frames = []

    def handle_starttag(self, tag, attrs):
        if tag != "iframe":
            return
        attributes = dict(attrs)
        frame = {"embedUrl": attributes.get("src", "")}
        for dimension in ("width", "height"):
            match = re.search(rf"{dimension}:\s*(\d+)px", attributes.get("style", ""))
            if match:
                frame[dimension] = int(match[1])
        self.frames.append(frame)


class Catalog(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.items = []
        self.item = None
        self.embed_text = None

    def handle_starttag(self, tag, attrs):
        if self.embed_text is not None:
            # Older Python emits tags here; newer versions deliver textarea data.
            self.embed_text.append(self.get_starttag_text())
            return
        a = dict(attrs)
        if tag == "li" and "item--house-games" in a.get("class", "").split():
            self.item = {"technology": json.loads(a["data-technologies"])[0]}
        if self.item is None:
            return
        if tag == "textarea":
            self.embed_text = []
            return
        if tag == "a" and a.get("aria-label") and not self.item.get("sourceUrl"):
            self.item.update(title=a["aria-label"], sourceUrl=a.get("href", ""))
        if tag == "img" and a.get("data-src"):
            self.item["thumbnail"] = a["data-src"]
            for candidate in a.get("data-srcset", "").split(","):
                parts = candidate.strip().split()
                if len(parts) == 2 and parts[1] == "760w":
                    self.item["thumbnail"] = parts[0]

    def handle_data(self, data):
        if self.embed_text is not None:
            self.embed_text.append(data)

    def handle_endtag(self, tag):
        if self.embed_text is not None:
            if tag != "textarea":
                self.embed_text.append(f"</{tag}>")
                return
            embed = EmbedMarkup()
            embed.feed("".join(self.embed_text))
            embed.close()
            if len(embed.frames) != 1 or "embedUrl" in self.item:
                raise ValueError("Publisher item must contain exactly one embed")
            self.item.update(embed.frames[0])
            self.embed_text = None
        if tag == "li" and self.item:
            self.items.append(self.item)
            self.item = None


def extract(document):
    catalog = Catalog()
    catalog.feed(document)
    catalog.close()
    games = []
    for slug in SELECTED:
        matches = [g for g in catalog.items if g.get("sourceUrl") == f"https://www.y8.com/games/{slug}"]
        if len(matches) != 1:
            raise ValueError(f"Publisher listing missing/duplicated: {slug}")
        game = matches[0]
        if game.get("embedUrl") != f"https://y8.com/embed/{slug}":
            raise ValueError(f"Official embed missing/changed: {slug}")
        if not re.fullmatch(r"https://cdn2\.y8\.com/cloudimage/\d+/file/[a-zA-Z0-9_-]+\.webp", game.get("thumbnail", "")):
            raise ValueError(f"Unexpected thumbnail: {slug}")
        if not 1 <= len(game["title"]) <= 100 or game["technology"] not in ("html5", "unity_webgl"):
            raise ValueError(f"Unexpected metadata: {slug}")
        if any(not 200 <= game.get(d, 0) <= 1920 for d in ("width", "height")):
            raise ValueError(f"Unexpected dimensions: {slug}")
        games.append({"id": slug, **game})
    return games


def main():
    request = Request(SOURCE, headers={"User-Agent": "GAVIX-Demo-Importer/0.1 (manual publisher metadata import)"})
    with urlopen(request, timeout=30) as response:
        if response.url != SOURCE or response.headers.get_content_type() != "text/html":
            raise ValueError("Unexpected publisher response")
        body = response.read(LIMIT + 1)
        if len(body) > LIMIT:
            raise ValueError("Publisher document exceeds size limit")
    snapshot = {"source": SOURCE, "fetchedAt": datetime.now(timezone.utc).isoformat(), "games": extract(body.decode("utf-8"))}
    temporary = TARGET.with_suffix(".json.tmp")
    temporary.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(TARGET)
    print(f"Imported {len(snapshot['games'])} official embeds into {TARGET}")


if __name__ == "__main__":
    main()
