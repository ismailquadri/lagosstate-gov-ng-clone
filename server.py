#!/usr/bin/env python3
"""
Self-contained offline server for the cloned Lagos State Government website
(https://www.lagosstate.gov.ng/).

Serves:
  - All static SPA assets, fonts, vendor scripts, wharf assets, and 3,000+ local media files
  - All /api/v2/* endpoints from local site/api_data/*.json
  - SPA history fallback to index.html for all client-side routes
"""
import argparse
import json
import mimetypes
import os
import urllib.parse
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SITE_DIR = ROOT / "site"
API_DIR = SITE_DIR / "api_data"

# Ensure modern MIME types are registered
mimetypes.add_type("application/javascript", ".mjs")
mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("font/woff", ".woff")
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("image/avif", ".avif")
mimetypes.add_type("image/svg+xml", ".svg")


class OfflineDataStore:
    def __init__(self):
        def load(name, default):
            p = API_DIR / name
            if p.exists():
                return json.loads(p.read_text(encoding="utf-8"))
            return default

        self.mdas_all = load("mdas_all.json", {"data": [], "count": 0})
        self.executives_all = load("executives_all.json", {"status": "ok", "message": "ok", "data": []})
        self.category_all = load("category_all.json", {"status": "ok", "message": "ok", "data": []})
        self.services_all = load("services_all.json", {"status": "ok", "message": "ok", "data": [], "count": 0})
        self.forms_all = load("forms_all.json", {"status": "ok", "message": "ok", "data": []})
        self.ai_suggestions = load("ai_suggestions.json", {"status": "ok", "suggestions": []})
        self.news_all = load("news_all.json", {"status": "ok", "length": 0, "data": []})
        self.events_all = load("events_all.json", {"status": "ok", "length": 0, "data": []})
        self.gallery_all = load("gallery_all.json", {"status": "ok", "message": "ok", "data": []})
        self.mda_directories = load("mda_directories.json", {})
        self.mda_events = load("mda_events.json", {})
        self.mda_gallery = load("mda_gallery.json", {})
        self.mda_forms = load("mda_forms.json", {})

        # Build fast lookup indexes
        self.news_by_id = {n.get("_id"): n for n in self.news_all.get("data", []) if n.get("_id")}
        self.exec_by_id = {e.get("_id"): e for e in self.executives_all.get("data", []) if e.get("_id")}
        self.dir_by_lower = {k.lower(): v for k, v in self.mda_directories.items()}
        self.ev_by_lower = {k.lower(): v for k, v in self.mda_events.items()}
        self.gal_by_lower = {k.lower(): v for k, v in self.mda_gallery.items()}
        self.frm_by_lower = {k.lower(): v for k, v in self.mda_forms.items()}

        self.events_by_id = {}
        for ev in self.events_all.get("data", []):
            if ev.get("_id"):
                self.events_by_id[ev["_id"]] = ev
        for v in self.mda_events.values():
            for ev in (v.get("data", []) if isinstance(v, dict) else []):
                if ev.get("_id"):
                    self.events_by_id[ev["_id"]] = ev

        self.gallery_by_id = {}
        for v in self.mda_gallery.values():
            for g in (v.get("data", []) if isinstance(v, dict) else []):
                if g.get("_id"):
                    self.gallery_by_id[g["_id"]] = g

        self.cat_by_norm = {}
        for c in self.category_all.get("data", []):
            for key in (c.get("name"), c.get("formattedName")):
                if key:
                    self.cat_by_norm[key.strip().lower()] = c

    def handle_api(self, method: str, path: str):
        """Return (status_code, payload_dict_or_list) for /api/v2/..."""
        sub = path[len("/api/v2"):].rstrip("/")
        if method == "POST":
            if sub == "/logger/add":
                return 200, {"status": "ok"}
            if sub == "/subscribers/subscribe":
                return 200, {"status": "ok", "message": "Subscribed (offline clone)"}
            return 200, {"status": "ok", "message": "Offline mode: write operation simulated"}

        # Core GET endpoints
        if sub == "/mdas/all":
            return 200, self.mdas_all
        if sub == "/executives/get/all":
            return 200, self.executives_all
        if sub == "/category/all":
            return 200, self.category_all
        if sub == "/services/all":
            return 200, self.services_all
        if sub == "/forms/all":
            return 200, self.forms_all
        if sub == "/ai/suggestions":
            return 200, self.ai_suggestions

        # Executives view / get
        if sub.startswith("/executives/view/"):
            eid = urllib.parse.unquote(sub[len("/executives/view/"):])
            item = self.exec_by_id.get(eid)
            return 200, {"status": "ok", "message": "ok", "data": item}
        if sub.startswith("/executives/get/"):
            q = urllib.parse.unquote(sub[len("/executives/get/"):]).strip().lower()
            matches = [
                e for e in self.executives_all.get("data", [])
                if q in (e.get("fullname") or "").lower()
                or q in (e.get("position") or "").lower()
            ]
            return 200, {"status": "ok", "message": "ok", "data": matches}

        # Category by name
        if sub.startswith("/category/name/"):
            q = urllib.parse.unquote(sub[len("/category/name/"):]).strip().lower()
            c = self.cat_by_norm.get(q)
            return 200, {"status": "ok", "message": "ok", "data": [c] if c else []}

        # Services by category
        if sub.startswith("/services/get/category/"):
            q = urllib.parse.unquote(sub[len("/services/get/category/"):]).strip().lower()
            cat_obj = self.cat_by_norm.get(q)
            targets = {q}
            if cat_obj:
                if cat_obj.get("name"):
                    targets.add(cat_obj["name"].strip().lower())
                if cat_obj.get("formattedName"):
                    targets.add(cat_obj["formattedName"].strip().lower())
            matches = [
                s for s in self.services_all.get("data", [])
                if any(str(c).strip().lower() in targets for c in (s.get("categories") or []))
            ]
            return 200, {"status": "ok", "message": "ok", "data": matches, "count": len(matches)}

        # MDA Directory
        if sub.startswith("/directory/"):
            slug = urllib.parse.unquote(sub[len("/directory/"):]).strip().lower()
            return 200, self.dir_by_lower.get(slug, [])

        # News
        if sub.startswith("/news/view/"):
            nid = urllib.parse.unquote(sub[len("/news/view/"):])
            return 200, {"status": "ok", "message": "ok", "data": self.news_by_id.get(nid)}
        if sub.startswith("/news/get/all/"):
            rest = sub[len("/news/get/all/"):].split("/")
            articles = self.news_all.get("data", [])
            if len(rest) >= 2:
                topic = urllib.parse.unquote(rest[0]).strip().lower()
                try:
                    page = max(0, int(rest[1]))
                except ValueError:
                    page = 0
                if topic and topic != "all":
                    filtered = [
                        a for a in articles
                        if topic in [str(c).strip().lower() for c in (a.get("categories") or [])]
                        or topic == str(a.get("mda") or "").strip().lower()
                        or topic in str(a.get("targetMDA") or "").strip().lower()
                    ]
                else:
                    filtered = articles
                per_page = 20
                chunk = filtered[page * per_page:(page + 1) * per_page]
                return 200, {"status": "ok", "message": "ok", "data": chunk, "length": len(filtered)}
            else:
                mda = urllib.parse.unquote(rest[0]).strip().lower()
                filtered = [
                    a for a in articles
                    if mda == "all"
                    or mda == str(a.get("mda") or "").strip().lower()
                    or mda in str(a.get("targetMDA") or "").strip().lower()
                ]
                return 200, {"status": "ok", "message": "ok", "data": filtered[:50], "length": len(filtered)}

        # Events
        if sub.startswith("/events/view/"):
            eid = urllib.parse.unquote(sub[len("/events/view/"):])
            return 200, {"status": "ok", "message": "ok", "data": self.events_by_id.get(eid)}
        if sub.startswith("/events/get/all/"):
            rest = sub[len("/events/get/all/"):].split("/")
            if len(rest) >= 2:
                topic = urllib.parse.unquote(rest[0]).strip().lower()
                try:
                    page = max(0, int(rest[1]))
                except ValueError:
                    page = 0
                events = self.events_all.get("data", [])
                if topic and topic != "all":
                    events = [e for e in events if topic in str(e.get("category") or "").lower() or topic == str(e.get("mda") or "").lower()]
                per_page = 20
                return 200, {"status": "ok", "message": "ok", "data": events[page * per_page:(page + 1) * per_page], "length": len(events)}
            else:
                mda = urllib.parse.unquote(rest[0]).strip().lower()
                if mda in self.ev_by_lower:
                    return 200, self.ev_by_lower[mda]
                return 200, self.events_all

        # Gallery
        if sub.startswith("/gallery/view/"):
            gid = urllib.parse.unquote(sub[len("/gallery/view/"):])
            return 200, {"status": "ok", "message": "ok", "data": self.gallery_by_id.get(gid)}
        if sub.startswith("/gallery/get/all/"):
            mda = urllib.parse.unquote(sub[len("/gallery/get/all/"):]).strip().lower()
            if mda in self.gal_by_lower:
                return 200, self.gal_by_lower[mda]
            return 200, self.gallery_all

        # Forms by MDA
        if sub.startswith("/forms/mda/"):
            mda = urllib.parse.unquote(sub[len("/forms/mda/"):]).strip().lower()
            if mda in self.frm_by_lower:
                return 200, self.frm_by_lower[mda]
            return 200, {"status": "ok", "message": "ok", "data": []}

        return 200, {"status": "ok", "data": []}


