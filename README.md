# Lagos State Official Website — Complete Offline Clone

A complete, self-contained offline clone of `https://www.lagosstate.gov.ng/`, including all Single Page Application (SPA) routes, 47 MDA microsites, all `web3.lagosstate.gov.ng/api/v2` datasets, local fonts, and 3,124 localized media & document resources.

## Contents

- `site/` — Complete static site, SPA bundles (`assets/`), localized Google Fonts & `dotlottie-player.mjs` (`vendor/`), `/wharf/` assets, localized API JSON datasets (`api_data/`), and all 3,124 downloaded images/videos/PDFs (`media/`).
- `server.py` — Zero-dependency Python 3 offline server serving all static files, SPA history fallback routes, and `/api/v2/*` endpoints directly from `site/api_data/`.
- `scripts/` — Reproducible crawling, media downloading, and offline URL rewriting scripts (`crawl_api.py`, `download_media.py`, `rewrite_offline.py`, `media_manifest.json`, `media_errors.json`).

## Running Locally

```bash
python3 server.py --host 127.0.0.1 --port 8080
```

Then open `http://127.0.0.1:8080/` in your browser. All pages (`/about`, `/government`, `/elected_officials`, `/services`, `/news`, `/events`, `/gallery`, `/mdas/all`, `/health`, `/mepb`, `/wharf`, etc.) work completely offline.
