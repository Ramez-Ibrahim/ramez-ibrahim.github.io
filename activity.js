const githubLanguageColors = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Python: '#3572A5',
  Java: '#b07219',
  C: '#555555',
  'C++': '#f34b7d',
  'C#': '#178600',
  PHP: '#4F5D95',
  Ruby: '#701516',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  Go: '#00ADD8',
  Rust: '#dea584',
  Shell: '#89e051',
  Perl: '#0298c3',
  Lua: '#000080',
  Dart: '#00B4AB'
};

// --- Animate a number counting up when its element enters the viewport ---
function animateStatCount(element, target) {
  element.dataset.target = String(target);
  element.textContent = target.toLocaleString();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const duration = 1200;

  function tick(start, now) {
    if (element.dataset.target !== String(target)) return;
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(now => tick(start, now));
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        requestAnimationFrame(now => tick(now, now));
        observer.disconnect();
      }
    });
  }, { threshold: 0.5 });

  observer.observe(element);
}


// Revalidate cached snapshots on open, and while a visible tab stays open.
function watchContributions(render) {
  let lastCheck = 0;
  let previous;
  const offline = location.protocol === 'file:';
  async function update() {
    if (lastCheck && (document.hidden || Date.now() - lastCheck < 5 * 60_000)) return;
    lastCheck = Date.now();
    try {
      let data;
      if (offline) {
        data = JSON.parse(document.getElementById('data/github-contributions.json').textContent);
      } else {
        const response = await fetch('data/github-contributions.json', { cache: 'no-cache' });
        if (!response.ok) throw new Error('GitHub snapshot unavailable');
        data = await response.json();
      }
      if (!data.weeks?.length || !Number.isFinite(data.lifetimeContributions)) throw new Error('Invalid GitHub snapshot');
      if (previous && previous === data.generatedAt) return;
      render(data, Boolean(previous));
      previous = data.generatedAt;
    } catch (error) {
      console.warn('Keeping saved contribution totals.', error);
      if (!previous && !offline) {
        const fallback = document.getElementById('data/github-contributions.json');
        if (fallback) render(JSON.parse(fallback.textContent), false);
      }
    }
  }
  update();
  if (!offline) {
    setInterval(update, 5 * 60_000);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('pageshow', update);
  }
}
