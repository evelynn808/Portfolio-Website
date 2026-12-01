// The sites shown in the Portfolio section's viewer. Add, remove or rename entries here.
const PROJECTS = [
  { name: 'Album Planner',     url: 'https://evelynn808.github.io/album-planner/' },
  { name: 'Climate Dashboard', url: 'https://evelynn808.github.io/climatepred/' },
  { name: 'evie808.com',       url: 'https://evie808.com/' },
];

const panel = document.getElementById('site-viewer');

if (!panel) {
  console.warn('projects.js: #site-viewer not found');
} else {
  const tabsEl = panel.querySelector('.site-tabs');
  const frames = panel.querySelector('.site-frames');
  const openLink = panel.querySelector('.site-open');
  const tabs = [];
  const iframes = [];
  let current = -1;

  PROJECTS.forEach((p, i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'site-tab';
    tab.setAttribute('role', 'tab');
    tab.textContent = p.name;
    tab.addEventListener('click', () => select(i));
    tabsEl.appendChild(tab);
    tabs.push(tab);

    // One iframe per site, created empty and only loaded the first time it's picked,
    // so switching back doesn't reload it and unseen sites cost nothing.
    const frame = document.createElement('iframe');
    frame.title = p.name;
    frame.hidden = true;
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
    frames.appendChild(frame);
    iframes.push(frame);
  });

  function select(i) {
    if (i === current) return;
    current = i;
    tabs.forEach((t, n) => {
      t.classList.toggle('active', n === i);
      t.setAttribute('aria-selected', String(n === i));
    });
    iframes.forEach((f, n) => { f.hidden = n !== i; });
    if (!iframes[i].src) iframes[i].src = PROJECTS[i].url;
    openLink.href = PROJECTS[i].url;
  }

  // Wait until the Portfolio section is first on screen before loading anything,
  // so the 3D scene gets the bandwidth first.
  const firstView = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      select(0);
      firstView.disconnect();
    }
  }, { threshold: 0.5 });
  firstView.observe(panel.closest('.snap-section'));
}