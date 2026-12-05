// Shared runtime for the interactive demos: one WebGL renderer per cell, a single rAF loop that only renders visible
// cells, pointer + raycast helpers, springs, canvas textures, a code-built studio environment and synthesized sound.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export { THREE };

// ------------------------------------------------------------------ maths
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const rng = (seed) => {
  let a = (seed * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
export const hash = (x, y = 0, z = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123; return h - Math.floor(h); };

// Damped spring integrated on real dt (semi-implicit Euler with fixed substeps, stable on slow frames).
export class Spring {
  constructor(value = 0, stiffness = 170, damping = 18) { this.x = value; this.v = 0; this.target = value; this.k = stiffness; this.c = damping; }
  step(dt) {
    const n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n;
    for (let i = 0; i < n; i++) { const a = -this.k * (this.x - this.target) - this.c * this.v; this.v += a * h; this.x += this.v * h; }
    return this.x;
  }
  set(v) { this.x = this.target = v; this.v = 0; }
}

// ------------------------------------------------------------------ textures
export function canvasTex(w, h, draw, { nearest = false } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'); draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (nearest) { tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; }
  else tex.anisotropy = 8;
  tex.canvas2d = cv; tex.ctx = ctx;
  return tex;
}
// Soft contact shadow as a blurred rounded rect on a plane (cheaper and softer than shadow maps).
export function softShadow(w, h, { radius = 0.5, blur = 0.25, opacity = 0.35, color = '#000' } = {}) {
  const S = 256, pad = blur * 3, W = w + pad * 2, H = h + pad * 2, sx = S / W, sy = (S * H / W) / H;
  const tex = canvasTex(S, Math.round(S * H / W), (ctx, cw, ch) => {
    ctx.filter = `blur(${blur * sx}px)`; ctx.fillStyle = color;
    roundRectPath(ctx, pad * sx, pad * sy, w * sx, h * sy, Math.min(radius * sx, h * sy / 2)); ctx.fill();
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false }));
  m.renderOrder = -1;
  return m;
}
export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// Radial glow sprite texture (for additive halos instead of a bloom pass).
let glowTexCache = null;
export function glowTex() {
  if (glowTexCache) return glowTexCache;
  glowTexCache = canvasTex(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  });
  return glowTexCache;
}

// ------------------------------------------------------------------ shapes
// Rounded-rect / capsule THREE.Shape centred at 0 (r is clamped to h/2, so r >= h/2 gives a capsule).
export function roundedShape(w, h, r, path = new THREE.Shape()) {
  r = Math.min(r, h / 2, w / 2); const x = -w / 2, y = -h / 2;
  path.moveTo(x + r, y); path.lineTo(x + w - r, y); path.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  path.lineTo(x + w, y + h - r); path.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  path.lineTo(x + r, y + h); path.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(x, y + r); path.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return path;
}
// Planar UVs 0..1 across the shape's bounding box (ShapeGeometry/Extrude caps use raw xy otherwise).
export function planarUV(geo, w, h) {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / w + 0.5; uv[i * 2 + 1] = p.getY(i) / h + 0.5; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}
// A recess cut into a surface: a closed extruded solid drawn BackSide shows its inner walls and floor, i.e. a hole.
export function recess(w, h, r, depth, material) {
  const geo = new THREE.ExtrudeGeometry(roundedShape(w, h, r), { depth, bevelEnabled: false, curveSegments: 48 });
  geo.translate(0, 0, -depth);
  const m = new THREE.Mesh(geo, material); material.side = THREE.BackSide;
  return m;
}
// Surface plane with a rounded hole (so a recess can be seen through it).
export function surfaceWithHole(W, H, hw, hh, hr) {
  const outer = new THREE.Shape(); outer.moveTo(-W / 2, -H / 2); outer.lineTo(W / 2, -H / 2); outer.lineTo(W / 2, H / 2); outer.lineTo(-W / 2, H / 2); outer.closePath();
  if (hw) outer.holes.push(roundedShape(hw, hh, hr, new THREE.Path()));
  return new THREE.ShapeGeometry(outer, 48);
}

