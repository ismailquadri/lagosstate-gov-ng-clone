#!/usr/bin/env python3
"""
Crawl all public API endpoints of https://web3.lagosstate.gov.ng/api/v2
and save complete JSON datasets for offline cloning of https://www.lagosstate.gov.ng/.
"""
import json
import math
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

API_BASE = "https://web3.lagosstate.gov.ng/api/v2"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
    "Origin": "https://www.lagosstate.gov.ng",
    "Referer": "https://www.lagosstate.gov.ng/",
    "Accept": "application/json",
}

OUT_DIR = Path("/home/antigravity/lagosstate-clone/api_data")
OUT_DIR.mkdir(parents=True, exist_ok=True)


def fetch_json(path: str, retries: int = 3):
    url = API_BASE + path
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=30) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code in (400, 404):
                return {"__http_error__": e.code}
            if attempt == retries - 1:
                return {"__http_error__": e.code, "__msg__": str(e)}
            time.sleep(0.5 * (attempt + 1))
        except Exception as e:
            if attempt == retries - 1:
                return {"__error__": str(e)}
            time.sleep(0.5 * (attempt + 1))


def save_json(rel_path: str, data):
    dest = OUT_DIR / rel_path
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")


def main():
    t0 = time.time()

    # 1. Core global endpoints
    core = {
        "mdas_all.json": "/mdas/all",
        "executives_all.json": "/executives/get/all",
        "category_all.json": "/category/all",
        "services_all.json": "/services/all",
        "forms_all.json": "/forms/all",
        "ai_suggestions.json": "/ai/suggestions",
        "events_all_0.json": "/events/get/all/all/0",
        "gallery_all.json": "/gallery/get/all/all",
    }
    results = {}
    for fname, ep in core.items():
        data = fetch_json(ep)
        save_json(fname, data)
        results[fname] = data
        print(f"[CORE] {ep} -> saved {fname}")

    # 2. All News pages
    news_p0 = fetch_json("/news/get/all/all/0")
    total_news = int(news_p0.get("length", 0))
    per_page = len(news_p0.get("data", [])) or 20
    total_pages = math.ceil(total_news / per_page) if total_news else 1
    print(f"[NEWS] Total articles: {total_news}, per_page: {per_page}, pages: {total_pages}")

    all_news_by_page = {0: news_p0}
    with ThreadPoolExecutor(max_workers=12) as ex:
        futs = {ex.submit(fetch_json, f"/news/get/all/all/{p}"): p for p in range(1, total_pages)}
        done = 1
        for fut in as_completed(futs):
            p = futs[fut]
            res = fut.result()
            all_news_by_page[p] = res
            done += 1
            if done % 25 == 0 or done == total_pages:
                print(f"[NEWS] Fetched {done}/{total_pages} pages...")

    all_articles = []
    seen_ids = set()
    for p in range(total_pages):
        page_data = all_news_by_page.get(p, {})
        for item in page_data.get("data", []):
            aid = item.get("_id")
            if aid and aid not in seen_ids:
                seen_ids.add(aid)
                all_articles.append(item)
    save_json("news_all.json", {"status": "ok", "length": len(all_articles), "data": all_articles})
    print(f"[NEWS] Saved {len(all_articles)} unique news articles to news_all.json")

    # 3. All Events pages (if > 1 page)
    ev_p0 = results["events_all_0.json"]
    total_ev = int(ev_p0.get("length", 0))
    all_events = list(ev_p0.get("data", []))
    if total_ev > len(all_events) and len(all_events) > 0:
        ev_pages = math.ceil(total_ev / len(all_events))
        for p in range(1, ev_pages):
            ep_data = fetch_json(f"/events/get/all/all/{p}")
            all_events.extend(ep_data.get("data", []))
    save_json("events_all.json", {"status": "ok", "length": len(all_events), "data": all_events})
    print(f"[EVENTS] Saved {len(all_events)} global events")

    # 4. Crawl all MDAs (directory, events, gallery, forms, news)
    mdas = results["mdas_all.json"].get("data", [])
    slugs = []
    for m in mdas:
        sub = (m.get("subdomain") or "").strip()
        if sub:
            slugs.append(sub)
    slugs = sorted(set(slugs))
    print(f"[MDAS] Found {len(slugs)} unique MDA subdomains to crawl")

    mda_directories = {}
    mda_events = {}
    mda_gallery = {}
    mda_forms = {}
    mda_news = {}

    def crawl_mda(slug):
        q = urllib.parse.quote(slug, safe="")
        d = fetch_json(f"/directory/{q}")
        e = fetch_json(f"/events/get/all/{q}")
        g = fetch_json(f"/gallery/get/all/{q}")
        f = fetch_json(f"/forms/mda/{q}")
        n = fetch_json(f"/news/get/all/{q}")
        return slug, d, e, g, f, n

    with ThreadPoolExecutor(max_workers=12) as ex:
        futs = [ex.submit(crawl_mda, s) for s in slugs]
        done = 0
        for fut in as_completed(futs):
            slug, d, e, g, f, n = fut.result()
            if isinstance(d, dict) and "__http_error__" not in d and "__error__" not in d:
                mda_directories[slug] = d
            if isinstance(e, dict) and "__http_error__" not in e and "__error__" not in e:
                mda_events[slug] = e
            if isinstance(g, dict) and "__http_error__" not in g and "__error__" not in g:
                mda_gallery[slug] = g
            if isinstance(f, dict) and "__http_error__" not in f and "__error__" not in f:
                mda_forms[slug] = f
            if isinstance(n, dict) and "__http_error__" not in n and "__error__" not in n:
                mda_news[slug] = n
            done += 1
            if done % 30 == 0 or done == len(slugs):
                print(f"[MDAS] Crawled {done}/{len(slugs)} MDAs...")

    save_json("mda_directories.json", mda_directories)
    save_json("mda_events.json", mda_events)
    save_json("mda_gallery.json", mda_gallery)
    save_json("mda_forms.json", mda_forms)
    save_json("mda_news.json", mda_news)

    # Summary
    ev_mda_cnt = sum(len(v.get("data", [])) for v in mda_events.values() if isinstance(v.get("data"), list))
    gal_mda_cnt = sum(len(v.get("data", [])) for v in mda_gallery.values() if isinstance(v.get("data"), list))
    frm_mda_cnt = sum(len(v.get("data", [])) for v in mda_forms.values() if isinstance(v.get("data"), list))
    news_mda_cnt = sum(len(v.get("data", [])) for v in mda_news.values() if isinstance(v.get("data"), list))
    print(f"\n=== API CRAWL COMPLETE in {time.time()-t0:.1f}s ===")
    print(f"  MDAs: {len(mdas)} (directories fetched: {len(mda_directories)})")
    print(f"  Executives: {len(results['executives_all.json'].get('data', []))}")
    print(f"  Categories: {len(results['category_all.json'].get('data', []))}")
    print(f"  Services: {len(results['services_all.json'].get('data', []))}")
    print(f"  Global News: {len(all_articles)}")
    print(f"  Global Events: {len(all_events)}")
    print(f"  MDA Events: {ev_mda_cnt}, MDA Gallery albums: {gal_mda_cnt}, MDA Forms: {frm_mda_cnt}, MDA News: {news_mda_cnt}")


if __name__ == "__main__":
    main()
