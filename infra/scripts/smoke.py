"""Local Docker smoke tests. Only --write-fixtures creates an account/email/object.

Python 3.10+, standard library only. Run from any directory after Compose is healthy.
Never prints credentials, session cookies, verification links or email bodies.
"""

import argparse
import datetime as dt
import hashlib
import hmac
import http.cookiejar
import json
import os
from pathlib import Path
import re
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]


def configuration():
    values = {}
    for line in (ROOT / ".env").read_text(encoding="utf-8-sig").splitlines():
        if line.strip() and not line.lstrip().startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            values[key.strip()] = value.strip().strip("\"'")
    return values | os.environ


def check(condition, label):
    if not condition:
        raise RuntimeError(label)
    print("PASS " + label, flush=True)


def request(opener, url, method="GET", data=None, headers=None):
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        response = opener.open(req, timeout=15)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        return response.status, response.headers, response.read()


def s3_request(settings, method, path, data=b"", extra_headers=None):
    # AWS Signature V4 for bounded fixture requests; production code must use an SDK.
    endpoint = "http://localhost:" + settings.get("S3_PORT", "9000")
    host = urllib.parse.urlsplit(endpoint).netloc
    now = dt.datetime.now(dt.timezone.utc)
    stamp, day = now.strftime("%Y%m%dT%H%M%SZ"), now.strftime("%Y%m%d")
    digest = hashlib.sha256(data).hexdigest()
    headers = {"host": host, "x-amz-date": stamp, "x-amz-content-sha256": digest}
    headers.update(extra_headers or {})
    names = ";".join(sorted(headers))
    canonical_headers = "".join(key + ":" + headers[key] + "\n" for key in sorted(headers))
    canonical = "\n".join([method, path, "", canonical_headers, names, digest])
    scope = day + "/us-east-1/s3/aws4_request"
    to_sign = "\n".join(["AWS4-HMAC-SHA256", stamp, scope, hashlib.sha256(canonical.encode()).hexdigest()])
    key = ("AWS4" + settings["S3_SECRET_KEY"]).encode()
    for part in (day, "us-east-1", "s3", "aws4_request"):
        key = hmac.new(key, part.encode(), hashlib.sha256).digest()
    signature = hmac.new(key, to_sign.encode(), hashlib.sha256).hexdigest()
    headers["Authorization"] = ("AWS4-HMAC-SHA256 Credential=" + settings["S3_ACCESS_KEY"] + "/" + scope
                                + ", SignedHeaders=" + names + ", Signature=" + signature)
    return request(urllib.request.build_opener(urllib.request.ProxyHandler({})), endpoint + path, method,
                   data if method in ("PUT", "POST") else None, headers)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write-fixtures", action="store_true", help="Create one synthetic account/email; delete the test S3 object afterwards")
    parser.add_argument("--scanner", action="store_true", help="Check clean and EICAR streams in the optional scanner")
    args = parser.parse_args()
    settings = configuration()
    port = settings.get("GAVIX_HTTP_PORT", settings.get("HTTP_PORT", "8088"))
    origin = settings.get("GAVIX_PUBLIC_ORIGIN", settings.get("APP_ORIGIN", "http://127.0.0.1:" + port))
    if urllib.parse.urlsplit(origin).hostname not in ("localhost", "127.0.0.1"):
        raise RuntimeError("Smoke tests only accept a loopback APP_ORIGIN")
    mail = "http://localhost:" + settings.get("MAILPIT_PORT", "8025")
    cookies = http.cookiejar.CookieJar()
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), urllib.request.HTTPCookieProcessor(cookies))

    def api(path, method="GET", payload=None, csrf=None, request_origin=origin):
        headers = {"Origin": request_origin}
        if payload is not None:
            headers["Content-Type"] = "application/json"
        if csrf:
            headers[csrf["headerName"]] = csrf["token"]
        return request(opener, origin + path, method,
                       json.dumps(payload).encode() if payload is not None else None, headers)

    def csrf_token():
        status, _, body = api("/api/v1/auth/csrf")
        if status != 200:
            raise RuntimeError("Cannot obtain CSRF token")
        return json.loads(body)

    status, _, body = api("/healthz")
    health = json.loads(body)
    check(status == 200 and health.get("status") == "UP" and "components" not in health, "proxy -> backend -> DB/SMTP health")
    check(api("/vi")[0] == 200, "frontend served through proxy")
    check(api("/actuator/health")[0] == 404, "actuator blocked at proxy")
    check(api("/api/v1/me")[0] == 401, "anonymous /me rejected")
    check(api("/api/v1/auth/providers")[0] == 200, "OAuth provider configuration readable")
    csrf = csrf_token()
    check(api("/api/v1/auth/session", "DELETE")[0] == 403, "missing CSRF rejected")
    check(api("/api/v1/auth/session", "DELETE", None, csrf, "http://untrusted.invalid")[0] == 403, "foreign Origin rejected")
    check(api("/api/v1/auth/registrations", "POST", {"padding": "x" * (1024 * 1024)}, csrf)[0] == 413, "proxy enforces 1 MiB limit")
    check(request(opener, mail + "/readyz")[0] == 200, "Mailpit ready")
    status, _, body = s3_request(settings, "GET", "/")
    check(status == 200, "S3 accepts signed credentials")
    bucket_names = {element.text for element in ET.fromstring(body).iter() if element.tag.endswith("}Name") or element.tag == "Name"}
    expected = {"gavix-" + name for name in ("quarantine", "artifacts", "media", "distribution-control", "backup")}
    check(expected <= bucket_names, "five private S3 buckets initialized")
    s3_url = "http://localhost:" + settings.get("S3_PORT", "9000")
    check(request(opener, s3_url + "/gavix-quarantine")[0] == 403, "anonymous bucket access rejected")

    if args.write_fixtures:
        if any(settings.get(flag, "false").lower() != "true" for flag in ("GAVIX_PASSWORD_AUTH_ENABLED", "MAIL_JOBS_ENABLED")):
            raise RuntimeError("Fixture writes require GAVIX_PASSWORD_AUTH_ENABLED=true and MAIL_JOBS_ENABLED=true in the local API configuration")
        suffix = uuid.uuid4().hex[:16]
        email = "docker_" + suffix + "@example.test"
        password = "Docker smoke " + uuid.uuid4().hex + "!"
        status, _, _ = api("/api/v1/auth/registrations", "POST", {
            "email": email, "handle": "docker_" + suffix, "password": password, "locale": "vi"
        }, csrf)
        check(status == 202, "registration queues email")
        token = None
        for _ in range(30):
            status, _, body = request(opener, mail + "/api/v1/search?" + urllib.parse.urlencode({"query": "to:" + email}))
            if status != 200:
                raise RuntimeError("Mailpit search failed")
            messages = json.loads(body).get("messages", [])
            if messages:
                status, _, body = request(opener, mail + "/api/v1/message/" + messages[0]["ID"])
                if status != 200:
                    raise RuntimeError("Mailpit message fetch failed")
                match = re.search(r"#token=([A-Za-z0-9_-]+)", json.loads(body)["Text"])
                if match:
                    token = match.group(1)
                    break
            time.sleep(1)
        check(token is not None, "real SMTP verification email delivered")
        check(api("/api/v1/auth/email-verifications", "POST", {"token": token}, csrf)[0] == 204, "email verification succeeds")
        check(api("/api/v1/auth/sessions", "POST", {"email": email, "password": password}, csrf)[0] == 200, "login succeeds through proxy")
        status, headers, body = api("/api/v1/me")
        check(status == 200 and json.loads(body)["email"] == email and "no-store" in headers.get("Cache-Control", ""), "session authenticates private /me")
        check(api("/api/v1/auth/session", "DELETE", csrf=csrf_token())[0] == 204, "logout succeeds")
        check(api("/api/v1/me")[0] == 401, "logout invalidates session")

        path = "/gavix-quarantine/docker-smoke/" + suffix + ".txt"
        payload = b"GAVIX Docker S3 fixture\n"
        try:
            check(s3_request(settings, "PUT", path, payload, {"if-none-match": "*"})[0] == 200, "S3 fixture write")
            check(s3_request(settings, "GET", path)[2] == payload, "S3 fixture round trip")
            check(request(opener, s3_url + path)[0] == 403, "stored object remains private")
            check(s3_request(settings, "PUT", path, b"overwrite", {"if-none-match": "*"})[0] == 412, "S3 conditional overwrite rejected (fixture only)")
        finally:
            check(s3_request(settings, "DELETE", path)[0] == 204, "own S3 smoke object removed")
        print("Synthetic docker_* account and email retained in local development data.")

    if args.scanner:
        command = ["docker", "compose", "exec", "-T", "scanner", "clamdscan",
                   "--config-file=/etc/clamav/gavix.conf", "--stream", "-"]
        clean = subprocess.run(command, input=b"GAVIX harmless scanner fixture\n", capture_output=True, cwd=ROOT, timeout=120)
        check(clean.returncode == 0 and b"OK" in clean.stdout, "scanner accepts clean stream")
        eicar = b"X5O!P%@AP[4\\PZX54(P^)7CC)7}$" + b"EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*"
        infected = subprocess.run(command, input=eicar, capture_output=True, cwd=ROOT, timeout=120)
        check(infected.returncode == 1 and b"FOUND" in infected.stdout, "scanner detects EICAR stream")


if __name__ == "__main__":
    main()
