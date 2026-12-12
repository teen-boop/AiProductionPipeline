/* Crowd: "one among many" in three.js. A field of grey line-drawn objects in rings, one hero in the middle in the
   accent colour with a glow; the camera flies from eye level over the crowd to a view from above as u goes 0..1.
   Any subject: pass your own builders (people, bottles, chairs, houses, trees, products, machines).

   import { createCrowd, THREE } from './crowd.js';
   const c = createCrowd(canvas, {
     accent:0xff6fa8, ink:0x0a0a0c, line:0xe8e6e0,
     build:(kit, rng, i) => Object3D,   // one crowd member, ~1 unit wide, standing on y=0 (default: assorted primitives)
     hero:(kit) => Object3D,            // the one that stands out (default: a crowd member made in the accent material)
     rings:9, firstRing:3, ringGap:2.2, slot:1.7, seed:7, heroScale:1.4,
     path:[[x,y,z], ...], look:[x,y,z]  // camera flight and target (default: eye level -> above)
   });
   c.resize(w, h, dpr); await Promise.race([c.warm(), timeout]); c.frame(u, seconds); c.dispose();
   kit: { THREE, box(w,h,d), cyl(rTop,rBottom,h), sphere(r), cone(r,h), torus(r,t), mesh(geometry, part) }
        part 'fill' (grey body with line edges), 'accent' (accent colour, no edges), 'light' (light body). */
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.min.js';
export { THREE };

const clamp01 = v => Math.min(1, Math.max(0, v)), span = (v, a, b) => clamp01((v - a) / (b - a)), smooth = t => t * t * (3 - 2 * t);
function seeded(seed) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

function defaultBuild(kit, rng) {
  const g = new THREE.Group(), k = Math.floor(rng() * 6);
  if (k === 0) { g.add(kit.mesh(kit.box(.8, .5, .8), 'fill').translateY(.25)); g.add(kit.mesh(kit.box(.6, .5, .6), 'fill').translateY(.75)); }
  else if (k === 1) g.add(kit.mesh(kit.cyl(.35, .4, 1.4), 'fill').translateY(.7));
  else if (k === 2) { g.add(kit.mesh(kit.box(.9, .7, .9), 'fill').translateY(.35)); g.add(kit.mesh(kit.cone(.45, .7), 'fill').translateY(1.05)); }
  else if (k === 3) { g.add(kit.mesh(kit.cyl(.08, .08, 1.2), 'fill').translateY(.6)); g.add(kit.mesh(kit.sphere(.35), 'fill').translateY(1.4)); }
  else if (k === 4) { const t = kit.mesh(kit.torus(.45, .12), 'fill'); t.position.y = .6; g.add(t); g.add(kit.mesh(kit.box(.9, .1, .5), 'fill').translateY(.05)); }
  else { g.add(kit.mesh(kit.box(.4, 1.6, .4), 'fill').translateY(.8)); g.add(kit.mesh(kit.box(1, .12, .4), 'fill').translateY(1.2)); }
  return g;
}

export function createCrowd(canvas, o = {}) {
  const ACC = o.accent ?? 0xff6fa8, INK = o.ink ?? 0x0a0a0c, LINE = o.line ?? 0xe8e6e0;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(INK); scene.fog = new THREE.Fog(INK, 10, 46);
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 200);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x222228, .7));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(6, 12, 8); scene.add(sun);

  const mats = {
    fill: new THREE.MeshStandardMaterial({ color: new THREE.Color(INK).lerp(new THREE.Color(0xffffff), .07), roughness: .9, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
    light: new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: .45, metalness: .1 }),
    accent: new THREE.MeshStandardMaterial({ color: ACC, roughness: .5, emissive: ACC, emissiveIntensity: .25 }),
    edge: new THREE.LineBasicMaterial({ color: LINE, transparent: true, opacity: .85, fog: true }),
  };
  const kit = {
    THREE, mats,
    box: (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl: (a, b, h) => new THREE.CylinderGeometry(a, b, h, 20),
    sphere: r => new THREE.SphereGeometry(r, 20, 14), cone: (r, h) => new THREE.ConeGeometry(r, h, 20), torus: (r, t) => new THREE.TorusGeometry(r, t, 10, 28),
    mesh: (geo, part = 'fill') => { const m = new THREE.Mesh(geo, mats[part] || part); if (part === 'fill') m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), mats.edge)); return m },
  };
  const rng = seeded(o.seed ?? 7), build = o.build || defaultBuild;
  const crowd = new THREE.Group(); scene.add(crowd);
  const rings = o.rings ?? 9, first = o.firstRing ?? 3, gap = o.ringGap ?? 2.2, slot = o.slot ?? 1.7;
  const members = [];
  for (let r = 0; r < rings; r++) {
    const R = first + r * gap, n = Math.floor(Math.PI * 2 * R / slot), off = rng() * Math.PI * 2;
    for (let j = 0; j < n; j++) {
      const a = off + j / n * Math.PI * 2 + (rng() - .5) * .15, m = build(kit, rng, members.length);
      m.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); m.rotation.y = rng() * Math.PI * 2;
      m.scale.setScalar(.9 + rng() * .25); m.userData.ph = rng() * 6.28; crowd.add(m); members.push(m);
    }
  }
  // the hero: default = a member rebuilt with every 'fill' material swapped for light + accent
  let hero = o.hero ? o.hero(kit) : null;
  if (!hero) { hero = build(kit, seeded(3), 0); let k = 0; hero.traverse(c => { if (c.isLineSegments) c.visible = false; if (c.isMesh) c.material = k++ % 2 ? mats.light : mats.accent }) }
  hero.scale.multiplyScalar(o.heroScale ?? 1.4); scene.add(hero);
  // soft glow under and around the hero
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c) })();
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: glowTex, color: ACC, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = .02; scene.add(glow);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(first + rings * gap + 6, 64), new THREE.MeshStandardMaterial({ color: INK, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);

  const path = new THREE.CatmullRomCurve3((o.path || [[0, 1, first + rings * gap + 2], [1.5, 1.2, (first + rings * gap) * .75], [6, 2.4, (first + rings * gap) * .45], [8, 6, 8], [4, 11, 3], [.2, 13, .4]]).map(p => new THREE.Vector3(...p)));
  const look = new THREE.Vector3(...(o.look || [0, .7, 0])), upTop = new THREE.Vector3(0, 0, -1), up = new THREE.Vector3();

  return {
    resize(w, h, dpr = 1) { renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix() },
    warm() { return renderer.compileAsync ? renderer.compileAsync(scene, camera) : Promise.resolve() },
    frame(u, t = 0) {
      u = clamp01(u); const e = smooth(u);
      camera.position.copy(path.getPoint(e));
      up.set(0, 1, 0).lerp(upTop, smooth(span(u, .7, 1))).normalize(); camera.up.copy(up); camera.lookAt(look);
      members.forEach(m => { m.rotation.z = Math.sin(t * .8 + m.userData.ph) * .015 });
      hero.rotation.y = t * .25;
      glow.material.opacity = .9 * smooth(span(u, .55, .9));
      mats.edge.opacity = .85 - .35 * smooth(span(u, .6, 1));
      renderer.render(scene, camera);
    },
    dispose() { renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss() },
  };
}