// "Flood" material: a lit standard material whose colour flips day -> night inside a growing, noisy circle in world
// space (the ink wave of the ferro slider; a plain crossfade when radius is huge).
export function floodMaterial(day, night, opts = {}) {
  const u = { uDay: { value: new THREE.Color(day) }, uNight: { value: new THREE.Color(night) }, uCenter: { value: new THREE.Vector2() },
    uRadius: { value: 0 }, uNoise: { value: opts.noise ?? 0 }, uMix: { value: 0 }, uTime: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ roughness: opts.roughness ?? 0.92, metalness: 0, envMapIntensity: opts.env ?? 0.35 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed,1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; uniform vec3 uDay, uNight; uniform vec2 uCenter; uniform float uRadius, uNoise, uMix, uTime;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }`)
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', `
        vec2 d = vWp.xy - uCenter; float ang = atan(d.y, d.x);
        float edge = uRadius + uNoise * (vn(vec2(ang*3.0, uTime*0.6))*0.9 + vn(vWp.xy*1.6 + uTime*0.3)*0.6 - 0.75) * min(uRadius, 3.0);
        float mask = max(uMix, smoothstep(edge + 0.04, edge - 0.04, length(d)));
        vec4 diffuseColor = vec4( mix(uDay, uNight, mask), opacity );`);
  };
  m.flood = u;
  return m;
}

// ------------------------------------------------------------------ cells
const cells = []; window.__cells = cells;
// ?capture = no rAF loop; a recorder steps frames with window.__tick(n, dt) so every frame is exact
const MANUAL = new URLSearchParams(location.search).has('capture');
let simT = 0;
window.__tick = (n = 1, dt = 1 / 60) => { for (let k = 0; k < n; k++) { simT += dt; for (const c of cells) { for (const f of c.updates) f(dt, simT); c.renderer.render(c.scene, c.camera); } } };
let last = performance.now(), started = false;
export function makeCell(el, { fov = 28, dist = 12, tilt = 0, exposure = 1.0, env = true, fitWidth = 6, fitHeight = 3.4 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.appendChild(renderer.domElement);
  renderer.domElement.className = 'gl';
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
  if (env) { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); }
  const cell = { el, renderer, scene, camera, visible: true, updates: [], dist, tilt, fitWidth, fitHeight,
    pointer: { ndc: new THREE.Vector2(-9, -9), inside: false, down: false, x: 0, y: 0 }, raycaster: new THREE.Raycaster() };
  cell.onFrame = (fn) => cell.updates.push(fn);
  cell.hit = (objs) => { cell.raycaster.setFromCamera(cell.pointer.ndc, camera); return cell.raycaster.intersectObjects(objs, true)[0] || null; };
  // pointer position on the z = zPlane world plane
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), tmp = new THREE.Vector3();
  cell.onPlane = (z = 0) => { plane.constant = -z; cell.raycaster.setFromCamera(cell.pointer.ndc, camera); return cell.raycaster.ray.intersectPlane(plane, tmp) ? tmp.clone() : null; };
  const resize = () => {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const t = Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const d = Math.max(cell.fitHeight / (2 * t), cell.fitWidth / (2 * t * camera.aspect));
    camera.position.set(0, -Math.sin(tilt) * d, Math.cos(tilt) * d); camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  };
  cell.resize = resize;
  new ResizeObserver(resize).observe(el); resize();
  new IntersectionObserver((e) => { cell.visible = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(el);
  const setP = (e) => { const r = el.getBoundingClientRect(); cell.pointer.x = e.clientX - r.left; cell.pointer.y = e.clientY - r.top;
    cell.pointer.ndc.set((cell.pointer.x / r.width) * 2 - 1, -(cell.pointer.y / r.height) * 2 + 1); };
  el.addEventListener('pointermove', (e) => { setP(e); cell.pointer.inside = true; cell.onMove && cell.onMove(e); });
  el.addEventListener('pointerdown', (e) => { setP(e); cell.pointer.down = true; sfx.unlock(); cell.onDown && cell.onDown(e); });
  window.addEventListener('pointerup', (e) => { if (!cell.pointer.down) return; setP(e); cell.pointer.down = false; cell.onUp && cell.onUp(e); });
  el.addEventListener('pointerleave', () => { if (!cell.pointer.down) { cell.pointer.inside = false; cell.pointer.ndc.set(-9, -9); } cell.onLeave && cell.onLeave(); });
  cells.push(cell);
  if (!started) { started = true; if (!MANUAL) requestAnimationFrame(loop); }
  return cell;
}
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
  for (const c of cells) { if (!c.visible) continue; for (const f of c.updates) f(dt, t); c.renderer.render(c.scene, c.camera); }
  requestAnimationFrame(loop);
}

// ------------------------------------------------------------------ sound (synthesized, silent until a click)
export const sfx = (() => {
  let ac = null, master = null, on = true;
  const unlock = () => { if (ac || !on) return; ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination); };
  const env = (node, t0, a, peak, d) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d); node.connect(g); g.connect(master); return g; };
  const noise = (dur) => { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; };
  const ok = () => ac && on;
  return {
    unlock, get on() { return on; }, set on(v) { on = v; if (v) unlock(); },
    // short mechanical tick; pitch shifts with the material
    tick(freq = 2400, vol = 0.25) { if (!ok()) return; const t = ac.currentTime, n = noise(0.04), f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 3; n.connect(f); env(f, t, 0.001, vol, 0.035); n.start(t); },
    thock(freq = 180, vol = 0.35) { if (!ok()) return; const t = ac.currentTime, o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(freq * 1.8, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.06); env(o, t, 0.002, vol, 0.12); o.start(t); o.stop(t + 0.2); this.tick(1600, vol * 0.5); },
    whoosh(up = true, vol = 0.12, dur = 0.45) { if (!ok()) return; const t = ac.currentTime, n = noise(dur), f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(up ? 400 : 1800, t); f.frequency.exponentialRampToValueAtTime(up ? 1800 : 400, t + dur); n.connect(f); env(f, t, dur * 0.4, vol, dur * 0.6); n.start(t); },
    glass(vol = 0.12) { if (!ok()) return; const t = ac.currentTime; [2093, 3136, 4186].forEach((fq, i) => { const o = ac.createOscillator(); o.frequency.value = fq * (1 + i * 0.003); env(o, t, 0.002, vol / (i + 1), 0.6); o.start(t); o.stop(t + 0.7); }); },
    blip(freq = 660, vol = 0.1) { if (!ok()) return; const t = ac.currentTime, o = ac.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(freq, t); o.frequency.setValueAtTime(freq * 1.5, t + 0.05); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2500; o.connect(f); env(f, t, 0.002, vol, 0.12); o.start(t); o.stop(t + 0.2); },
    goo(vol = 0.25) { if (!ok()) return; const t = ac.currentTime, o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(320, t + 0.08); o.frequency.exponentialRampToValueAtTime(70, t + 0.3); env(o, t, 0.01, vol, 0.3); o.start(t); o.stop(t + 0.4); },
  };
})();

// Sound on/off pill shared by the pages.
export function soundButton(el) {
  const draw = () => { el.textContent = sfx.on ? 'SOUND ON' : 'SOUND OFF'; el.classList.toggle('off', !sfx.on); };
  el.addEventListener('click', () => { sfx.on = !sfx.on; draw(); });
  draw();
}
