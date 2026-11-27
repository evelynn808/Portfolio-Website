import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { musicState, isMusicPlaying, musicTime } from './musicState.js';

/* ------------------------------------------------------------------ *
 * CONFIG — the things you'll touch while building the scene
 * ------------------------------------------------------------------ */
const CONFIG = {
  // Put the file at public/models/Portfolio.glb. If it fails to load, a
  // placeholder scene is shown instead so everything stays testable.
  modelPath: '/models/Portfolio.glb',
  textureDir: '/models/textures/', // only used by materialTextureMap entries below

  // true  -> every mesh becomes an unlit MeshBasicMaterial (emissive look)
  useEmissiveStyle: true,

  // Your textures are pixel art with hard-edged alpha (every pixel is fully
  // opaque or fully transparent), so they render best as cutouts.
  // true  -> alpha cutout: no sorting glitches, no see-through boxes around sprites
  // false -> keep Blender's alpha blending (only needed for soft/semi-transparent art)
  cutoutAlpha: true,

  // Meshes that came out of the export with no texture would render as solid
  // white boxes. Hide them (and list them in the console) until they're fixed.
  hideUntexturedMeshes: true,

  backgroundColor: 0x333333,
  transitionMs: 1200, // camera moves between sections (higher = slower)
  arcBulge: 0.85, // how far the camera swings outward mid-transition

  // Speed multipliers (1 = normal, 0.5 = half speed)
  animationSpeed: 1, // clips baked into the model: ground, bushes, grass
  spriteSpeed: 1,    // sprite sheets that aren't tied to the music (bed, rain, walking, sleeping)

  // While a song plays, the music sprite is locked to its beat: one full loop of
  // its listening frames takes this many beats. 4 = one loop per bar.
  musicBeatsPerCycle: 4,
  fallbackBpm: 120, // used when a track has no bpm in tracks.js

  // The camera arcs around this point during transitions. It's the middle of the
  // two rooms; the scenery planes are huge and would skew an automatic center.
  // Set to null to use the center of the whole model instead.
  arcCenter: new THREE.Vector3(2, 0, -2.5),
};

/**
 * Material name -> texture file (inside textureDir) for materials that have NO
 * texture inside Portfolio.glb. (Re-exporting from Blender with the textures
 * connected is the other way to fix these.) These 12 currently export without one:
 */
const materialTextureMap = {
  // 'Desk': 'desk.png',
  // 'Bookstore': 'bookstore.png',
  // 'Sky': 'sky.png',
  // 'Sky_back': 'sky_back.png',
  // 'Sky.001': 'sky.png',
  // 'Rain': 'rain.png',
  // 'Ground2': 'ground2.png',
  // 'Walking': 'walking.png',
  // 'Little and Big Asset': 'little_and_big.png',
  // 'BushAsset2': 'bush2.png',
  // 'BushAsset': 'bush.png',
  // 'Grasset-export': 'grass.png',
};

/**
 * Sprite sheets. Blender doesn't export animated texture offsets, so frame
 * stepping happens here. Keyed by MATERIAL name. The frame count is worked out
 * automatically from each mesh's UVs (a mesh showing 1/8 of the sheet = 8 frames).
 * Entries whose texture is missing are skipped until the texture exists.
 */
const spriteSheets = {
  'Sleep Anim':      { fps: 1 }, // 1 frame
  'Walking':         { fps: 6 }, // 6 frameyuijjkmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmms
  // `frames` is only needed if the mesh's UVs show the WHOLE sheet instead of one
  // frame; the mesh is then cropped to one frame at a time. Blender's duplicate
  // names ("Rain.001", "Rain.002"...) automatically use the entry for "Rain".
  'Rain':            { fps: 1, frames: 2 }, // 2 frames

  // 10 frames: index 0-1 = asleep on the desk, index 2-9 = listening.
  // Nothing playing -> loops the sleep frames. Music playing -> loops the listening
  // frames locked to the song's beat (bpm comes from tracks.js).
  'Music_Listening': {
    music: { sleep: [0, 1], sleepFps: 1.5, listen: [2, 3, 4, 5, 6, 7, 8, 9] },
  },
};

/**
 * One keyframe per page section, in the same order as the sections in
 * index.html (home, music, portfolio, contact).
 *
 * The rooms are a dollhouse cutaway that is open on the +X side, so the camera
 * sits on the +X side looking toward -X. These are starting points guessed from
 * the object positions: press D to fly around, then K to log a better one.
 */
