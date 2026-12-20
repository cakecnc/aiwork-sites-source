"""Stage the homepage and optionally its public site routes. Never replace shared chunks.

Run with Python 3.11+ after npm run build:static, passing out/ and a new private
output directory. Verify all shared assets against the host before publication.
"""
import hashlib
import json
import re
from pathlib import Path


PUBLIC_ROUTES = (
    "_not-found", "contact", "download", "features", "hashcat", "how-to-use",
    "how-to-use/browser", "how-to-use/daum-email", "how-to-use/documents",
    "how-to-use/getting-started", "how-to-use/web-research", "pricing",
    "privacy", "product", "research", "security",
)


def stage(root: Path, dest: Path, site=False):
    pages = {"index.html", "index.txt", "__next.__PAGE__.txt",
             "__next._tree.txt", "__next._index.txt"}
    if {p.name for p in root.glob("__next*.txt")} != pages - {"index.html", "index.txt"}:
        raise ValueError("Unexpected homepage route data")
    assets = {"images/product/walk.svg", "images/product/free-mac-b20.webp",
              "images/aiwork-b20-128.png", "images/aiwork-b20-192.png",
              "images/aiwork-b20-512.png", "security-hardening.js", "webmcp.js"}
    if site:
        pages.update({"404.html", "404/index.html", "manifest.webmanifest", "favicon.ico", "sitemap.xml", "robots.txt"})
        for route in PUBLIC_ROUTES:
            pages.update(f"{route}/{name}" for name in (
                "index.html", "index.txt", "__next._index.txt", "__next._tree.txt",
                "__next." + route.replace("/", ".") + ".__PAGE__.txt"))
    documents = [(root / page).read_text() for page in sorted(pages)
                 if page.endswith((".html", ".txt"))]
    for page in sorted(pages):
        if not page.endswith(".html"):
            continue
        html = (root / page).read_text()
        required = ['id="theme"', 'href="/lumi-bloom/"', 'href="/hashcat"',
                    'href="/research"', '/images/aiwork-b20-128.png',
                    'support@aiwork.to', 'cakesalon.kr']
        if page == "index.html":
            required += ['id="showcase"', 'href="/download"', 'class="play"']
        if page in {"index.html", "download/index.html"}:
            required.append("free-mac-b20.webp")
        if page != "contact/index.html" and "출시 알림" in html:
            raise ValueError(f"Stale release prompt: {page}")
        if any(v not in html for v in required) or any(v in html for v in
                ["_cc_additive_", "aiwork-matrix-scene", "Sungjae Lim",
                 'id="turn"', 'id="degree"', 'class="control"', "favicon-company"]):
            raise ValueError(f"Unexpected content: {page}")
    for doc in documents:
        for path in re.findall(r'(?:_next/)?(static/(?:chunks|css|media)/[\w./-]+\.(?:css|js|woff2))', doc):
            assets.add("_next/" + path)
    if not any(x.startswith("_next/static/chunks/app/page-") for x in assets):
        raise ValueError("Missing client entry point")
    # Include the additional font subsets referenced inside exported CSS.
    for name in sorted(assets):
        if name.endswith(".css"):
            css = (root / name).read_text()
            for font in re.findall(r'media/([\w.-]+\.woff2)', css):
                assets.add("_next/static/media/" + font)
    dest.mkdir()
    hashes = {}
    for name in sorted(pages | assets):
        source = root / name
        if not source.resolve().is_relative_to(root.resolve()) or source.is_symlink():
            raise ValueError(name)
        data = source.read_bytes()
        if not data or b"Sungjae Lim" in data:
            raise ValueError(name)
        hashes[name] = hashlib.sha256(data).hexdigest()
        target = dest / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    return hashes


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--site", action="store_true", help="include public pages and site icons")
    args = parser.parse_args()
    print(json.dumps(stage(args.source, args.destination, args.site), indent=2))
