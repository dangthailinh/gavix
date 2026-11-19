"""Stage verified publisher assets for the Windows launcher's normal install queue."""
import argparse
import hashlib
import json
import os
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import HTTPRedirectHandler, Request, build_opener


class DirectDownload(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None  # Keep the release's reviewed destination.


def verified(path, asset):
    if not path.is_file() or path.stat().st_size != asset["bytes"]:
        return False
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest() == asset["sha256"]


def stage(folder, asset):
    digest = asset["sha256"]
    if len(digest) != 64 or any(ch not in "0123456789abcdef" for ch in digest):
        raise ValueError("Invalid digest in source list")
    dest = folder / digest
    if verified(dest, asset):
        return
    request = Request(asset["url"], headers={"Accept-Encoding": "identity", "User-Agent": "GAVIX-Prefetch/0.7"})
    temp = None
    try:
        with build_opener(DirectDownload).open(request, timeout=45) as response:
            with tempfile.NamedTemporaryFile(dir=folder, delete=False) as output:
                temp = Path(output.name)
                remaining = asset["bytes"]
                while remaining > 0:
                    part = response.read(min(65536, remaining))
                    if not part:
                        break
                    output.write(part)
                    remaining -= len(part)
                if remaining or response.read(1):
                    raise ValueError("Publisher file size changed")
        if not verified(temp, asset):
            raise ValueError("Publisher checksum changed")
        temp.replace(dest)
    finally:
        if temp is not None:
            temp.unlink(missing_ok=True)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("slugs", nargs="*", help="Default: every curated downloadable game")
    cli.add_argument("--directory", type=Path, help="Default: launcher's local prefetch folder")
    args = cli.parse_args()
    repo = Path(__file__).resolve().parents[1]
    catalog = json.loads((repo / "apps/web/src/data/offline-ai.json").read_text(encoding="utf8"))
    sources = json.loads((repo / "apps/desktop/src-tauri/resources/offline-sources.json").read_text(encoding="utf8"))
    chosen = set(args.slugs) or {g["slug"] for g in catalog}
    if unknown := chosen - {g["slug"] for g in catalog}:
        cli.error("Unknown game: " + ", ".join(sorted(unknown)))
    if args.directory is None and "LOCALAPPDATA" not in os.environ:
        cli.error("Select --directory outside Windows")
    folder = args.directory or Path(os.environ["LOCALAPPDATA"]) / "vn.khanhlab.gavix.launcher/packages/prefetch"
    folder.mkdir(parents=True, exist_ok=True)
    assets = {f["sha256"]: f for g in catalog if g["slug"] in chosen for f in sources[g["releaseId"]]["files"]}
    failures = 0
    with ThreadPoolExecutor(max_workers=3) as pool:
        jobs = [(f, pool.submit(stage, folder, f)) for f in assets.values()]
        for f, result in jobs:
            try:
                result.result()
            except (ValueError, OSError) as err:
                failures += 1
                print(f"{f['url']} — {err}")
    print(f"{len(chosen)} games, {len(assets) - failures}/{len(assets)} assets verified in {folder}")
    return int(failures > 0)


if __name__ == "__main__":
    raise SystemExit(main())