const keyframes = [
  { position: new THREE.Vector3(3.6, 0.1, 0.5),   target: new THREE.Vector3(1.0, -0.1, 0.5) },   // Home      (bed)
  { position: new THREE.Vector3(3.3, 0.1, -4.72), target: new THREE.Vector3(1.5, 0.07, -4.72) }, // Music     (listening)
  { position: new THREE.Vector3(4.69, -0.44, -14.11), target: new THREE.Vector3(1.65, -0.53, -14.85) },  // Portfolio (desk)
  { position: new THREE.Vector3(1.34, 0.05, -6.31), target: new THREE.Vector3(0.47, -0.02, -6.53) },  // Contact   (bookstore)
];

/* ------------------------------------------------------------------ *
 * Scene / renderer / camera
 * ------------------------------------------------------------------ */
const scene = new THREE.Scene();
scene.background = new THREE.Color(CONFIG.backgroundColor);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.copy(keyframes[0].position);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.domElement.id = 'scene';
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enabled = false; // scroll drives the camera; debug mode turns this on
controls.target.copy(keyframes[0].target);
controls.update();

// Lights matter little with MeshBasicMaterial, but help if you mix in lit materials later
const light = new THREE.DirectionalLight(0xffffff, 5);
light.position.set(5, 5, 5);
scene.add(light);
scene.add(new THREE.AmbientLight(0xffffff, 2));

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ------------------------------------------------------------------ *
 * Model loading
 * ------------------------------------------------------------------ */
const loader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();
const clock = new THREE.Timer();
clock.connect(document); // pauses while the tab is hidden so animations don't jump
const modelCenter = new THREE.Vector3();
const sprites = []; // { tex, frames, frameW, uMin, fps }
let mixer = null;

function loadTexture(file) {
  const tex = textureLoader.load(CONFIG.textureDir + file);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false; // glTF convention
  // Pixel art: keep the hard pixels instead of smoothing them
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapNearestFilter;
  return tex;
}

/** Horizontal UV extent of a mesh, used to work out how many sheet frames it shows. */
function uRange(geometry) {
  const uv = geometry.attributes.uv;
  if (!uv) return null;
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i);
    if (u < min) min = u;
    if (u > max) max = u;
  }
  return { min, max };
}

/**
 * Swap a mesh's material for an unlit one so the textures read as "glowing".
 * Returns whether the mesh ended up with a texture.
 */
function applyEmissiveStyle(mesh) {
  const old = mesh.material;
  if (Array.isArray(old)) return true; // multi-material meshes: handle manually if you need them

  const file = materialTextureMap[old.name];
  let map = null;
  if (file) {
    map = loadTexture(file);
  } else if (old.emissiveMap || old.map) {
    // Clone so animating one sprite's offset can never affect another mesh
    map = (old.emissiveMap || old.map).clone();
    map.needsUpdate = true;
  }

  // Blender names duplicates "Rain.001" etc., so fall back to the base name
  const sheetKey = old.name in spriteSheets ? old.name : old.name.replace(/\.\d+$/, '');
  const sheet = spriteSheets[sheetKey];
  if (map && sheet) {
    const r = uRange(mesh.geometry);
    const span = r ? r.max - r.min : 0;
    const windowed = span > 0 && span < 0.999; // the UVs show one frame of the sheet
    const frames = windowed ? Math.round(1 / span) : sheet.frames ?? 0;
    if (frames > 1) {
      const frameW = 1 / frames;
      // Whole-sheet UVs: crop the texture to one frame with repeat; offset then picks the frame
      if (!windowed) map.repeat.x = frameW;
      const music = sheet.music;
      if (music && [...music.sleep, ...music.listen].some((f) => f >= frames)) {
        console.warn(`${old.name}: music frames go past the ${frames} frames in the sheet`);
      }
      sprites.push({
        key: sheetKey, name: old.name, tex: map, frames, frameW, uMin: windowed ? r.min : 0,
        fps: sheet.fps ?? 4, phase: sheet.phase ?? 0, music,
      });
    } else {
      console.warn(
        `${old.name}: listed in spriteSheets but its UVs show the whole sheet, so the frame ` +
        'count is unknown. Add frames: N to its entry.'
      );
    }
  }

  const cutout = CONFIG.cutoutAlpha;
  mesh.material = new THREE.MeshBasicMaterial({
    map,
    color: map ? 0xffffff : old.color,
    transparent: cutout ? false : old.transparent,
    alphaTest: cutout ? 0.5 : old.alphaTest,
    depthWrite: cutout ? true : old.depthWrite, // blended Blender materials need this OFF
    opacity: old.opacity,
    side: old.side,
    name: old.name,
  });
  old.dispose();
  return !!map;
}

