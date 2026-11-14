"""Isolated Nginx acceptance: real files/CSP/browser, fixture authorization only.

Run from repository root with Docker and Python Playwright/Chrome installed.
No application account, Drive object or existing Docker volume is accessed.
"""
import json
import secrets
import socket
import subprocess
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "test-results" / "studio-gateway-acceptance"
OUT.mkdir(parents=True, exist_ok=True)
RELEASE = str(uuid.uuid4())
TOKEN = secrets.token_urlsafe(32)
CONTAINER = "gavix-gateway-check-" + uuid.uuid4().hex[:10]
observed = []
revoked = False


class AccessFixture(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        if self.path == "/gateway-fixture":
            self.send_response(200)
            self.send_header("Content-Type", "text/html")
            self.end_headers()
            self.wfile.write(('<meta name="viewport" content="width=device-width, initial-scale=1"><title>Isolated preview acceptance</title><iframe title="Game" '
                              'sandbox="allow-scripts" referrerpolicy="no-referrer" src="' + url + '"></iframe>').encode())
            return
        observed.append({"path": self.path, "cookie": self.headers.get("Cookie"),
                         "authorization": self.headers.get("Authorization")})
        allowed = (not revoked and self.path == "/api/v1/play-preview-access/" + RELEASE
                   and self.headers.get("X-Gavix-Preview-Token") == TOKEN)
        self.send_response(200 if allowed else 403)
        self.end_headers()


def command(*args):
    return subprocess.check_output(args, cwd=ROOT, text=True, stderr=subprocess.STDOUT).strip()


def read(url, headers=None):
    try:
        with urlopen(Request(url, headers=headers or {}), timeout=5) as response:
            return response.status, response.headers, response.read()
    except HTTPError as error:
        return error.code, error.headers, error.read()


server = ThreadingHTTPServer(("0.0.0.0", 0), AccessFixture)
threading.Thread(target=server.serve_forever, daemon=True).start()
assets = OUT / "assets" / RELEASE / "play"
assets.mkdir(parents=True, exist_ok=True)
(assets / "my game.html").write_text(
    '<!doctype html><title>Gateway acceptance</title><button id="play">Play</button>'
    '<p id="status">Ready</p><link rel="stylesheet" href="https://studio-cdn.example/game.css">'
    '<script src="https://studio-cdn.example/game.js"></script><script src="game.js"></script>', encoding="utf-8")
(assets / "game.js").write_text(
    """document.querySelector('#play').onclick=()=>{document.querySelector('#status').textContent='Playing';};
    const blocked=fn=>{try{fn();return false;}catch(e){return e.name==='SecurityError';}};
    window.isolation={parent:blocked(()=>parent.document.body),storage:blocked(()=>localStorage.length)};
    fetch('https://studio-cdn.example/api').then(r=>r.json()).then(data=>{window.apiReady=data.ready;});
    const worker=new Worker(URL.createObjectURL(new Blob(['postMessage(42)'],{type:'text/javascript'})));
    worker.onmessage=e=>{window.workerReady=e.data===42;worker.terminate();};""",
    encoding="utf-8")
try:
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        port = listener.getsockname()[1]
    origin = "http://127.0.0.1:" + str(port)
    template = (ROOT / "infra/game-gateway/nginx.conf.template").read_text(encoding="utf-8")
    config = template.replace("api:8080 resolve", f"host.docker.internal:{server.server_port} resolve")
    config = config.replace("${GAVIX_GAME_ORIGIN}", origin)
    config = config.replace("${GAVIX_PUBLIC_ORIGIN}", f"http://127.0.0.1:{server.server_port}")
    path = OUT / "nginx.conf"
    path.write_text(config, encoding="utf-8")
    command("docker", "network", "create", CONTAINER)
    command("docker", "run", "-d", "--network", CONTAINER, "--name", CONTAINER, "-p", f"127.0.0.1:{port}:8090", "--read-only",
            "--tmpfs", "/tmp", "--mount", f"type=bind,src={OUT / 'assets'},dst=/srv/games,readonly",
            "--mount", f"type=bind,src={path},dst=/etc/nginx/nginx.conf,readonly",
            "nginx:stable-alpine", "nginx", "-g", "daemon off;")
    for attempt in range(30):
        try:
            if read(origin + "/healthz")[0] == 200:
                break
        except (URLError, OSError):
            pass
        time.sleep(0.1)
    url = origin + "/preview/" + TOKEN + "/" + RELEASE + "/play/my%20game.html"
    status, headers, body = read(url, {"Cookie": "not-a-real-session=blocked", "Authorization": "Bearer fixture"})
    assert status == 200 and b"Gateway acceptance" in body, (status, body)
    assert "sandbox allow-scripts;" in headers["Content-Security-Policy"]
    assert "allow-same-origin" not in headers["Content-Security-Policy"]
    assert headers["Cache-Control"] == "no-store" and headers["Referrer-Policy"] == "no-referrer"
    assert read(url.replace(TOKEN, "a" * 43))[0] == 403
    assert read(origin + "/" + RELEASE + "/play/my%20game.html")[0] == 403
    assert read(origin + "/preview/invalid/" + RELEASE + "/play/my%20game.html")[0] == 404
    assert read(url.rsplit("/", 1)[0] + "/missing.html")[0] == 404
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)
        context = browser.new_context(viewport={"width": 1280, "height": 800})
        # Deterministic HTTPS fixtures test browser CSP enforcement, without a public CDN dependency.
        context.route("https://studio-cdn.example/game.css", lambda route: route.fulfill(
            content_type="text/css", body="#status{display:flex}"))
        context.route("https://studio-cdn.example/game.js", lambda route: route.fulfill(
            content_type="text/javascript", body="window.compilerReady=new Function('return 6*7')()===42;"))
        context.route("https://studio-cdn.example/api", lambda route: route.fulfill(
            json={"ready": True}, headers={"Access-Control-Allow-Origin": "*"}))
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(f"http://127.0.0.1:{server.server_port}/gateway-fixture")
        frame = page.frame_locator("iframe")
        frame.get_by_role("button", name="Play", exact=True).click()
        expect(frame.locator("#status")).to_have_text("Playing")
        expect(frame.locator("#status")).to_have_css("display", "flex")
        game_frame = next(item for item in page.frames if "/preview/" in item.url)
        game_frame.wait_for_function("window.compilerReady && window.apiReady && window.workerReady")
        assert game_frame.evaluate("isolation") == {"parent": True, "storage": True}
        assert not errors, errors
        page.screenshot(path=str(OUT / "playtest.png"))
        context.close()
        browser.close()
    revoked = True
    assert read(url)[0] == 403
    assert observed and all(not row["cookie"] and not row["authorization"] for row in observed)
    logs = command("docker", "logs", CONTAINER)
    assert TOKEN not in logs
    result = {"passed": True, "realNginx": True, "realBrowser": True, "fixtureAuthorization": True,
              "checks": ["nested HTML with spaces", "local JavaScript executes", "HTTPS scripts and CSS",
                         "runtime compiler", "HTTPS API with CORS", "blob worker", "parent DOM and storage isolated", "opaque sandbox CSP",
                         "wrong token denied", "public unpublished denied", "missing asset denied",
                         "revocation denied", "credentials stripped", "capability absent from logs"],
              "applicationWrites": 0, "screenshot": str(OUT / "playtest.png")}
    (OUT / "results.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(json.dumps(result))
except Exception:
    try:
        logs = command("docker", "logs", CONTAINER).replace(TOKEN, "REDACTED")
        (OUT / "failure.log").write_text(logs + "\n" + json.dumps(observed), encoding="utf-8")
    except Exception:
        pass
    raise
finally:
    server.shutdown()
    subprocess.run(["docker", "rm", "-f", CONTAINER], cwd=ROOT, capture_output=True)
    subprocess.run(["docker", "network", "rm", CONTAINER], cwd=ROOT, capture_output=True)
