"""Downloads the photos tools/fetch-shop-images.cjs picked and writes them as square JPEGs.

Called by that script with a jobs file ([{key, url, out}, ...]); it can also be run on its own:
    python tools/crop-shop-images.py tools/.shop-photo-jobs.json

Each photo is centre-cropped to a square and saved at 480x480, quality 80 - about 40 KB, enough for the 238px
product page image at 2x and small enough to keep a few hundred of them in the repo. A photo that will not
download or will not open is skipped and reported; the preset falls back to its drawn tile.
"""
import io
import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

from PIL import Image

SIZE = 480
UA = "shopify-admin-clone-local/1.0 (local development clone; contact via the repository)"


def fetch(url: str) -> bytes:
    """One download, retried politely: Wikimedia turns away bursts with a 429."""
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "image/*"})
    last = None
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=45) as r:
                return r.read()
        except urllib.error.HTTPError as err:
            last = err
            if err.code not in (429, 500, 502, 503):
                raise
            time.sleep(5 * (attempt + 1))
    raise last


def square(data: bytes) -> Image.Image:
    im = Image.open(io.BytesIO(data))
    im = im.convert("RGB")
    w, h = im.size
    side = min(w, h)
    im = im.crop(((w - side) // 2, (h - side) // 2, (w - side) // 2 + side, (h - side) // 2 + side))
    return im.resize((SIZE, SIZE), Image.LANCZOS)


def main(jobs_file: str) -> int:
    jobs = json.loads(Path(jobs_file).read_text(encoding="utf-8"))
    done = skipped = kept = 0
    for job in jobs:
        out = Path(job["out"])
        if out.exists() and out.stat().st_size > 2000:
            kept += 1
            continue
        try:
            square(fetch(job["url"])).save(out, "JPEG", quality=80, optimize=True)
            done += 1
            time.sleep(0.6)  # one at a time, politely
        except Exception as err:  # a dead link, a format Pillow will not open, a timeout
            skipped += 1
            print(f"  skipped {job['key']}: {type(err).__name__} {err}")
    print(f"photos: {done} fetched, {kept} already there, {skipped} skipped")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "tools/.shop-photo-jobs.json"))
