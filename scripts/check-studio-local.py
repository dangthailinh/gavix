"""Read-only local readiness checks. No credentials, session reuse or account writes."""
import json
from urllib.error import HTTPError, URLError
from urllib.request import urlopen

PLATFORM = "http://127.0.0.1:3000"
GAME = "http://localhost:8091"


def read(url):
    try:
        with urlopen(url, timeout=10) as response:
            body = response.read()
            return response.status, response.headers, body
    except HTTPError as error:
        return error.code, error.headers, error.read()
    except (URLError, TimeoutError, OSError):
        return 0, {}, b""


def main():
    checks = []

    def check(name, ok, detail):
        checks.append({"check": name, "ready": bool(ok), "detail": detail})

    status, headers, _ = read(PLATFORM + "/vi/studio")
    check("studio", status == 200, f"HTTP {status}")
    policy = headers.get("Content-Security-Policy", "")
    frame_policy = next((item.strip() for item in policy.split(";") if item.strip().startswith("frame-src ")), "")
    check("frontend_game_origin", GAME in frame_policy.split(), "frame-src must include the isolated game origin")

    status, _, raw = read(PLATFORM + "/api/v1/auth/providers")
    providers = json.loads(raw) if status == 200 else []
    check("login_config", any(provider.get("enabled") for provider in providers), "Provider enabled does not prove live login; sign in manually")

    status, _, raw = read(PLATFORM + "/api/v1/storage/config")
    storage = json.loads(raw) if status == 200 else {}
    for flag in ("enabled", "scanEnabled", "html5Enabled"):
        check("storage." + flag, storage.get(flag) is True, "Feature flag only; verify real upload/scanning separately")

    status, _, _ = read(GAME + "/healthz")
    check("gateway_health", status == 200, f"HTTP {status}")
    status, headers, _ = read(GAME + "/00000000-0000-0000-0000-000000000000/index.html")
    policy = headers.get("Content-Security-Policy", "")
    check("unpublished_asset_denied", status in (401, 403, 404), f"Unknown release HTTP {status}")
    check("game_sandbox", "sandbox allow-scripts;" in policy and "allow-same-origin" not in policy,
          "Gateway must retain the opaque sandbox")

    print(json.dumps({"checks": checks, "configured": all(item["ready"] for item in checks),
                      "liveAcceptanceComplete": False,
                      "manualAcceptance": ["OAuth login", "approved CREATOR and separate MODERATOR accounts",
                                           "real Drive upload/resume", "ClamAV scan and failure handling",
                                           "review/play/withdraw", "backup/restore"]}, indent=2))
    return 0 if all(item["ready"] for item in checks) else 1


if __name__ == "__main__":
    raise SystemExit(main())
