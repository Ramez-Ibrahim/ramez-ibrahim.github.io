"""Check static references and saved data without making network requests."""
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
errors = []
references = []
anchors = {}


class Page(HTMLParser):
  def __init__(self, path):
    super().__init__()
    self.path = path
    anchors[path] = set()

  def handle_starttag(self, tag, attrs):
    for key, value in attrs:
      if key == 'id':
        anchors[self.path].add(value)
      if key in ('href', 'src', 'poster') and value:
        references.append((self.path, self.getpos()[0], value))


for page in ROOT.glob('*.html'):
  parser = Page(page)
  parser.feed(page.read_text(encoding='utf-8'))
  parser.close()

for sheet in ROOT.glob('*.css'):
  css = sheet.read_text(encoding='utf-8')
  for match in re.finditer(r'url\(([^)]+)\)', css):
    references.append((sheet, css.count('\n', 0, match.start()) + 1,
                       match.group(1).strip(" '\"")))

for source, line, value in references:
  url = urlsplit(value)
  if url.scheme or url.netloc:
    continue
  target = ROOT / unquote(url.path).lstrip('/') if url.path else source
  if target.is_dir():
    target /= 'index.html'
  if not target.is_file():
    errors.append(f'{source.name}:{line} missing file {value}')
  elif url.fragment and target in anchors and unquote(url.fragment) not in anchors[target]:
    errors.append(f'{source.name}:{line} missing anchor {value}')

for name in ('data/github-contributions.json', 'data/github-repos.json',
             'images/creators/versions.json'):
  try:
    data = json.loads((ROOT / name).read_text(encoding='utf-8'))
    if name.endswith('versions.json'):
      for creator in data:
        if not (ROOT / 'images/creators' / f'{creator}.jpg').is_file():
          errors.append(f'Missing creator photo for {creator}')
  except (OSError, ValueError) as error:
    errors.append(f'{name}: {error}')

if errors:
  raise SystemExit('\n'.join(errors))
print(f'Checked {len(anchors)} pages, local HTML and CSS references, and saved JSON files.')
