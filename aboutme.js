// A downloaded copy has no HTTP server for the GitHub activity feeds.
function readActivity(path) {
  if (location.protocol === 'file:') {
    return Promise.resolve(new Response(document.getElementById(path).textContent));
  }
  return fetch(path, { cache: 'no-cache' });
}

const languageIcons = {
  JavaScript: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg',
  TypeScript: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg',
  HTML: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg',
  CSS: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg',
  Python: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg',
  Java: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg',
  C: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/c/c-original.svg',
  'C++': 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg',
  'C#': 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/csharp/csharp-original.svg',
  PHP: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg',
  Ruby: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/ruby/ruby-original.svg',
  Swift: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/swift/swift-original.svg',
  Kotlin: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/kotlin/kotlin-original.svg',
  Go: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/go/go-original.svg',
  Rust: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/rust/rust-original.svg',
  Shell: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/bash/bash-original.svg',
  Lua: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/lua/lua-original.svg',
  Dart: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/dart/dart-original.svg'
};

// --- Shared fetch of the generated repos data file ---
let reposRequest;
function fetchReposData() {
  const path = 'data/github-repos.json';
  if (reposRequest) return reposRequest;
  reposRequest = readActivity(path).then(response => {
    if (!response.ok) throw new Error(`Repos data returned ${response.status}`);
    return response.json();
  }).catch(() => {
    return JSON.parse(document.getElementById(path).textContent);
  });
  return reposRequest;
}

function renderLanguageBars(totals) {
  const container = document.getElementById('langs-bars');
  const grandTotal = Object.values(totals).reduce((sum, bytes) => sum + bytes, 0);
  const sorted = Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  if (sorted.length === 0) {
    container.innerHTML = '<p class="langs-status">No language data available yet.</p>';
    return;
  }

  container.innerHTML = '';

  const iconsContainer = document.getElementById('langs-icons');
  if (iconsContainer) {
    iconsContainer.innerHTML = '';
    sorted.forEach(([lang]) => {
      const src = languageIcons[lang];
      if (!src) return;
      const icon = document.createElement('img');
      icon.className = 'langs-icon';
      icon.src = src;
      icon.alt = `${lang} icon`;
      icon.title = lang;
      iconsContainer.appendChild(icon);
    });
  }

  sorted.forEach(([lang, bytes]) => {
    const pct = grandTotal > 0 ? (bytes / grandTotal) * 100 : 0;
    const color = githubLanguageColors[lang] || '#8b949e';

    const row = document.createElement('div');
    row.className = 'langs-bar-row';

    const dot = document.createElement('span');
    dot.className = 'langs-bar-dot';
    dot.style.background = color;

    const label = document.createElement('span');
    label.className = 'langs-bar-label';
    label.textContent = lang;

    const track = document.createElement('div');
    track.className = 'langs-bar';

    const fill = document.createElement('div');
    fill.className = 'langs-bar-fill';
    fill.style.width = `${Math.max(pct, 2)}%`;
    fill.style.background = color;

    const value = document.createElement('span');
    value.className = 'langs-bar-value';
    value.textContent = pct >= 1 ? `${pct.toFixed(0)}%` : '<1%';

    track.appendChild(fill);
    row.appendChild(dot);
    row.appendChild(label);
    row.appendChild(track);
    row.appendChild(value);
    container.appendChild(row);
  });
}

// --- Render Top Languages from the generated data file ---
function renderTopLanguages() {
  const container = document.getElementById('langs-bars');
  if (!container) return;

  fetchReposData()
    .then(data => {
      if (!data || !data.languageTotals || Object.keys(data.languageTotals).length === 0) {
        throw new Error('No language data available');
      }
      renderLanguageBars(data.languageTotals);
    })
    .catch(err => {
      console.error('Failed to load top languages:', err);
      container.innerHTML = '<p class="langs-status">Could not load top languages.</p>';
    });
}

