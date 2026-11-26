"""Search Wikimedia Commons for real Thai coin/banknote photos.

Prints exact file titles so we can download via Special:FilePath.
Usage: python scripts/fetch_money_images.py search
"""
import json
import sys
import urllib.parse
import urllib.request

API = "https://commons.wikimedia.org/w/api.php"
UA = "BahtLand-edu-app/1.0 (educational use)"

QUERIES = [
    "1 baht coin obverse",
    "1 baht coin reverse",
    "10 baht coin",
    "2 baht coin Thailand",
    "5 baht coin Thailand",
    "Thai banknote 20 baht",
    "Thai banknote 50 baht",
    "Thai banknote 100 baht",
    "Thai banknote 500 baht",
    "Thai banknote 1000 baht",
    "50 satang coin reverse",
]


# (Commons title, local filename, fallback titles)
DOWNLOADS = [
    ("1 baht coin obverse.jpg", "coin-1b-front.jpg", []),
    ("1 baht coin reverse.jpg", "coin-1b-back.jpg", []),
    ("10 baht obverse.jpg", "coin-10b-front.jpg", []),
    ("50 satang reverse.jpg", "coin-50st-back.jpg", ["50satang reverse.jpg"]),
    ("20 that baht averse (2013).jpg", "note-20b-front.jpg",
     ["20 thai baht averse (2013).jpg"]),
    ("20 thai baht reverse (2013).jpg", "note-20b-back.jpg", []),
    ("50bahtseries7.png", "note-50b-front.png", []),
    ("50bahtseries7back.png", "note-50b-back.png", []),
    ("100bahtseries9.png", "note-100b-front.png", []),
    ("100bahtseries9back.png", "note-100b-back.png", []),
    ("500bahtseries11.png", "note-500b-front.png", []),
    ("500bahtseries11back.png", "note-500b-back.png", []),
    ("1000bahtseries9.png", "note-1000b-front.png",
     ["1000bahtseries5.png", "1000bahtseries4.png"]),
    ("1000bahtseries9back.png", "note-1000b-back.png",
     ["1000bahtseries5back.png", "1000bahtseries4back.png"]),
]

OUT_DIR = "public/images/money"


def looks_like_image(head: bytes) -> bool:
    return head.startswith(b"\xff\xd8") or head.startswith(b"\x89PNG")


def download_all() -> None:
    import os
    import pathlib
    out = pathlib.Path(OUT_DIR)
    out.mkdir(parents=True, exist_ok=True)
    for title, local, fallbacks in DOWNLOADS:
        dest = out / local
        got = False
        for t in [title, *fallbacks]:
            url = (
                "https://commons.wikimedia.org/wiki/Special:FilePath/"
                + urllib.parse.quote(t) + "?width=600"
            )
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            try:
                with urllib.request.urlopen(req, timeout=30) as resp:
                    data = resp.read()
            except Exception as exc:  # noqa: BLE001
                print(f"  !! {t}: {exc}")
                continue
            if looks_like_image(data[:16]):
                dest.write_bytes(data)
                print(f"  OK {local}  <- {t}  ({len(data)//1024} KB)")
                got = True
                break
            print(f"  -- {t}: not an image (probably missing)")
        if not got:
            print(f"  MISSING {local}")


def main() -> None:
    mode = sys.argv[1] if len(sys.argv) > 1 else "search"
    if mode == "download":
        download_all()
        return
    if mode == "search":
        for q in QUERIES:
            params = {
                "action": "query",
                "list": "search",
                "srsearch": q,
                "srnamespace": "6",
                "srlimit": "8",
                "format": "json",
            }
            url = API + "?" + urllib.parse.urlencode(params)
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.load(resp)
            print(f"=== {q} ===")
            for r in data.get("query", {}).get("search", []):
                print("  " + r["title"])
            print()


if __name__ == "__main__":
    main()