STORE = None


class CloneHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        # Quiet unless verbose
        pass

    def _send_json(self, status: int, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def _send_file(self, fpath: Path):
        data = fpath.read_bytes()
        ctype, _ = mimetypes.guess_type(str(fpath))
        if not ctype:
            ctype = "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript", "application/json", "image/svg+xml"):
            ctype += "; charset=utf-8"
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        if fpath.suffix.lower() in {".html", ".js", ".css", ".svg"}:
            self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        else:
            self.send_header("Cache-Control", "public, max-age=3600")
        self.end_headers()
        self.wfile.write(data)

    def do_OPTIONS(self):
        self.send_response(HTTPStatus.NO_CONTENT)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length > 0:
            self.rfile.read(length)
        parsed = urllib.parse.urlsplit(self.path)
        if parsed.path.startswith("/api/v2"):
            status, payload = STORE.handle_api("POST", parsed.path)
            return self._send_json(status, payload)
        self._send_json(404, {"error": "Not found"})

    def do_GET(self):
        parsed = urllib.parse.urlsplit(self.path)
        req_path = urllib.parse.unquote(parsed.path)

        # 1. Local API routes
        if req_path.startswith("/api/v2"):
            status, payload = STORE.handle_api("GET", req_path)
            return self._send_json(status, payload)

        # 2. Static file resolution (safe path check)
        rel = req_path.lstrip("/")
        if rel:
            candidate = (SITE_DIR / rel).resolve()
            if str(candidate).startswith(str(SITE_DIR.resolve())) and candidate.is_file():
                return self._send_file(candidate)

        # 3. Missing static asset extension -> 404 (don't serve index.html for broken .png/.js/.css)
        ext = Path(rel).suffix.lower()
        if ext in {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".ico", ".woff", ".woff2", ".ttf", ".eot", ".css", ".js", ".mjs", ".map", ".pdf", ".mp4"}:
            body = b"Not Found"
            self.send_response(HTTPStatus.NOT_FOUND)
            self.send_header("Content-Type", "text/plain")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        # 4. SPA client-side route fallback -> index.html
        return self._send_file(SITE_DIR / "index.html")


def main():
    global STORE
    parser = argparse.ArgumentParser(description="Serve offline clone of lagosstate.gov.ng")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8080)
    args = parser.parse_args()

    STORE = OfflineDataStore()
    server = ThreadingHTTPServer((args.host, args.port), CloneHandler)
    print(f"Serving offline Lagos State clone at http://{args.host}:{args.port}/", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