function updateSprites(t) {
  const playing = isMusicPlaying();
  const bpm = musicState.bpm || CONFIG.fallbackBpm;

  for (const s of sprites) {
    let frame;
    if (s.music && playing) {
      // Locked to the song's own clock (not wall-clock time), so it stays on the
      // beat after seeking, pausing or skipping tracks.
      const beats = (musicTime() - musicState.beatOffset) * (bpm / 60);
      const n = s.music.listen.length;
      const step = Math.floor((beats / CONFIG.musicBeatsPerCycle) * n);
      frame = s.music.listen[((step % n) + n) % n];
    } else if (s.music) {
      const n = s.music.sleep.length;
      frame = s.music.sleep[Math.floor(t * s.music.sleepFps * CONFIG.spriteSpeed) % n];
    } else {
      frame = (Math.floor(t * s.fps * CONFIG.spriteSpeed) + s.phase) % s.frames;
    }
    s.tex.offset.x = frame * s.frameW - s.uMin;
  }
}

function onModelReady(root, animations = [], { placeholder = false } = {}) {
  scene.add(root);

  const untextured = [];
  if (CONFIG.useEmissiveStyle) {
    root.traverse((child) => {
      if (!child.isMesh) return;
      const hasTexture = applyEmissiveStyle(child);
      if (!hasTexture && !placeholder) untextured.push(child);
    });
  }

  if (untextured.length) {
    console.warn(
      `${untextured.length} mesh(es) have no texture in the model` +
      `${CONFIG.hideUntexturedMeshes ? ' and are hidden' : ''}. ` +
      'Re-export with textures, or add them to materialTextureMap:',
      untextured.map((m) => m.material.name)
    );
    if (CONFIG.hideUntexturedMeshes) untextured.forEach((m) => { m.visible = false; });
  }

  if (!placeholder && CONFIG.useEmissiveStyle) {
    const animated = new Set(sprites.map((s) => s.key));
    const missing = Object.keys(spriteSheets).filter((k) => !animated.has(k));
    console.info('Sprite sheets animating:', sprites.map((s) => `${s.name} (${s.frames} frames)`));
    if (missing.length) {
      console.warn('spriteSheets entries that matched nothing (not in the model, or no texture):', missing);
    }
  }

  if (CONFIG.arcCenter) {
    modelCenter.copy(CONFIG.arcCenter);
  } else {
    new THREE.Box3().setFromObject(root).getCenter(modelCenter);
  }

  // Play any animations baked into the model
  if (animations.length) {
    mixer = new THREE.AnimationMixer(root);
    mixer.timeScale = CONFIG.animationSpeed;
    animations.forEach((clip) => mixer.clipAction(clip).play());
  }
}

/** Stand-in scene so scrolling/camera moves can be built before the real model exists. */
function buildPlaceholder() {
  const group = new THREE.Group();

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshBasicMaterial({ color: 0x222222 })
  );
  floor.rotation.x = -Math.PI / 2;
  group.add(floor);
  group.add(new THREE.GridHelper(20, 20, 0x555555, 0x444444));

  const colors = [0xff7aa8, 0x7ad0ff, 0xffd37a, 0xa8ff7a];
  const spots = [[0, 1, 0], [3, 0.5, 2], [-3, 0.5, 2], [0, 0.5, -3]];
  spots.forEach(([x, y, z], i) => {
    const m = new THREE.Mesh(
      i === 0 ? new THREE.TorusKnotGeometry(0.7, 0.25, 128, 16) : new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: colors[i] })
    );
    m.position.set(x, y, z);
    group.add(m);
  });

  onModelReady(group, [], { placeholder: true });
}

if (CONFIG.modelPath) {
  document.body.classList.add('is-loading');
  loader.load(
    CONFIG.modelPath,
    (gltf) => {
      onModelReady(gltf.scene, gltf.animations);
      document.body.classList.remove('is-loading');
    },
    undefined,
    (err) => {
      console.warn(`Couldn't load ${CONFIG.modelPath} — showing placeholder.`, err);
      buildPlaceholder();
      document.body.classList.remove('is-loading');
    }
  );
} else {
  buildPlaceholder();
}

/* ------------------------------------------------------------------ *
 * Section tracking + camera transitions
 * ------------------------------------------------------------------ */
