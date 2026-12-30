const lifetime = document.querySelector('#lifetime');
const snapshot = JSON.parse(document.querySelector('#language-snapshot').textContent);

function drawStack(totals) {
  const languages = Object.entries(totals).filter(([, bytes]) => bytes > 0)
    .sort((a, b) => b[1] - a[1]);
  if (!languages.length) return;
  const total = languages.reduce((sum, [, bytes]) => sum + bytes, 0);
  const items = languages.slice(0, 7);
  if (languages.length > 7) {
    items.push(['Other', languages.slice(7).reduce((sum, [, bytes]) => sum + bytes, 0)]);
  }
  const strip = document.querySelector('.language-strip');
  const key = document.querySelector('.language-key');
  strip.replaceChildren();
  key.replaceChildren();
  for (const [name, bytes] of items) {
    const color = githubLanguageColors[name] || '#8994a6';
    const share = bytes / total * 100;
    const segment = document.createElement('span');
    segment.style.background = color;
    segment.style.flexGrow = bytes;
    strip.append(segment);
    const entry = document.createElement('li');
    entry.style.setProperty('--language', color);
    const percent = document.createElement('span');
    percent.textContent = share < 1 ? '<1%' : Math.round(share) + '%';
    entry.append(name, percent);
    key.append(entry);
  }
}

const heatmap = document.querySelector('.week-grid');
function drawWeeks(weeks) {
  const cells = document.createDocumentFragment();
  weeks.slice(-30).forEach((week, column) => {
    week.forEach(({level, date, count}, row) => {
      const cell = document.createElement('span');
      cell.style.gridArea = (row + 1) + ' / ' + (column + 1);
      cell.dataset.level = level;
      if (date) cell.title = date + ' · ' + count + (count === 1 ? ' contribution' : ' contributions');
      cells.append(cell);
    });
  });
  heatmap.replaceChildren(cells);
}

drawWeeks(heatmap.dataset.levels.split(',').map(week => Array.from(week, level => ({level}))));
drawStack(snapshot);
if (location.protocol !== 'file:') {
  fetch('data/github-repos.json').then(r => r.json())
    .then(data => drawStack(data.languageTotals))
    .catch(() => console.warn('Using saved language totals.'));
  watchContributions((data, refreshed) => {
    drawWeeks(data.weeks);
    if (refreshed) lifetime.dataset.target = "";
    if (refreshed) lifetime.textContent = data.lifetimeContributions.toLocaleString();
    else animateStatCount(lifetime, data.lifetimeContributions);
  });
}

// CSS stops the belt immediately. Only ease the restart.
function setupIssuerMotion() {
  const panel = document.querySelector('#issuers');
  const belt = panel.querySelector('.issuer-belt');
  const hover = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
  if (!belt.getAnimations || !window.Animation?.prototype.updatePlaybackRate) return;

  let frame;
  function stopRamp() {
    cancelAnimationFrame(frame);
  }
  panel.addEventListener('pointerenter', stopRamp);
  panel.addEventListener('pointerleave', () => {
    stopRamp();
    if (!hover.matches) return;
    const animation = belt.getAnimations().find(a => a.animationName === 'issuer-scroll');
    if (!animation) return;
    animation.updatePlaybackRate(0);
    const start = performance.now();
    function step(now) {
      const t = Math.max(0, Math.min(1, (now - start) / 540));
      animation.updatePlaybackRate(t * t * (3 - 2 * t));
      if (t < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  });
  hover.addEventListener('change', () => {
    stopRamp();
    belt.getAnimations().forEach(animation => animation.updatePlaybackRate(1));
  });
}
setupIssuerMotion();
