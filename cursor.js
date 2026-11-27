const cursor = document.getElementById('cursor');

// Where the "point" of your sprite is inside the 32x32 frame (in sprite px).
const HOTSPOT = { x: 0, y: 0 };
const CLICKABLE = 'a, button, input, select, textarea, [role="button"], [data-clickable]';

// Pixels of screen width per +1 of cursor scale. Lower = bigger cursor.
const PX_PER_SCALE = 1400;

const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

if (!cursor) {
  console.warn('cursor.js: #cursor element not found');
} else if (finePointer) {
  const root = document.documentElement;
  let scale = 2;

  // Integer scale keeps the pixel art crisp
  function updateScale() {
    scale = Math.max(1, Math.round(window.innerWidth / PX_PER_SCALE));
    root.style.setProperty('--cursor-scale', String(scale));
  }
  updateScale();
  window.addEventListener('resize', updateScale);

  root.classList.add('custom-cursor');

  window.addEventListener('mousemove', (e) => {
    cursor.style.transform =
      `translate3d(${e.clientX - HOTSPOT.x * scale}px, ${e.clientY - HOTSPOT.y * scale}px, 0)`;
    cursor.classList.add('visible');
  });

  document.addEventListener('mouseover', (e) => {
    cursor.classList.toggle('clickable', !!e.target.closest(CLICKABLE));
  });

  root.addEventListener('mouseleave', () => cursor.classList.remove('visible'));
  root.addEventListener('mouseenter', () => cursor.classList.add('visible'));
}