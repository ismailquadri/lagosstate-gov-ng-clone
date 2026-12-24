#!/usr/bin/env python3
"""
Rewrite all downloaded external media, font, vendor, and API URLs
in site/index.html, site/assets/index-*.js, and api_data/*.json
so the entire Lagos State clone runs 100% offline with zero missing resources.
"""
import json
import re
import shutil
from pathlib import Path

BASE_DIR = Path("/home/antigravity/lagosstate-clone")
SITE_DIR = BASE_DIR / "site"
ORIG_DIR = BASE_DIR / "originals"
API_SRC = BASE_DIR / "api_data"
API_DST = SITE_DIR / "api_data"

ORIG_DIR.mkdir(parents=True, exist_ok=True)
API_DST.mkdir(parents=True, exist_ok=True)


def build_replacer(url_map: dict[str, str]):
    if not url_map:
        return lambda s: s
    # Sort longest URLs first so prefixes don't clobber longer URLs with query strings
    sorted_urls = sorted(url_map.keys(), key=len, reverse=True)
    # Build regex for fast single-pass replacement
    pattern = re.compile("|".join(re.escape(u) for u in sorted_urls))
    return lambda s: pattern.sub(lambda m: url_map[m.group(0)], s)


def main():
    manifest = json.loads((BASE_DIR / "scripts/media_manifest.json").read_text())
    print(f"Loaded media manifest with {len(manifest)} local media mappings.")

    # Backup originals once
    idx_html = SITE_DIR / "index.html"
    idx_js = SITE_DIR / "assets/index-B73jjjB-.js"
    if not (ORIG_DIR / "index.html").exists():
        shutil.copy2(idx_html, ORIG_DIR / "index.html")
    if not (ORIG_DIR / "index-B73jjjB-.js").exists():
        shutil.copy2(idx_js, ORIG_DIR / "index-B73jjjB-.js")

    # 1. Rewrite index.html
    html = (ORIG_DIR / "index.html").read_text(encoding="utf-8")
    # Replace Google Fonts links with local vendor copies
    html = re.sub(
        r'<link[^>]+fonts\.googleapis\.com/css2\?family=Plus\+Jakarta\+Sans[^>]+>',
        '<link href="/vendor/fonts/plus-jakarta-sans.css" rel="stylesheet">',
        html,
    )
    html = re.sub(
        r'<link[^>]+fonts\.googleapis\.com/css2\?family=EB\+Garamond[^>]+>',
        '<link href="/vendor/fonts/eb-garamond.css" rel="stylesheet">',
        html,
    )
    # Remove preconnects to Google Fonts (not needed offline)
    html = re.sub(r'<link rel="preconnect" href="https://fonts\.g(?:oogleapis|static)\.com"[^>]*>\s*', "", html)
    # Replace unpkg dotlottie with local vendor copy
    html = html.replace(
        "https://unpkg.com/@dotlottie/player-component@latest/dist/dotlottie-player.mjs",
        "/vendor/dotlottie/dotlottie-player.mjs",
    )
    # Remove external gtag script so offline loads have zero failed network requests
    html = re.sub(
        r'<script async src="https://www\.googletagmanager\.com/gtag/js\?id=[^"]+"></script>',
        "<!-- Offline clone: external gtag disabled -->",
        html,
    )
    idx_html.write_text(html, encoding="utf-8")
    print("Rewrote site/index.html for offline fonts, dotlottie, and analytics.")

    # 2. Rewrite JS bundle
    js = (ORIG_DIR / "index-B73jjjB-.js").read_text(encoding="utf-8")
    # Point API base URL to local same-origin /api/v2
    js = js.replace("https://web3.lagosstate.gov.ng/api/v2", "/api/v2")
    # Replace any media URLs embedded in JS
    js_hits = {u: lp for u, lp in manifest.items() if u in js}
    if js_hits:
        js = build_replacer(js_hits)(js)
    idx_js.write_text(js, encoding="utf-8")
    print(f"Rewrote site/assets/index-B73jjjB-.js (API -> /api/v2, {len(js_hits)} media URLs localized).")

    # 3. Rewrite all API JSON datasets into site/api_data/
    # Build a single-pass replacer only for URLs actually present per file (very fast!)
    for src_file in sorted(API_SRC.glob("*.json")):
        raw = src_file.read_text(encoding="utf-8")
        # Quick pre-filter: find all http(s) URLs in this file that exist in manifest
        present = set(re.findall(r'https?://[^\s"\'<>\\)\]]+', raw))
        sub_map = {}
        for u in present:
            u_clean = u.rstrip(".,;:")
            if u_clean in manifest:
                sub_map[u_clean] = manifest[u_clean]
        if sub_map:
            raw = build_replacer(sub_map)(raw)
        (API_DST / src_file.name).write_text(raw, encoding="utf-8")
        print(f"Rewrote {src_file.name}: localized {len(sub_map)} media URLs.")

    print("ALL OFFLINE REWRITES COMPLETE.")


if __name__ == "__main__":
    main()
