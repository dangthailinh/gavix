"""Import a curated set of official publisher embeds, never executable builds.

Manual invocation: python scripts/import-y8-demo.py
No runtime crawling; a failed or changed upstream document preserves the snapshot.
"""
from concurrent.futures import ThreadPoolExecutor
from tempfile import TemporaryDirectory
import json
import re
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request, urlopen

SOURCE = "https://www.y8.com/games_for_your_website"
ROOT = Path(__file__).resolve().parents[1]
ADDITIONS = json.loads((ROOT / "apps/web/src/data/y8-additions.json").read_text(encoding="utf-8"))
SELECTED = (
    "puppy_match_html5", "animal_jigsaw_puzzle", "block_sort",
    "world_flags_quiz_webgl", "neon_jump_webgl", "solitaire_hawaiian",
    "ping_pong_3d_webgl", "car_push_driving", "word_connect_webgl",
    "diary_maggie_smoothie_craze", "lexi_desert_glow", "snake_rush_3d", *ADDITIONS,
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


def fetch(url, content_type, limit):
    request = Request(url, headers={"User-Agent": "GAVIX-Demo-Importer/0.2 (manual publisher metadata import)"})
    with urlopen(request, timeout=30) as response:
        if response.url != url or response.headers.get_content_type() != content_type:
            raise ValueError(f"Unexpected publisher response for {url}")
        body = response.read(limit + 1)
        if len(body) > limit:
            raise ValueError(f"Publisher response exceeds size limit: {url}")
        return body


def publisher_games():
    # Earlier selections can move to later pages as Y8 publishes new games.
    pages = []
    found = set()
    for number in range(1, 7):
        url = SOURCE if number == 1 else f"{SOURCE}?page={number}"
        page = fetch(url, "text/html", LIMIT).decode("utf-8")
        listing = Catalog()
        listing.feed(page)
        listing.close()
        if not listing.items:
            raise ValueError(f"Publisher returned no items: {url}")
        pages.append(page)
        found.update(item.get("sourceUrl", "") for item in listing.items)
        if all(f"https://www.y8.com/games/{slug}" in found for slug in SELECTED):
            break
    return extract("\n".join(pages))


def main():
    games = publisher_games()
    public = ROOT / "apps/desktop/public"
    previous = json.loads(TARGET.read_text(encoding="utf-8")) if TARGET.exists() else {"games": []}
    old_urls = {game["id"]: game["thumbnail"] for game in previous["games"]}

    with TemporaryDirectory(dir=public) as staging:
        def stage_cover(game):
            slug = game["id"]
            target = public / ("animal.webp" if slug == "animal_jigsaw_puzzle" else f"y8/{slug}.webp")
            if target.is_file() and old_urls.get(slug) == game["thumbnail"]:
                return None
            data = fetch(game["thumbnail"], "image/webp", LIMIT)
            if data[:4] != b"RIFF" or data[8:12] != b"WEBP" or int.from_bytes(data[4:8], "little") + 8 != len(data):
                raise ValueError(f"Invalid WebP cover: {slug}")
            temp = Path(staging) / f"{slug}.webp"
            temp.write_bytes(data)
            return temp, target

        with ThreadPoolExecutor(max_workers=3) as pool:
            covers = list(pool.map(stage_cover, games))
        for pair in covers:
            if pair:
                temp, target = pair
                target.parent.mkdir(exist_ok=True)
                temp.replace(target)

    snapshot = {"source": SOURCE, "fetchedAt": datetime.now(timezone.utc).isoformat(), "games": games}
    if games != previous["games"]:
        temporary = TARGET.with_suffix(".json.tmp")
        temporary.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        temporary.replace(TARGET)
    print(f"Verified {len(games)} official embeds and desktop covers")


if __name__ == "__main__":
    main()
