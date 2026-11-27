import { tracks } from './tracks.js';
import { musicState } from './musicState.js';

const panel = document.getElementById('music-player');

if (!panel) {
  console.warn('player.js: #music-player not found');
} else if (!tracks.length) {
  console.warn('player.js: tracks.js has no tracks');
} else {
  const $ = (id) => document.getElementById(id);
  const albumEl = $('np-album');
  const titleEl = $('np-title');
  const statusEl = $('np-status');
  const playBtn = $('btn-play');
  const prevBtn = $('btn-prev');
  const nextBtn = $('btn-next');
  const seek = $('seek');
  const timeEl = $('time');
  const volume = $('volume');
  const downloadLink = $('np-download');
  const listEl = $('track-list');

  const audio = new Audio();
  audio.preload = 'metadata';
  musicState.audio = audio; // lets the 3D scene see play/pause state and playback time

  let index = 0;
  let seeking = false;

  const fmt = (s) => {
    if (!Number.isFinite(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };

  const downloadName = (t) => t.download || `${t.title}${t.file.slice(t.file.lastIndexOf('.'))}`;

  /* ---------- Track list ---------- */
  tracks.forEach((t, i) => {
    const li = document.createElement('li');

    const pick = document.createElement('button');
    pick.type = 'button';
    pick.className = 'track-pick';
    pick.textContent = t.title;
    pick.addEventListener('click', () => {
      if (i === index) togglePlay();
      else loadTrack(i, true);
    });

    const dl = document.createElement('a');
    dl.className = 'track-download';
    dl.href = t.file;
    dl.download = downloadName(t);
    dl.textContent = 'Download';
    dl.setAttribute('aria-label', `Download ${t.title}`);

    li.append(pick, dl);
    listEl.appendChild(li);
  });

  /* ---------- Core actions ---------- */
  function setStatus(msg = '') {
    statusEl.textContent = msg;
  }

  function loadTrack(i, autoplay = false) {
    index = (i + tracks.length) % tracks.length;
    const t = tracks[index];

    musicState.bpm = t.bpm || 0;
    musicState.beatOffset = t.beatOffset || 0;

    audio.src = t.file;
    albumEl.textContent = t.album || '';
    albumEl.hidden = !t.album;
    titleEl.textContent = t.title;
    downloadLink.href = t.file;
    downloadLink.download = downloadName(t);
    seek.value = 0;
    timeEl.textContent = '0:00 / 0:00';
    setStatus('');

    [...listEl.children].forEach((li, n) => li.classList.toggle('current', n === index));

    if (autoplay) audio.play().catch((e) => setStatus(`Couldn't play: ${e.message}`));
  }

  function togglePlay() {
    if (audio.paused) audio.play().catch((e) => setStatus(`Couldn't play: ${e.message}`));
    else audio.pause();
  }

  /* ---------- Audio events ---------- */
  audio.addEventListener('play', () => { playBtn.textContent = 'Pause'; panel.classList.add('playing'); });
  audio.addEventListener('pause', () => { playBtn.textContent = 'Play'; panel.classList.remove('playing'); });
  audio.addEventListener('ended', () => loadTrack(index + 1, true)); // loops the whole list
  audio.addEventListener('error', () => setStatus('Audio file not found or unsupported.'));

  audio.addEventListener('loadedmetadata', () => {
    timeEl.textContent = `0:00 / ${fmt(audio.duration)}`;
  });

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    if (!seeking) seek.value = (audio.currentTime / audio.duration) * 1000;
    timeEl.textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`;
  });

  /* ---------- Controls ---------- */
  playBtn.addEventListener('click', togglePlay);
  prevBtn.addEventListener('click', () => {
    // Restart the track if we're a few seconds in, otherwise go to the previous one
    if (audio.currentTime > 3) audio.currentTime = 0;
    else loadTrack(index - 1, !audio.paused);
  });
  nextBtn.addEventListener('click', () => loadTrack(index + 1, !audio.paused));

  seek.addEventListener('pointerdown', () => { seeking = true; });
  seek.addEventListener('input', () => {
    if (audio.duration) {
      const t = (seek.value / 1000) * audio.duration;
      timeEl.textContent = `${fmt(t)} / ${fmt(audio.duration)}`;
    }
  });
  seek.addEventListener('change', () => {
    if (audio.duration) audio.currentTime = (seek.value / 1000) * audio.duration;
    seeking = false;
  });

  volume.addEventListener('input', () => { audio.volume = Number(volume.value); });
  audio.volume = Number(volume.value);

  loadTrack(0, false); // preload first track's metadata, don't autoplay
}