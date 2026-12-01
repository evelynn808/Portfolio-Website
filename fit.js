// When a section's description block would run into the music player or project viewer
// next to it (a narrow or short window), hide the description instead of overlapping.
// It fades back in as soon as the window is big enough for both.
const GAP = 12; // px of breathing room that still counts as "touching"

// offset* ignores the fade-in slide (transform), so the result doesn't flicker
const box = (el) => ({
  l: el.offsetLeft, t: el.offsetTop,
  r: el.offsetLeft + el.offsetWidth, b: el.offsetTop + el.offsetHeight,
});

const touches = (a, b) =>
  a.l < b.r + GAP && b.l < a.r + GAP && a.t < b.b + GAP && b.t < a.b + GAP;

function check() {
  document.querySelectorAll('.snap-section').forEach((section) => {
    const [description, ...panels] = section.querySelectorAll('.content');
    if (!description || !panels.length) return;
    const a = box(description);
    description.classList.toggle('overlapped', panels.some((p) => touches(a, box(p))));
  });
}

let queued = false;
const schedule = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; check(); });
};

window.addEventListener('resize', schedule);
window.addEventListener('load', schedule);
document.fonts?.ready.then(schedule); // custom fonts change the text's size

// The player and viewer change height as they load (track list, tabs), so watch the blocks too
const ro = new ResizeObserver(schedule);
document.querySelectorAll('.content').forEach((el) => ro.observe(el));
schedule();