"""Overlay the approved public design on a patched Next static export.
Usage: python3 static_release.py EXPORT PREVIOUS RELEASE
Pass --free-mac for only the macOS download page and new static dependencies.
Run outside the served tree. This writes only public assets into a new directory.
Verify the printed hashes against static-release-20261218.json before publishing.
"""
from pathlib import Path
import hashlib, json, re, html, sys
from xml.etree import ElementTree as ET
if not __debug__:
    raise RuntimeError('Assertions required')
root, current, out = map(Path, sys.argv[1:4])
download = sys.argv[4:] == ['--free-mac']
if sys.argv[4:] and not download:
    raise ValueError('unknown release mode')
if out.exists():
    raise FileExistsError(out)

def sha(d):
    return hashlib.sha256(d).hexdigest()

def jsx(node, lib):
    names = {'class': 'className', 'stroke-width': 'strokeWidth', 'stroke-linejoin': 'strokeLinejoin', 'stroke-linecap': 'strokeLinecap'}
    props = [json.dumps(names.get(k, k)) + ':' + json.dumps(v) for k, v in node.attrib.items()]
    children = [jsx(n, lib) for n in node] if len(node) else [json.dumps(node.text)] if node.text else []
    if children:
        props.append('children:' + (children[0] if len(children) == 1 else '[' + ','.join(children) + ']'))
    tag = 'jsxs' if len(children) > 1 else 'jsx'
    return '(0,' + lib + '.' + tag + ')("' + node.tag + '",{' + ','.join(props) + '})'

def view(s):
    return re.sub('\\s+', ' ', html.unescape(re.sub('<[^>]*>', ' ', re.sub('<(script|style).*?</\\1>', '', s, flags=re.S)))).strip()
prior = (current / 'index.html').read_text()
if download:
    assert sha(prior.encode()) == '8a80dee85e280d35b8d2660030f2b09cbd5e6173d1f17a14f5a05d44e477e2d6'
else:
    assert sha(prior.encode()) == 'f818bbbc75b0daa88f529a94802121270b03679ea1cbe2c6adce0cc735658317'
row = re.search('<div class="ccLinks">.*?</div>', prior).group()
links = ''.join(re.findall('<link[^>]*(?:cc-links-|_cc_additive_)[^>]*>', prior))
tail = prior[prior.index('<script defer src="/' + '_cc_additive_'):]
files = {}
remap = {}
for f in sorted((root / '_next/static').rglob('*')):
    if not f.is_file():
        continue
    n = f.relative_to(root).as_posix()
    if '/activate/' in n or f.suffix not in ('.js', '.css', '.woff2'):
        continue
    assert not f.is_symlink()
    data = f.read_bytes()
    if f.suffix == '.js':
        s = data.decode()
        if 'footer-legal' in s:
            m = re.search('\\(0,(\\w+)\\.jsxs\\)\\("div",\\{className:"footer-legal"', s)
            s = s[:m.start()] + jsx(ET.fromstring(row), m[1]) + ',' + s[m.start():]
            s = s.replace('Sungjae Lim', 'SJ.L')
        if s.encode() != data:
            data = s.encode()
            dst = n[:-19] + sha(data)[:16] + '.js'
            remap[n[6:]] = dst[6:]
            n = dst
    files[n] = data
assert len(remap) == 4, remap
for f in root.rglob('*'):
    if f.suffix not in ['.html', '.txt'] or not f.is_file():
        continue
    n = f.relative_to(root).as_posix()
    if download and not n.startswith('download/'):
        continue
    if n.startswith(('_next/', 'activate/')) or n == 'robots.txt':
        continue
    assert not f.is_symlink()
    s = f.read_text()
    for k, v in remap.items():
        s = s.replace(k, v)
    s = s.replace('Sungjae Lim', 'SJ.L')
    if n.endswith('.html') and n not in ['404.html', '404/index.html', '_not-found/index.html']:
        orig = None if download else (current / n).read_text()
        anchor = '<div class="footer-legal"'
        assert s.count(anchor) == 1, n
        s = s.replace(anchor, row + anchor).replace('</head>', (links if n == 'index.html' else re.search('<link[^>]*cc-links-[^>]*>', prior).group()) + '</head>')
        if n == 'index.html':
            s = s.replace('</body></html>', tail)
        if download:
            assert n == 'download/index.html'
            dmg = '/download/AIWORK-Browser-Free-0.4.4-b19-macOS-universal.dmg'
            assert s.count('href="' + dmg + '"') == s.count('href="' + dmg + '.sha256"') == 1
            assert 'AIWORK Browser Free' in view(s) and '공증 완료' in view(s)
            assert '공증은 준비 중' not in view(s) and '출시 알림' not in view(s)
        else:
            if view(s) != view(orig):
                import difflib
                print(n, [x[:55] for x in difflib.ndiff(view(orig).split(), view(s).split()) if x[:1] in '+-'][:15])
                raise ValueError(n)
            assert sorted(re.findall('<a [^>]*?href="([^"]+)"', orig)) == sorted(re.findall('<a [^>]*?href="([^"]+)"', s)), n
    files[n] = s.encode()
for k in remap:
    assert not any((k.encode() in b for b in files.values()))
for n, b in files.items():
    if n.endswith('.html'):
        for asset in re.findall('/(\\_next/static/[\\w./-]+\\.(?:css|js))', b.decode()):
            assert asset in files, asset
if download:
    baseline = json.loads(Path(__file__).with_name('static-release-20261218.json').read_text())
    pages = {k for k in files if k.startswith('download/')}
    assert pages == {k for k in baseline if k.startswith('download/')}
    refs = set()
    for k in pages:
        refs.update(re.findall(r'(_next/static/[\w./-]+\.(?:css|js|woff2))', files[k].decode()))
        refs.update('_next/' + x for x in re.findall(r'(?<!_next/)(static/chunks/[\w./-]+\.js)', files[k].decode()))
    assert refs and any('/app/download/' in k for k in refs)
    for k in refs:
        assert k in files and (k not in baseline or baseline[k] == sha(files[k])), k
    files = {k: files[k] for k in pages | refs if sha(files[k]) != baseline.get(k)}
    assert 'download/index.html' in files
out.mkdir(parents=True)
for name, data in files.items():
    dest = out / name
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)
print(json.dumps({name: sha(data) for name, data in files.items()}, sort_keys=True, indent=2))
