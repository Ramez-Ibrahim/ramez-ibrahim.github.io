"""Run once to update creator images, or pass --preview for a local, on-demand preview."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlsplit
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import contributions
import gzip
import hashlib
import html
import json
import re
import sys
import threading
import time

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / 'images/creators'
MANIFEST = FOLDER / 'versions.json'
CHANNELS = {
    'mkbhd': '@mkbhd', 'ltt': '@LinusTechTips', 'mrwhosetheboss': '@Mrwhosetheboss',
    'networkchuck': '@NetworkChuck', 'mark-rober': '@MarkRober',
    'hacksmith': 'channel/UCjgpFI5dU-D1-kh9H1muoxQ'
}

def get(url, limit):
    request = Request(url, headers={'Accept-Encoding': 'gzip', 'User-Agent': 'Mozilla/5.0 (compatible; CodeCaveAvatarRefresh/1.0)'})
    with urlopen(request, timeout=12) as response:
        stream = gzip.GzipFile(fileobj=response) if response.headers.get('Content-Encoding') == 'gzip' else response
        return stream.read(limit)

def replace(path, data):
    temp = path.with_suffix('.tmp')
    temp.write_bytes(data)
    temp.replace(path)

def update(key, previous):
    try:
        page = get('https://www.youtube.com/' + CHANNELS[key], 4000000).decode('utf8', 'replace')
        match = re.search(r'<meta property="og:image" content="([^"]+)"', page)
        if not match:
            raise ValueError('Channel picture unavailable')
        url = html.unescape(match[1])
        if urlsplit(url).hostname not in ('yt3.googleusercontent.com','yt3.ggpht.com') or not url.startswith('https://'):
            raise ValueError('Unexpected image source')
        url = re.sub(r'=s\d+-', '=s240-', url)
        version = hashlib.sha256(url.encode()).hexdigest()[:16]
        path = FOLDER / (key + '.jpg')
        if previous != version or not path.exists():
            data = get(url, 1000000)
            if not data.startswith(b'\xff\xd8\xff') or not data.endswith(b'\xff\xd9'):
                raise ValueError('Invalid JPEG')
            replace(path, data)
            print('Updated', key, len(data), flush=True)
        return version
    except Exception as error:
        print('Keeping previous photo for', key, error, flush=True)
        return None

def refresh():
    FOLDER.mkdir(exist_ok=True)
    old = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    with ThreadPoolExecutor(max_workers=3) as pool:
        results = dict(zip(CHANNELS, pool.map(lambda k: update(k, old.get(k)), CHANNELS)))
    versions = {**old, **{k:v for k,v in results.items() if v}}
    if versions != old:
        replace(MANIFEST, (json.dumps(versions, indent=2) + '\n').encode())
    return all(results.values())

def refresh_stats():
    try:
        contributions.refresh()
    except Exception as error:
        print('Keeping previous GitHub stats:', error, flush=True)


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        global next_check, next_stats
        if urlsplit(self.path).path == '/data/github-contributions.json':
            with lock:
                if time.monotonic() >= next_stats:
                    next_stats = time.monotonic() + 3600
                    threading.Thread(target=refresh_stats, daemon=True).start()
        if urlsplit(self.path).path == '/images/creators/versions.json':
            with lock:
                if time.monotonic() >= next_check:
                    next_check = time.monotonic() + 900
                    threading.Thread(target=refresh, daemon=True).start()
        super().do_GET()

if __name__ == '__main__':
    if '--preview' in sys.argv:
        lock = threading.Lock()
        next_check = 0
        next_stats = time.monotonic() + max(0, 3600 - (time.time() - contributions.STATS.stat().st_mtime))
        ThreadingHTTPServer(('127.0.0.1', 8765), Preview).serve_forever()
    else:
        sys.exit(0 if refresh() else 1)
