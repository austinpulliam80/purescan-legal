const mast = document.querySelector('.mast');
const menu = document.querySelector('.hamburger');
const dots = [...document.querySelectorAll('.dot')];
const download = document.querySelector('#download');
const narrow = matchMedia('(max-width: 760px)');

function setMenu(open) {
  mast.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

function showTip(selected) {
  for (const dot of dots) {
    const active = selected === dot;
    dot.setAttribute('aria-expanded', String(active));
    document.getElementById(dot.getAttribute('aria-controls')).hidden = !active;
  }
}

menu.addEventListener('click', () => {
  const opening = !mast.classList.contains('is-open');
  setMenu(opening);
  if (opening) mast.querySelector('nav a').focus({preventScroll: true});
});
narrow.addEventListener('change', () => setMenu(false));
for (const dot of dots) {
  dot.addEventListener('click', () => showTip(dot.getAttribute('aria-expanded') === 'true' ? null : dot));
}
document.addEventListener('click', (event) => {
  if (!event.target.closest('.hamburger')) setMenu(false);
  if (!event.target.closest('.pin')) showTip(null);
});
document.addEventListener('focusin', (event) => {
  if (!mast.contains(event.target)) setMenu(false);
  if (!event.target.closest('.pin')) showTip(null);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (mast.classList.contains('is-open')) menu.focus();
    setMenu(false);
    showTip(null);
  }
});

// The native store link is the fallback, including when JavaScript is off.
document.querySelector('[data-get]').addEventListener('click', (event) => {
  if (narrow.matches || /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      !download.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  download.showModal();
});
download.querySelector('.close').addEventListener('click', () => download.close());
download.addEventListener('click', (event) => {
  if (event.target !== download) return;
  const box = download.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) download.close();
});

function selectExample(input) {
  for (const copy of document.querySelectorAll('[data-copy]')) {
    copy.hidden = input.value !== copy.dataset.copy;
  }
  for (const result of document.querySelectorAll('[data-result]')) {
    result.hidden = input.value !== result.dataset.result;
    result.classList.toggle('reveal', !result.hidden);
  }
}
for (const option of document.querySelectorAll('input[name="scan"]')) {
  option.addEventListener('change', () => selectExample(option));
  if (option.checked && option.value !== "treats") selectExample(option);
}

// The data section is a disclosure. Reveal its text for the original /#data URL.
function openSourceNote() {
  const sources = document.getElementById('data');
  if (sources && location.hash === '#data') sources.open = true;
}
openSourceNote();
window.addEventListener('hashchange', openSourceNote);

// Both the original and its enlargement share the same percentage coordinates.
const photo = document.querySelector('.bottle');
if (photo) {
  const glass = photo.querySelector('.lens');
  const magnify = document.querySelector('.magnify');
  let x, y;

  function positionGlass(nextX, nextY) {
    x = Math.max(0, Math.min(100, nextX));
    y = Math.max(0, Math.min(100, nextY));
    photo.style.setProperty('--x', x + '%');
    photo.style.setProperty('--y', y + '%');
  }

  function setMagnifier(active) {
    if (active) {
      positionGlass(44, 62);
      // Reuse the visible label while the full-resolution close-up loads.
      if (!glass.firstElementChild) {
        const source = photo.querySelector('.label-photo');
        const zoom = new Image();
        zoom.alt = '';
        zoom.src = source.currentSrc || source.src;
        glass.append(zoom);
        if (zoom.src !== source.src) {
          const full = new Image();
          full.onload = () => { zoom.src = full.src; };
          full.src = source.src;
        }
      }
    }
    glass.hidden = !active;
    magnify.setAttribute('aria-pressed', String(active));
    magnify.querySelector('span').textContent = active ? 'Close lens' : 'Magnify label';
  }

  function inspectAt(event) {
    if (glass.hidden) return;
    const rect = photo.getBoundingClientRect();
    positionGlass(100 * (event.clientX - rect.left) / rect.width,
                  100 * (event.clientY - rect.top) / rect.height);
  }

  magnify.addEventListener('click', () => setMagnifier(glass.hidden));
  photo.addEventListener('pointerdown', inspectAt);
  photo.addEventListener('pointermove', inspectAt);
  magnify.addEventListener('keydown', event => {
    if (glass.hidden) return;
    const directions = {ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3]};
    const step = directions[event.key];
    if (step) {
      event.preventDefault();
      positionGlass(x + step[0], y + step[1]);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !glass.hidden) setMagnifier(false);
  });
}