const sections = document.querySelectorAll('.snap-section');
let targetIndex = 0;

const transition = {
  active: false,
  fromPos: new THREE.Vector3(),
  toPos: new THREE.Vector3(),
  fromTarget: new THREE.Vector3(),
  toTarget: new THREE.Vector3(),
  startTime: 0,
};

function startTransition(index) {
  const kf = keyframes[index];
  if (!kf) return;
  transition.fromPos.copy(camera.position);
  transition.toPos.copy(kf.position);
  transition.fromTarget.copy(controls.target);
  transition.toTarget.copy(kf.target);
  transition.startTime = performance.now();
  transition.active = true;
}

const easeInOutQuad = (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);

/** Lerp between positions but bulge outward from the model so the move arcs around it. */
function arcPosition(from, to, t) {
  const base = new THREE.Vector3().lerpVectors(from, to, t);
  const outward = base.clone().sub(modelCenter);
  const bulge = Math.sin(Math.PI * t) * CONFIG.arcBulge;
  if (outward.lengthSq() > 0.0001) outward.setLength(outward.length() + bulge);
  return modelCenter.clone().add(outward);
}

function updateCameraTransition() {
  if (!transition.active) return;
  const t = Math.min((performance.now() - transition.startTime) / CONFIG.transitionMs, 1);
  const eased = easeInOutQuad(t);
  camera.position.copy(arcPosition(transition.fromPos, transition.toPos, eased));
  controls.target.lerpVectors(transition.fromTarget, transition.toTarget, eased);
  if (t >= 1) transition.active = false;
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const contents = entry.target.querySelectorAll('.content');
      if (entry.isIntersecting) {
        contents.forEach((c) => c.classList.add('active'));
        const newIndex = Array.from(sections).indexOf(entry.target);
        if (newIndex !== targetIndex && !debug) {
          targetIndex = newIndex;
          startTransition(targetIndex);
        } else {
          targetIndex = newIndex;
        }
      } else {
        contents.forEach((c) => c.classList.remove('active'));
      }
    });
  },
  { threshold: 0.5 }
);
sections.forEach((s) => observer.observe(s));

if (sections.length !== keyframes.length) {
  console.warn(`${sections.length} sections but ${keyframes.length} keyframes — they should match.`);
}

/* ------------------------------------------------------------------ *
 * Debug mode — free-fly the camera to find good keyframes
 *   D : toggle debug (orbit controls + coordinate readout)
 *   K : log the current camera as a keyframe line (also copies it)
 * ------------------------------------------------------------------ */
const coordsDisplay = document.getElementById('camera-coords');
const params = new URLSearchParams(location.search);
// On the live site the D key does nothing unless the URL has ?debug, so visitors can't stumble into it
const debugAllowed = ['localhost', '127.0.0.1'].includes(location.hostname) || params.has('debug');
let debug = debugAllowed && params.has('debug');

function setDebug(on) {
  debug = on;
  controls.enabled = on;
  document.body.classList.toggle('debug', on);
  coordsDisplay.hidden = !on;
  transition.active = false;

  // Leaving debug: snap back to the current section's keyframe
  if (!on && debugInitialized) startTransition(targetIndex);
}
let debugInitialized = false;
setDebug(debug);
debugInitialized = true;

const fmt = (v) => `${v.x.toFixed(2)}, ${v.y.toFixed(2)}, ${v.z.toFixed(2)}`;

window.addEventListener('keydown', (e) => {
  if (!debugAllowed) return;
  if (e.key === 'd' || e.key === 'D') setDebug(!debug);
  if ((e.key === 'k' || e.key === 'K') && debug) {
    const line = `{ position: new THREE.Vector3(${fmt(camera.position)}), target: new THREE.Vector3(${fmt(controls.target)}) },`;
    console.log(line);
    navigator.clipboard?.writeText(line).catch(() => {});
  }
});

/* ------------------------------------------------------------------ *
 * Render loop
 * ------------------------------------------------------------------ */
function animate() {
  requestAnimationFrame(animate);

  // THREE.Timer only advances when update() is called; without it getDelta() is
  // always 0 and none of the model's animations would play.
  clock.update();
  if (mixer) mixer.update(clock.getDelta());
  updateSprites(clock.getElapsed());

  updateCameraTransition();
  controls.update();
  renderer.render(scene, camera);

  if (debug) {
    coordsDisplay.textContent = `pos:    ${fmt(camera.position)}\ntarget: ${fmt(controls.target)}`;
  }
}
animate();