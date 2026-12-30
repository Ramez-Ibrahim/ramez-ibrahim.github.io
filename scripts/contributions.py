"""Refresh local public stats without credentials and synchronize offline previews."""
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
STATS = ROOT / 'data/github-contributions.json'
LOGIN = 'Ramez-Ibrahim'


def calendar(year=None):
    url = f'https://github.com/users/{LOGIN}/contributions'
    if year:
        url += f'?from={year}-01-01&to={year}-12-31'
    with urlopen(Request(url, headers={'User-Agent': 'CodeCave-Preview'}), timeout=12) as response:
        page = response.read().decode()
    heading = re.search(r'id="js-contribution-activity-description"[^>]*>\s*([\d,]+)', page)
    if not heading:
        raise ValueError('Missing GitHub calendar total')
    total = int(heading[1].replace(',', ''))
    if year:
        if f'data-from="{year}-01-01' not in page:
            raise ValueError('Unexpected annual calendar')
        return total
    tips = dict(re.findall(r'for="(contribution-day-component-[^"]+)"[^>]*>([\d,]+|No) contribution', page))
    days = re.findall(r'data-date="([0-9-]+)" id="([^"]+)" data-level="([0-4])"', page)
    weeks = []
    for date, key, level in sorted(days):
        if not weeks or datetime.fromisoformat(date).weekday() == 6:
            weeks.append([])
        value = tips[key]
        count = 0 if value == 'No' else int(value.replace(',', ''))
        weeks[-1].append(dict(date=date, count=count, level=int(level)))
    if len(days) < 365 or sum(d['count'] for w in weeks for d in w) != total:
        raise ValueError('Incomplete GitHub calendar')
    return total, weeks


def save(path, text):
    temp = path.with_suffix(path.suffix + '.tmp')
    temp.write_text(text)
    temp.replace(path)


def sync_offline():
    data = json.loads(STATS.read_text())
    levels = ','.join(''.join(str(d['level']) for d in week) for week in data['weeks'][-30:])
    for file in ['index.html', 'aboutme.html']:
        path = ROOT / file
        original = path.read_text()
        text = re.sub(r'(?<=id="lifetime">)[^<]*', format(data['lifetimeContributions'], ','), original)
        text = re.sub(r'(?<=data-levels=")[0-4,]+', levels, text)
        text = re.sub(r'(?<=id="data/github-contributions.json">)[^<]+', json.dumps(data, separators=(',', ':')), text)
        if text != original:
            save(path, text)


def refresh():
    total, weeks = calendar()
    now = datetime.now(timezone.utc)
    # The portfolio owner's GitHub account was created in May 2019.
    lifetime = sum(calendar(year) for year in range(2019, now.year + 1))
    data = dict(generatedAt=now.isoformat(), lifetimeContributions=lifetime,
                lastYearTotalContributions=total, weeks=weeks)
    save(STATS, json.dumps(data, indent=2) + '\n')
    sync_offline()
    print(f'GitHub: {lifetime} lifetime, {total} last year', flush=True)


if __name__ == '__main__':
    sync_offline() if '--sync-offline' in sys.argv else refresh()
