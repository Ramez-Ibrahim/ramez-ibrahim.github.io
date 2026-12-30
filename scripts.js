const themeButton = document.querySelector('#theme');
const system = matchMedia('(prefers-color-scheme: dark)');
let preference;
try { preference = localStorage.getItem('mode'); } catch {}
function applyMode() {
  const dark = preference ? preference === 'dark' : system.matches;
  document.documentElement.classList.toggle('dark', dark);
  themeButton.setAttribute('aria-pressed', String(dark));
}
applyMode();
system.addEventListener('change', applyMode);
themeButton.onclick = () => {
  preference = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
  try { localStorage.setItem('mode', preference); } catch {}
  applyMode();
};
function syncTheme() {
  try { preference = localStorage.getItem('mode'); } catch {}
  applyMode();
}
window.addEventListener('pageshow', event => {
  if (event.persisted) syncTheme();
});
window.addEventListener('storage', event => {
  if (event.key === 'mode' || event.key === null) syncTheme();
});

const menuButton = document.querySelector('#toggle');
const links = document.querySelector('nav');
function setMenu(open) {
  links.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? '×' : '☰';
}
menuButton.onclick = () => setMenu(!links.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});

// The mobile toggle follows the navigation in desktop reading order.
menuButton.addEventListener('click', () => {
  if (links.classList.contains('open')) links.querySelector('a').focus();
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});
matchMedia('(max-width: 860px)').addEventListener('change', () => setMenu(false));

// Keep the header's layout height fixed so resizing the bar never moves the page.
const header = document.querySelector('header');
function updateHeader() {
  if (window.scrollY > 64) header.classList.add('compact');
  else if (window.scrollY < 24) header.classList.remove('compact');
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('pageshow', updateHeader);

// Hold the lift and its shadow until the dumbbell returns to rest.
const gymCard = document.querySelector('.hobby-card--gym');
if (gymCard) {
  gymCard.addEventListener('animationstart', event => {
    if (event.animationName === 'dumbbell-press') gymCard.classList.add('rep-active');
  });
  gymCard.addEventListener('animationiteration', event => {
    if (event.animationName === 'dumbbell-press' && !gymCard.matches(':hover, :focus-visible')) {
      gymCard.classList.remove('rep-active');
    }
  });
  gymCard.addEventListener('animationcancel', event => {
    if (event.animationName === 'dumbbell-press') gymCard.classList.remove('rep-active');
  });
}
