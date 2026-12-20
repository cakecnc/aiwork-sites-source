"""Stage only the static homepage and its assets. Never replace shared chunks.

Run with Python 3.11+ after npm run build:static, passing out/ and a new private
output directory. Verify all shared assets against the host before publication.
"""
import hashlib
import json
import re
from pathlib import Path
import sys


def stage(root: Path, dest: Path):
    pages = {"index.html", "index.txt", "__next.__PAGE__.txt",
             "__next._tree.txt", "__next._index.txt"}
    if {p.name for p in root.glob("__next*.txt")} != pages - {"index.html", "index.txt"}:
        raise ValueError("Unexpected homepage route data")
    assets = {"images/product/walk.svg", "images/product/free-mac-b20.webp",
              "images/aiwork-product-mark.svg", "favicon-company-rounded-v2.png",
              "favicon-company-rounded-v2.ico", "images/aiwork-wink-assistant-192.png",
              "security-hardening.js", "webmcp.js"}
    documents = [(root / page).read_text() for page in sorted(pages)]
    html = (root / "index.html").read_text()
    required = ['id="showcase"', 'href="/download"', 'id="turn"', 'id="theme"',
                'free-mac-b20.webp', 'support@aiwork.to', 'cakesalon.kr']
    if any(v not in html for v in required) or any(v in html for v in
            ["_cc_additive_", "aiwork-matrix-scene", "Sungjae Lim", "출시 알림"]):
        raise ValueError("Unexpected homepage content")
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
    source, destination = sys.argv[1:]
    print(json.dumps(stage(Path(source), Path(destination)), indent=2))
