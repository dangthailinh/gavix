"""HTTP regression smoke against a running local build: python scripts/verify-y8-navigation.py [origin]."""
import sys
import unittest
from html.parser import HTMLParser
from urllib.request import urlopen

ORIGIN = sys.argv.pop(1) if len(sys.argv) > 1 else "http://127.0.0.1:3000"


class Markup(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.links, self.forms, self.entries = [], [], []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "a":
            self.links.append(attributes.get("href", ""))
            if "demo-entry" in attributes.get("class", "").split():
                self.entries.append(attributes.get("href"))
        if tag == "form":
            self.forms.append(attributes.get("action"))


def fetch(path):
    with urlopen(ORIGIN + path, timeout=20) as response:
        return response.url.removeprefix(ORIGIN), response.read().decode("utf-8")


class Y8NavigationTest(unittest.TestCase):
    def test_old_demo_bookmarks_open_y8_without_old_catalog(self):
        for locale in ("vi", "en"):
            for suffix in ("", "/freetogame-560"):
                with self.subTest(locale=locale, suffix=suffix):
                    url, html = fetch(f"/{locale}/demo{suffix}")
                    self.assertEqual(f"/{locale}/demo/html5", url)
                    self.assertNotIn("Palia", html)
                    self.assertNotIn("FreeToGame", html)
                    self.assertIn("World Flags Quiz", html)

    def test_old_search_keeps_only_supported_query(self):
        url, html = fetch("/vi/demo?q=WORD&genre=puzzle&type=windows&sort=oldest")
        self.assertEqual("/vi/demo/html5?q=WORD&category=puzzle", url)
        self.assertIn("Word Connect", html)

    def test_home_entry_and_game_toolbar_stay_in_y8_catalog(self):
        for locale in ("vi", "en"):
            with self.subTest(locale=locale):
                base = f"/{locale}/demo/html5"
                _, home = fetch(f"/{locale}")
                self.assertEqual([base], Markup(home).entries)
                for path in (base, base + "/world_flags_quiz_webgl"):
                    _, html = fetch(path)
                    markup = Markup(html)
                    self.assertTrue(markup.forms)
                    self.assertTrue(all(action == base for action in markup.forms))
                    self.assertIn(base + "?category=puzzle", markup.links)
                    self.assertIn(base + "?category=sports", markup.links)
                    self.assertFalse(any(href == f"/{locale}/demo" or href.startswith(f"/{locale}/demo?") for href in markup.links))


if __name__ == "__main__":
    unittest.main()
