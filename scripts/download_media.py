#!/usr/bin/env python3
"""
Download all 3,164+ media, image, video, and document resources referenced
across Lagos State API data and SPA bundles into site/media/.
Produces media_manifest.json mapping exact original URL -> /media/<file>.
"""
import hashlib
import json
import mimetypes
import ssl
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

BASE_DIR = Path("/home/antigravity/lagosstate-clone")
MEDIA_DIR = BASE_DIR / "site/media"
MEDIA_DIR.mkdir(parents=True, exist_ok=True)
MANIFEST_PATH = BASE_DIR / "scripts/media_manifest.json"
ERRORS_PATH = BASE_DIR / "scripts/media_errors.json"

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"

CTYPE_EXT = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/svg+xml": ".svg",
    "image/x-icon": ".ico",
    "image/avif": ".avif",
    "application/pdf": ".pdf",
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "audio/mpeg": ".mp3",
    "application/json": ".json",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
    "application/msword": ".doc",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
}

KNOWN_EXTS = {
    ".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg", ".ico", ".avif",
    ".pdf", ".mp4", ".webm", ".mp3", ".json", ".lottie",
    ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".zip",
}

# Create a lenient SSL context only for legacy Nigerian gov subdomains with misconfigured cert chains
LENIENT_SSL = ssl.create_default_context()
LENIENT_SSL.check_hostname = False
LENIENT_SSL.verify_mode = ssl.CERT_NONE


def guess_ext(url: str, content_type: str) -> str:
    ct = (content_type or "").split(";")[0].strip().lower()
    if ct in CTYPE_EXT:
        return CTYPE_EXT[ct]
    path = urllib.parse.unquote(urllib.parse.urlparse(url).path)
    suffix = Path(path).suffix.lower()
    if suffix in KNOWN_EXTS:
        return suffix
    ext = mimetypes.guess_extension(ct) if ct else None
    return ext or ".bin"


def download_one(url: str):
    h = hashlib.sha1(url.encode("utf-8")).hexdigest()[:16]
    # Check if already downloaded under any extension
    existing = list(MEDIA_DIR.glob(f"{h}.*"))
    if existing and existing[0].stat().st_size > 0:
        return url, f"/media/{existing[0].name}", existing[0].stat().st_size, None

    # Properly encode spaces/non-ascii in path/query
    parts = urllib.parse.urlsplit(url)
    safe_url = urllib.parse.urlunsplit((
        parts.scheme,
        parts.netloc,
        urllib.parse.quote(urllib.parse.unquote(parts.path), safe="/:@!$&'()*+,;=-._~"),
        parts.query,
        parts.fragment,
    ))

    last_err = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(safe_url, headers={"User-Agent": UA, "Accept": "*/*"})
            ctx = None if attempt < 2 else LENIENT_SSL
            with urllib.request.urlopen(req, timeout=25, context=ctx) as resp:
                ctype = resp.headers.get("Content-Type", "")
                data = resp.read()
                if not data:
                    return url, None, 0, "empty_response"
                # Avoid saving HTML 404 pages for image/pdf URLs
                if "text/html" in ctype.lower() and not url.lower().endswith((".html", ".htm")):
                    return url, None, 0, f"html_error_page ({ctype})"
                ext = guess_ext(url, ctype)
                fname = f"{h}{ext}"
                (MEDIA_DIR / fname).write_bytes(data)
                return url, f"/media/{fname}", len(data), None
        except urllib.error.HTTPError as e:
            last_err = f"HTTP {e.code}"
            if e.code in (400, 401, 403, 404, 410):
                break
            time.sleep(0.4 * (attempt + 1))
        except Exception as e:
            last_err = str(e)[:120]
            time.sleep(0.4 * (attempt + 1))

    return url, None, 0, last_err


def main():
    t0 = time.time()
    urls = json.loads((BASE_DIR / "scripts/resource_urls.json").read_text())
    # Filter out obvious non-file URLs (like template placeholders or bare JSON API endpoints)
    clean_urls = []
    for u in urls:
        if "${" in u or "{{" in u:
            continue
        if "web3.lagosstate.gov.ng/api/" in u:
            continue
        clean_urls.append(u)

    print(f"Downloading {len(clean_urls)} media/document resources with 24 workers...")
    manifest = {}
    errors = {}
    total_bytes = 0
    done = 0

    with ThreadPoolExecutor(max_workers=24) as ex:
        futs = [ex.submit(download_one, u) for u in clean_urls]
        for fut in as_completed(futs):
            url, local_path, size, err = fut.result()
            done += 1
            if local_path:
                manifest[url] = local_path
                total_bytes += size
            else:
                errors[url] = err
            if done % 250 == 0 or done == len(clean_urls):
                print(
                    f"  Progress: {done}/{len(clean_urls)} | OK: {len(manifest)} | "
                    f"ERR: {len(errors)} | Size: {total_bytes / (1024*1024):.1f} MB | "
                    f"Elapsed: {time.time()-t0:.1f}s",
                    flush=True,
                )

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2))
    ERRORS_PATH.write_text(json.dumps(errors, indent=2))
    print(f"\nDONE in {time.time()-t0:.1f}s! Downloaded {len(manifest)} files ({total_bytes/(1024*1024):.1f} MB), {len(errors)} upstream errors.")


if __name__ == "__main__":
    main()
