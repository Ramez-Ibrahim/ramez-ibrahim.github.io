const dateInfo = document.querySelector('#date-info');
const certificateLabel = document.querySelector('#date-certificate');
let opener;

document.querySelectorAll('.date-note').forEach(button => {
  button.addEventListener('click', () => {
    opener = button;
    const course = button.closest('.square').querySelector('h3').textContent;
    certificateLabel.textContent = course + ' · ' + button.textContent;
    dateInfo.showModal();
  });
});

dateInfo.addEventListener('click', event => {
  if (event.target !== dateInfo) return;
  const box = dateInfo.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dateInfo.close();
});
dateInfo.addEventListener('close', () => opener?.focus({ preventScroll: true }));

// Animate between the visible pixels of the contained thumbnail and the full image.
const viewer = document.querySelector('#viewer');
const preview = viewer.querySelector('img');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const triggers = [...document.querySelectorAll('.square a[data-lightbox]')];
let group, position, source, motion;
let generation = 0;

function thumbnailTransform() {
  const box = source.getBoundingClientRect();
  const frame = preview.getBoundingClientRect();
  const scale = Math.min(box.width / frame.width, box.height / frame.height);
  const dx = box.left + box.width / 2 - frame.left - frame.width / 2;
  const dy = box.top + box.height / 2 - frame.top - frame.height / 2;
  return 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')';
}

async function showCertificate(index, direction = 0) {
  const request = ++generation;
  position = index;
  const link = group[index];
  const image = new Image();
  image.src = link.href;
  try { await image.decode(); } catch {
    if (request === generation) location.href = link.href;
    return;
  }
  if (request !== generation) return;
  motion?.cancel();
  if (source) source.style.visibility = '';
  source = link.querySelector('img');
  preview.src = image.src;
  preview.alt = source.alt;
  viewer.querySelector('h2').textContent = link.closest('.square').querySelector('h3').textContent;
  viewer.querySelector('.preview-count').textContent = group.length > 1 ? (index + 1) + ' / ' + group.length : '';
  viewer.querySelectorAll('[data-step]').forEach(button => button.hidden = group.length === 1);
  if (!viewer.open) viewer.showModal();
  source.style.visibility = 'hidden';
  if (reduceMotion.matches) return;
  const start = direction ? { transform: 'translateX(' + direction * 34 + 'px)', opacity: 0 } :
    { transform: thumbnailTransform(), opacity: 1 };
  motion = preview.animate([start, { transform: 'none', opacity: 1 }], {
    duration: direction ? 260 : 410, easing: 'cubic-bezier(.2,.8,.2,1)'
  });
}

async function closePreview() {
  if (viewer.classList.contains('closing')) return;
  generation++;
  viewer.classList.add('closing');
  const current = getComputedStyle(preview).transform;
  motion?.cancel();
  if (!reduceMotion.matches) {
    const box = source.getBoundingClientRect();
    const visible = box.top >= 0 && box.bottom <= innerHeight;
    const end = visible ? { transform: thumbnailTransform() } : { transform: 'scale(.96)', opacity: 0 };
    motion = preview.animate([{ transform: current }, end], {
      duration: 260, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards'
    });
    await motion.finished.catch(() => {});
  }
  source.style.visibility = '';
  viewer.close();
  motion?.cancel();
  viewer.classList.remove('closing');
  viewerOpener.focus({ preventScroll: true });
}

let viewerOpener;
triggers.forEach(link => {
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    viewerOpener = link;
    group = triggers.filter(item => item.dataset.lightbox === link.dataset.lightbox);
    showCertificate(group.indexOf(link));
  });
});

function movePreview(step) {
  if (group.length < 2 || viewer.classList.contains('closing')) return;
  showCertificate((position + step + group.length) % group.length, step);
}
viewer.addEventListener('cancel', event => {
  event.preventDefault();
  closePreview();
});
viewer.addEventListener('click', event => {
  const step = event.target.closest('[data-step]');
  if (step) movePreview(Number(step.dataset.step));
  else if (!event.target.closest('.preview-controls')) closePreview();
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') movePreview(-1);
  if (event.key === 'ArrowRight') movePreview(1);
});
let startTouch;
viewer.addEventListener('touchstart', event => {
  startTouch = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
viewer.addEventListener('touchend', event => {
  if (!startTouch || event.touches.length) return;
  const dx = event.changedTouches[0].clientX - startTouch.clientX;
  const dy = event.changedTouches[0].clientY - startTouch.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) movePreview(dx < 0 ? 1 : -1);
  startTouch = null;
}, { passive: true });