// --- Render Contribution Total & Heatmap from data/github-contributions.json ---
function renderContributions() {
  const statEl = document.getElementById('stat-contributions');
  const totalEl = document.getElementById('contribution-total');
  const grid = document.getElementById('heatmap-grid');
  if (!statEl || !totalEl || !grid) return;

  watchContributions((data, refreshed) => {
    const lifetime = data.lifetimeContributions;
    const lastYear = data.weeks.flat().reduce((sum, day) => sum + day.count, 0);
    totalEl.textContent = `${lastYear.toLocaleString()} contributions in the last year`;
    if (refreshed) statEl.dataset.target = "";
    if (refreshed) statEl.textContent = lifetime.toLocaleString();
    else animateStatCount(statEl, lifetime);

    // Month label row aligned to week boundaries
    const labelsRow = document.createElement('div');
    labelsRow.className = 'heatmap-months';
    let currentMonth = null;
    data.weeks.forEach(week => {
      const day = week.find(d => d && d.date) || week[0];
      if (!day) return;
      const month = new Date(day.date + 'T00:00:00').toLocaleString('en-US', { month: 'short' });
      if (month !== currentMonth) {
        const label = document.createElement('span');
        label.className = 'heatmap-month';
        label.textContent = month;
        label.style.flexGrow = 1;
        labelsRow.appendChild(label);
        currentMonth = month;
      } else {
        const last = labelsRow.lastElementChild;
        last.style.flexGrow = parseFloat(last.style.flexGrow || 1) + 1;
      }
    });

    // Week columns of day cells
    const weeksRow = document.createElement('div');
    weeksRow.className = 'heatmap-weeks';
    data.weeks.forEach(week => {
      const col = document.createElement('div');
      col.className = 'heatmap-week';
      (week || []).forEach(day => {
        const cell = document.createElement('span');
        const level = Math.min(Math.max(day.level, 0), 4);
        cell.className = `heatmap-day heatmap-day-${level}`;
        const date = new Date(day.date + 'T00:00:00');
        const dateLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        cell.title = day.count > 0 ? `${day.count} contributions on ${dateLabel}` : `No contributions on ${dateLabel}`;
        col.appendChild(cell);
      });
      weeksRow.appendChild(col);
    });

    grid.innerHTML = '';
    grid.appendChild(labelsRow);
    grid.appendChild(weeksRow);
  });
}

// --- Render Featured Repositories from the generated data file ---
function renderFeaturedRepos() {
  const container = document.getElementById('repos-list');
  if (!container) return;

  fetchReposData()
    .then(data => {
      if (!data || !Array.isArray(data.repos) || data.repos.length === 0) {
        throw new Error('No repositories found');
      }

      const repos = new Map(data.repos.map(repo => [repo.name.toLowerCase(), repo]));
      if (!repos.get('roommate')?.html_url) {
        const saved = JSON.parse(document.getElementById('data/github-repos.json').textContent);
        const roomMate = saved.repos.find(repo => repo.name.toLowerCase() === 'roommate');
        if (roomMate) repos.set('roommate', roomMate);
      }
      const notch = repos.get('boringnotch-island');
      const holdings = repos.get('holdings') || repos.get('holdings-app');
      const featured = [
        { ...notch, name: 'Boring Notch', project: 'boring-notch' },
        { ...holdings, name: 'Holdings', project: 'holdings' },
        { ...repos.get('roommate'), name: 'RoomMate', project: 'roommate' }
      ];

      const icons = new Map([
        ['Holdings', 'M3 3v18h18M7 16l5-6 4 3 5-8M16 5h5v5'],
        ['RoomMate', 'M5 7h14q3 0 3 3v8q0 3-3 3H5q-3 0-3-3v-8q0-3 3-3ZM8 7V5q0-2 2-2h4q2 0 2 2v2M7 7v14M17 7v14'],
        ['Boring Notch', 'M3 18V6q0-2 2-2h14q2 0 2 2v12M9 4v3h6V4M2 18h20l-2 2H4z']
      ]);
      const template = document.getElementById('repo-row');
      container.replaceChildren();
      featured.forEach(repo => {
        const item = template.content.firstElementChild.cloneNode(true);
        item.href = repo.html_url || 'projects.html#' + repo.project;
        if (repo.description) item.title = repo.description;
        item.querySelector('.repo-name').textContent = repo.name;

        const icon = icons.get(repo.name);
        if (icon) item.querySelector('.repo-icon path').setAttribute('d', icon);

        const lang = item.querySelector('.repo-lang');
        if (repo.language) {
          lang.textContent = repo.language;
          lang.style.setProperty('--language', githubLanguageColors[repo.language] || '#8b949e');
        } else {
          lang.remove();
        }
        const stars = item.querySelector('.repo-stars');
        if (repo.html_url) {
          stars.append(String(repo.stargazers_count));
          stars.setAttribute('aria-label', repo.stargazers_count + (repo.stargazers_count === 1 ? ' star' : ' stars'));
        } else {
          stars.textContent = 'View project';
          item.removeAttribute('target');
        }
        container.appendChild(item);
      });
    })
    .catch(err => {
      console.error('Failed to load featured repos:', err);
      container.innerHTML = '<p class="langs-status">Could not load repositories.</p>';
    });
}

