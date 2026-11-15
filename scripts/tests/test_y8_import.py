import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("y8_import", Path(__file__).resolve().parents[1] / "import-y8-demo.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


def document():
    return "".join(f'''<li class="item item--house-games" data-technologies='["html5"]'>
      <a href="https://www.y8.com/games/{slug}" aria-label="Test &amp; Puzzle"></a>
      <img data-src="https://cdn2.y8.com/cloudimage/123/file/w180-test.webp">
      <textarea><iframe src="https://y8.com/embed/{slug}" style="width: 800px; height: 600px;"></iframe></textarea>
      </li>''' for slug in module.SELECTED)


class PublisherImportTest(unittest.TestCase):
    def test_extracts_plain_metadata_and_official_embeds(self):
        games = module.extract(document())
        self.assertEqual(len(module.SELECTED), len(games))
        self.assertEqual("Test & Puzzle", games[0]["title"])
        self.assertEqual(800, games[0]["width"])

    def test_fails_closed_on_missing_duplicate_or_unapproved_embed(self):
        for html in ["<html>Challenge</html>", document() + document(),
                     document().replace("https://y8.com/embed/", "https://evil.test/"),
                     document().replace("https://cdn2.y8.com/", "http://127.0.0.1/"),
                     document().replace('<img data-src', '<img data-srcset="https://evil.test/image.webp 760w" data-src'),
                     document().replace("800px", "99999px")]:
            with self.subTest(html=html[:50]), self.assertRaises(ValueError):
                module.extract(html)


if __name__ == "__main__":
    unittest.main()
