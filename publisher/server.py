#!/usr/bin/env python3
"""Small authenticated publishing API for standalone playable HTML files."""

from __future__ import annotations

import json
import os
import re
import secrets
import shutil
import tempfile
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


HOST = os.environ.get("PUBLISH_HOST", "127.0.0.1")
PORT = int(os.environ.get("PUBLISH_PORT", "8787"))
PUBLISH_KEY = os.environ.get("PUBLISH_KEY", "")
OUTPUT_ROOT = Path(os.environ.get("PUBLISH_ROOT", "/var/www/playeble/scenarios"))
PUBLIC_PATH = os.environ.get("PUBLISH_PUBLIC_PATH", "/scenarios").rstrip("/")
MAX_BODY_BYTES = int(os.environ.get("PUBLISH_MAX_BYTES", str(100 * 1024 * 1024)))


def slugify(value: object) -> str:
    value = str(value or "scenario").strip().lower()
    value = re.sub(r"[^a-z0-9]+", "-", value).strip("-")
    return (value[:48] or "scenario")


class PublisherHandler(BaseHTTPRequestHandler):
    server_version = "PlayablePublisher/1.0"

    def do_GET(self) -> None:
        if self.path.rstrip("/") != "/health":
            self.send_error(404)
            return
        self.send_json(200, {"ok": True})

    def do_POST(self) -> None:
        if self.path.rstrip("/") != "/publish":
            self.send_error(404)
            return

        if not PUBLISH_KEY or not secrets.compare_digest(self.headers.get("X-Publish-Key", ""), PUBLISH_KEY):
            self.send_json(401, {"error": "Неверный ключ публикации."})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0

        if length <= 0 or length > MAX_BODY_BYTES:
            self.send_json(413, {"error": "Собранный сценарий слишком большой."})
            return

        try:
            payload = json.loads(self.rfile.read(length))
            html = payload.get("html", "")
            name = slugify(payload.get("name"))
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.send_json(400, {"error": "Некорректные данные публикации."})
            return

        if not isinstance(html, str) or len(html) < 1000 or "<html" not in html.lower():
            self.send_json(400, {"error": "В запросе отсутствует собранный HTML."})
            return

        stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
        deployment_id = f"{name}-{stamp}-{secrets.token_hex(3)}"
        destination = OUTPUT_ROOT / deployment_id
        OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
        temporary = Path(tempfile.mkdtemp(prefix=".publishing-", dir=OUTPUT_ROOT))

        try:
            (temporary / "index.html").write_text(html, encoding="utf-8")
            os.chmod(temporary / "index.html", 0o644)
            os.chmod(temporary, 0o755)
            temporary.rename(destination)
        except Exception:
            shutil.rmtree(temporary, ignore_errors=True)
            raise

        scheme = self.headers.get("X-Forwarded-Proto", "http").split(",", 1)[0].strip()
        host = self.headers.get("X-Forwarded-Host", self.headers.get("Host", "")).split(",", 1)[0].strip()
        public_url = f"{scheme}://{host}{PUBLIC_PATH}/{deployment_id}/"
        self.send_json(201, {"ok": True, "id": deployment_id, "url": public_url})

    def send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt: str, *args: object) -> None:
        print(f"{self.address_string()} - {fmt % args}", flush=True)


if __name__ == "__main__":
    if not PUBLISH_KEY:
        raise SystemExit("PUBLISH_KEY is required")
    OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
    ThreadingHTTPServer((HOST, PORT), PublisherHandler).serve_forever()