// --- Main Execution after DOM is loaded ---
document.addEventListener('DOMContentLoaded', function () {

  // Render top languages from the generated data file
  renderTopLanguages();

  // Render contribution total + heatmap from the generated data file
  renderContributions();

  // Render featured repositories from the generated data file
  renderFeaturedRepos();
});



// Only check a small shared version list while the creator section is nearby.
function watchCreatorPhotos() {
  const grid = document.querySelector('.mentors-grid');
  if (!grid || location.protocol === 'file:') return;
  const photos = [...grid.querySelectorAll('img[data-creator]')];
  const versions = new Map();
  let nearby = false;
  let timer;
  let checking = false;
  let nextCheck = 0;

  async function schedule() {
    clearTimeout(timer);
    if (!nearby || document.hidden || checking || !navigator.onLine) return;
    if (Date.now() < nextCheck) {
      timer = setTimeout(schedule, nextCheck - Date.now());
      return;
    }
    checking = true;
    nextCheck = Date.now() + 60000;
    try {
      const response = await fetch('images/creators/versions.json', {
        cache: 'no-cache', signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) return;
      const latest = await response.json();
      await Promise.allSettled(photos.map(async photo => {
        const name = photo.dataset.creator;
        const version = latest[name];
        if (!/^[a-f0-9]{16}$/.test(version) || versions.get(name) === version) return;
        if (versions.has(name)) {
          const candidate = new Image();
          candidate.src = 'images/creators/' + name + '.jpg?v=' + version;
          await candidate.decode();
          photo.src = candidate.src;
        }
        versions.set(name, version);
      }));
    } catch {
      // Keep the last successful photos until the next check.
    } finally {
      checking = false;
      schedule();
    }
  }

  new IntersectionObserver(([entry]) => {
    nearby = entry.isIntersecting;
    schedule();
  }, { rootMargin: '250px' }).observe(grid);
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('online', schedule);
}
watchCreatorPhotos();

const bookStack = document.querySelector('.book-stack');
const bookCovers = bookStack.querySelectorAll('.covers img');
const bookCaptions = bookStack.querySelectorAll('.book-caption > span');
let currentBook = 0;
bookStack.addEventListener('click', () => {
  currentBook = (currentBook + 1) % bookCovers.length;
  bookCovers.forEach((cover, index) => {
    cover.dataset.slot = (index - currentBook + bookCovers.length) % bookCovers.length;
    bookCaptions[index].hidden = index !== currentBook;
  });
});

// Match the static waveform, staggering each bar like an audio meter.
const waveHeights = [7, 13, 19, 11, 23, 15, 9, 11, 17, 26, 19, 13, 21, 11, 7, 13, 19, 13, 9, 5];
document.querySelectorAll('.podcasts .wave').forEach(wave => {
  for (let i = 0; i < 80; i++) {
    const bar = document.createElement('span');
    bar.style.transform = 'scaleY(' + waveHeights[i % waveHeights.length] / 26 + ')';
    bar.style.animationDelay = (i * 37 % 310) + 'ms';
    bar.style.animationDuration = (1040 + i * 146 % 760) + 'ms';
    wave.append(bar);
  }
});

// Touch and keyboard users can play the flight again without moving focus.
const rocketCard = document.getElementById('rockets');
rocketCard.addEventListener('click', () => {
  rocketCard.classList.add('playing');
  for (const animation of rocketCard.getAnimations({ subtree: true })) {
    if (animation instanceof CSSAnimation) animation.currentTime = 0;
  }
});
rocketCard.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (!event.repeat) rocketCard.click();
  }
});
rocketCard.addEventListener('animationend', event => {
  if (event.animationName === 'caught') rocketCard.classList.remove('playing');
});
