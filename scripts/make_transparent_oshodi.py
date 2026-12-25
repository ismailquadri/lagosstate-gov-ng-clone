#!/usr/bin/env python3
"""
Remove the sky background color from Oshodi-day (oshodi_motion.gif) and
Oshodi-night (oshodi_night.gif) with flood-fill + row-by-row gradient alpha
keying and encode true 8-bit alpha Animated WebP files:
  - site/assets/oshodi-day.webp
  - site/assets/oshodi-night.webp

Works in 100% of browsers inside a plain <img> tag with zero background seam.
"""
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image

OUT_DIR = Path("/home/antigravity/lagosstate-clone/site/assets")
DAY_GIF = Path("/tmp/oshodi_zips/day/oshodi_motion.gif")
NIGHT_GIF = Path("/tmp/oshodi_zips/night/oshodi_night.gif")


def extract_frames(gif_path: Path, step: int = 2):
    im = Image.open(gif_path)
    n = getattr(im, "n_frames", 1)
    frames = []
    durations = []
    for i in range(0, n, step):
        im.seek(i)
        dur = im.info.get("duration", 40)
        frames.append(im.convert("RGB"))
        durations.append(max(30, int(dur * step)))
    return frames, durations


def remove_day_sky(im_rgb: Image.Image) -> Image.Image:
    arr = np.array(im_rgb.convert("RGBA"), dtype=np.float32)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    h, w = r.shape
    dist = np.sqrt((255 - r) ** 2 + (255 - g) ** 2 + (255 - b) ** 2)

    is_near_white = dist < 38
    is_near_white[295:, :] = False

    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if is_near_white[0, x]:
            visited[0, x] = True
            q.append((0, x))

    seed_regions = [
        (range(100, 215, 4), range(350, 840, 6)),   # skybridge cables & trusses
        (range(220, 275, 4), range(230, 360, 6)),   # staircase openings
        (range(228, 282, 4), range(340, 835, 6)),   # under skybridge
        (range(250, 290, 4), range(1040, 1395, 6)), # under flyover ramp
        (range(255, 280, 3), range(10, 230, 8)),    # behind Oshodi station pillars
    ]
    for ys, xs in seed_regions:
        for y in ys:
            for x in xs:
                if is_near_white[y, x] and not visited[y, x]:
                    visited[y, x] = True
                    q.append((y, x))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_near_white[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    alpha = np.full((h, w), 255.0, dtype=np.float32)
    alpha[visited] = 0.0

    # 1-px anti-aliased de-fringing
    dilated = visited.copy()
    dilated[1:, :] |= visited[:-1, :]
    dilated[:-1, :] |= visited[1:, :]
    dilated[:, 1:] |= visited[:, :-1]
    dilated[:, :-1] |= visited[:, 1:]
    fringe = dilated & (~visited) & (dist < 115)
    alpha[fringe] = np.clip((dist[fringe] - 18.0) / (115.0 - 18.0) * 255.0, 0, 255)
    a_norm = np.maximum(alpha[fringe] / 255.0, 0.15)
    for c in range(3):
        arr[..., c][fringe] = np.clip((arr[..., c][fringe] - 255.0 * (1.0 - a_norm)) / a_norm, 0, 255)

    arr[..., 3] = alpha
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def compute_night_sky_gradient(frame0: Image.Image) -> np.ndarray:
    """Estimate exact row-by-row night sky RGB gradient from clean left/right sky columns."""
    arr = np.array(frame0, dtype=np.float32)
    h, w, _ = arr.shape
    sky_row = np.zeros((h, 3), dtype=np.float32)
    # Sample clean left-edge columns (x=5..60) where there are no buildings above y=245
    # and clean middle-left under-bridge sky columns (x=370..410) for y=245..285
    for y in range(h):
        if y < 245:
            sample = arr[y, 5:65, :]
        else:
            sample = arr[y, 370:425, :]
        sky_row[y] = np.median(sample, axis=0)
    # Clamp gradient below y=282 to y=281 value
    for y in range(282, h):
        sky_row[y] = sky_row[281]
    return sky_row


def remove_night_sky(im_rgb: Image.Image, sky_row: np.ndarray) -> Image.Image:
    arr = np.array(im_rgb.convert("RGBA"), dtype=np.float32)
    h, w, _ = arr.shape
    bg = sky_row[:, None, :]  # (h, 1, 3)
    diff = arr[..., :3] - bg
    dist = np.sqrt(np.sum(diff * diff, axis=-1))

    # Candidate sky pixels: close to that row's night sky gradient AND above road/curb
    sky_cand = dist < 44
    sky_cand[282:, :] = False

    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if sky_cand[0, x]:
            visited[0, x] = True
            q.append((0, x))

    # Seed under-skybridge, staircase, and under-flyover night sky pockets
    for ys, xs in [
        (range(230, 278, 4), range(360, 825, 8)),
        (range(254, 280, 4), range(1060, 1390, 8)),
        (range(220, 275, 4), range(230, 355, 8)),
    ]:
        for y in ys:
            for x in xs:
                if sky_cand[y, x] and not visited[y, x]:
                    visited[y, x] = True
                    q.append((y, x))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and sky_cand[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    alpha = np.full((h, w), 255.0, dtype=np.float32)

    # Dilate visited sky by 5px to softly feather neon glow halos (cables, Terminal 3 arch, streetlights, moon)
    soft_zone = visited.copy()
    for _ in range(5):
        d2 = soft_zone.copy()
        d2[1:, :] |= soft_zone[:-1, :]
        d2[:-1, :] |= soft_zone[1:, :]
        d2[:, 1:] |= soft_zone[:, :-1]
        d2[:, :-1] |= soft_zone[:, 1:]
        soft_zone = d2
    soft_zone[280:, :] = False

    pure_sky = visited & (dist <= 16)
    alpha[pure_sky] = 0.0

    glow = (visited & (dist > 16)) | (soft_zone & (~visited) & (dist < 90))
    t = np.clip((dist[glow] - 16.0) / (90.0 - 16.0), 0.0, 1.0)
    alpha[glow] = t * 255.0

    # Un-premultiply row sky color from glowing edge pixels so neon radiates cleanly on ANY dark theme!
    a_norm = np.maximum(t, 0.14)
    bg_full = np.broadcast_to(bg, (h, w, 3))
    for c in range(3):
        arr[..., c][glow] = np.clip((arr[..., c][glow] - bg_full[..., c][glow] * (1.0 - a_norm)) / a_norm, 0, 255)

    arr[..., 3] = alpha
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def main():
    print("Extracting Day frames...", flush=True)
    day_raw, day_durs = extract_frames(DAY_GIF, step=2)
    day_rgba = [remove_day_sky(f) for f in day_raw]
    # Save verification composite of frame 0
    bg_d = Image.new("RGBA", day_rgba[0].size, (232, 243, 238, 255))
    bg_d.alpha_composite(day_rgba[0])
    bg_d.save("/tmp/verify_clean_day.png")

    day_out = OUT_DIR / "oshodi-day.webp"
    print(f"Encoding {len(day_rgba)} transparent Day frames to {day_out}...", flush=True)
    day_rgba[0].save(
        day_out,
        format="WEBP",
        save_all=True,
        append_images=day_rgba[1:],
        duration=day_durs,
        loop=0,
        quality=80,
        method=4,
    )
    print(f"Saved {day_out.name}: {day_out.stat().st_size / (1024*1024):.2f} MB", flush=True)

    print("Extracting Night frames...", flush=True)
    night_raw, night_durs = extract_frames(NIGHT_GIF, step=2)
    sky_grad = compute_night_sky_gradient(night_raw[0])
    night_rgba = [remove_night_sky(f, sky_grad) for f in night_raw]
    # Save verification composite of frame 0 on #0b1b24 dark teal-slate background
    bg_n = Image.new("RGBA", night_rgba[0].size, (11, 27, 36, 255))
    bg_n.alpha_composite(night_rgba[0])
    bg_n.save("/tmp/verify_clean_night.png")

    night_out = OUT_DIR / "oshodi-night.webp"
    print(f"Encoding {len(night_rgba)} transparent Night frames to {night_out}...", flush=True)
    night_rgba[0].save(
        night_out,
        format="WEBP",
        save_all=True,
        append_images=night_rgba[1:],
        duration=night_durs,
        loop=0,
        quality=80,
        method=4,
    )
    print(f"Saved {night_out.name}: {night_out.stat().st_size / (1024*1024):.2f} MB", flush=True)
    print("DONE!", flush=True)


if __name__ == "__main__":
    main()
