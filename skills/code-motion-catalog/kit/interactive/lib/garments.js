// Code-built garments for the shop demos: a symmetric 2D silhouette is extruded with a soft bevel, then puffed,
// folded or quilted on the CPU so it reads as cloth. Group origin = top of the hanger hook (for swinging).
import { THREE, clamp, smooth } from './core.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// right-half outlines from the neck centre down to the hem centre (x >= 0, y down from the hanger bar). Sleeves are
// separate lobes: down the outer edge, back up the inner edge to the armpit, then down the body side.
const OUTLINES = {
  dress: [[0, -0.4], [0.1, -0.33], [0.2, -0.27], [0.25, -0.36], [0.22, -0.62], [0.25, -0.9], [0.34, -1.35], [0.47, -1.8], [0.6, -2.18], [0.3, -2.24], [0, -2.25]],
  coat: [[0, -0.16], [0.12, -0.09], [0.3, -0.13], [0.47, -0.2], [0.57, -0.36], [0.62, -0.8], [0.64, -1.22], [0.5, -1.24], [0.48, -0.8], [0.45, -0.52], [0.41, -0.7], [0.42, -1.3], [0.47, -1.98], [0.25, -2.02], [0, -2.03]],
  jacket: [[0, -0.16], [0.12, -0.08], [0.3, -0.12], [0.46, -0.2], [0.57, -0.36], [0.61, -0.7], [0.62, -1.02], [0.5, -1.04], [0.48, -0.72], [0.45, -0.5], [0.42, -0.66], [0.43, -1.06], [0.22, -1.1], [0, -1.1]],
  puffer: [[0, -0.16], [0.12, -0.09], [0.32, -0.13], [0.5, -0.22], [0.62, -0.4], [0.66, -0.72], [0.66, -1.0], [0.52, -1.02], [0.5, -0.72], [0.47, -0.52], [0.45, -0.66], [0.46, -1.05], [0.22, -1.08], [0, -1.08]],
  tee: [[0, -0.16], [0.13, -0.1], [0.3, -0.14], [0.46, -0.21], [0.62, -0.46], [0.5, -0.56], [0.41, -0.44], [0.41, -0.98], [0.2, -1.0], [0, -1.0]],
};
const FABRIC = {
  dress: { roughness: 0.3, sheen: 1, sheenRoughness: 0.25, clearcoat: 0.2, clearcoatRoughness: 0.4, puff: 0.07, fold: 0.05 },
  coat: { roughness: 0.72, sheen: 0.35, sheenRoughness: 0.6, puff: 0.12, fold: 0.03 },
  jacket: { roughness: 0.5, sheen: 0.25, clearcoat: 0.25, clearcoatRoughness: 0.5, puff: 0.13, fold: 0.012 },
  puffer: { roughness: 0.38, sheen: 0.25, clearcoat: 0.5, clearcoatRoughness: 0.3, puff: 0.2, fold: 0 },
  tee: { roughness: 0.9, sheen: 0.7, sheenRoughness: 0.8, puff: 0.08, fold: 0.01 },
};

function silhouette(type) {
  const half = OUTLINES[type], pts = [...half.map(([x, y]) => new THREE.Vector2(x, y)), ...half.slice(1, -1).reverse().map(([x, y]) => new THREE.Vector2(-x, y))];
  const s = new THREE.Shape(); s.moveTo(pts[0].x, pts[0].y); s.splineThru([...pts.slice(1), pts[0]]); return s;
}

// split every cap triangle (both vertices' z at the cap) into 4, n times, so the puff below can bend it smoothly
function subdivideCaps(geo, n, zCap) {
  let p = geo.attributes.position.array;
  for (let k = 0; k < n; k++) {
    const out = [];
    for (let i = 0; i < p.length; i += 9) {
      const a = p.slice(i, i + 3), b = p.slice(i + 3, i + 6), c = p.slice(i + 6, i + 9);
      const cap = Math.abs(Math.abs(a[2]) - zCap) < 1e-4 && Math.abs(Math.abs(b[2]) - zCap) < 1e-4 && Math.abs(Math.abs(c[2]) - zCap) < 1e-4;
      if (!cap) { out.push(...a, ...b, ...c); continue; }
      const m = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, u[2]], ab = m(a, b), bc = m(b, c), ca = m(c, a);
      out.push(...a, ...ab, ...ca, ...ab, ...b, ...bc, ...ca, ...bc, ...c, ...ab, ...bc, ...ca);
    }
    p = new Float32Array(out);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g;
}

const cache = {};
function garmentGeometry(type) {
  if (cache[type]) return cache[type];
  const F = FABRIC[type], depth = 0.04, bev = 0.035;
  const shape = silhouette(type), outline = shape.getSpacedPoints(260);
  let geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: 0.012, bevelSegments: 3, curveSegments: 5 });
  geo.translate(0, 0, -depth / 2); geo = geo.toNonIndexed ? (geo.index ? geo.toNonIndexed() : geo) : geo;
  geo = subdivideCaps(geo, 3, depth / 2 + bev);
  geo = mergeVertices(geo, 1e-5);
  const p = geo.attributes.position, box = new THREE.Box3().setFromBufferAttribute(p), top = box.max.y, bot = box.min.y;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let dmin = 9; for (const o of outline) { const dx = o.x - x, dy = o.y - y, d = dx * dx + dy * dy; if (d < dmin) dmin = d; }
    const dist = Math.sqrt(dmin), down = clamp((top - y) / (top - bot)), side = Math.sign(z) || 1;
    let bulge = F.puff * Math.sqrt(clamp(dist / 0.22)) * (side > 0 ? 1 : 0.7);
    if (type === 'puffer') bulge *= 0.7 + 0.45 * Math.pow(Math.abs(Math.sin((y + 0.1) * 12.5)), 0.6);
    if (type === 'coat' || type === 'dress') bulge += F.fold * smooth(0.2, 1, down) * (Math.sin(x * 16 + 0.7) * 0.8 + Math.sin(x * 7.3 - 1) * 0.5) * clamp(dist / 0.08);
    else bulge += F.fold * Math.sin(y * 10 + x * 4) * clamp(dist / 0.08);
    p.setXYZ(i, x, y, z + side * bulge);
  }
  geo.computeVertexNormals();
  return (cache[type] = geo);
}

let hangerGeo = null;
function hangerGeometry() {
  if (hangerGeo) return hangerGeo;
  const bar = new THREE.CatmullRomCurve3([[-0.44, -0.2], [-0.25, -0.1], [0, -0.02], [0.25, -0.1], [0.44, -0.2]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const hook = new THREE.CatmullRomCurve3([[0, -0.02], [0, 0.08], [0.02, 0.15], [0.07, 0.17], [0.1, 0.13]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const a = new THREE.TubeGeometry(bar, 40, 0.024, 10), b = new THREE.TubeGeometry(hook, 20, 0.011, 8);
  hangerGeo = [a, b];
  return hangerGeo;
}

// garment({ type, color, hanger: 'wood' | 'black' | false }) -> Group (origin at hook top), userData.mat, .mesh, .height
export function garment({ type = 'jacket', color = '#888', hanger = 'wood', seed = 1 } = {}) {
  const g = new THREE.Group();
  const { puff, fold, ...fab } = FABRIC[type];
  const mat = new THREE.MeshPhysicalMaterial({ color, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.25), ...fab, envMapIntensity: 0.45, transparent: true });
  const mesh = new THREE.Mesh(garmentGeometry(type), mat); mesh.position.y = -0.17; g.add(mesh);
  const detail = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color).multiplyScalar(0.55), roughness: 0.5, transparent: true });
  const front = FABRIC[type].puff + 0.05;
  if (type === 'jacket' || type === 'puffer') {
    const zip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.88, 0.01), detail); zip.position.set(0, -0.72, front); g.add(zip);
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat); hood.scale.set(1.05, 0.75, 0.6); hood.position.set(0, -0.22, -0.06); hood.rotation.x = -0.25; g.add(hood);
  }
  if (type === 'coat') {
    for (const s of [-1, 1]) { const lap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 0.01), detail); lap.position.set(0.09 * s, -0.48, front + 0.01); lap.rotation.z = 0.35 * s; g.add(lap); }
    const belt = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.07, 0.36, 2, 0.03), detail); belt.position.set(0, -1.02, 0); g.add(belt);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 16), detail); b.rotation.x = Math.PI / 2; b.position.set(0.08, -0.68 - i * 0.26, front + 0.012); g.add(b); }
  }
  if (type === 'dress') {
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), mat); st.position.set(0.21 * s, -0.3, 0.01); st.rotation.z = -0.25 * s; g.add(st); }
  }
  if (hanger) {
    const hm = new THREE.MeshPhysicalMaterial({ color: hanger === 'wood' ? '#5a3a22' : '#1a1a1c', roughness: hanger === 'wood' ? 0.45 : 0.3, clearcoat: 0.6, transparent: true });
    const metal = new THREE.MeshStandardMaterial({ color: '#c9c9cc', metalness: 1, roughness: 0.25, transparent: true });
    const [a, b] = hangerGeometry(); const bar = new THREE.Mesh(a, hm); bar.position.y = -0.0; const hook = new THREE.Mesh(b, metal);
    const hg = new THREE.Group(); hg.add(bar, hook); hg.position.y = -0.17; g.add(hg);
  }
  g.userData = { mat, mesh, height: -OUTLINES[type].at(-1)[1] + 0.17, type, mats: [] };
  g.traverse((o) => { if (o.material) g.userData.mats.push(o.material); });
  return g;
}
// fade a whole garment (others step back when one is in focus)
export function setOpacity(g, a) {
  if (!g.userData.mats) { g.userData.mats = []; g.traverse((o) => { if (o.material) { o.material.transparent = true; g.userData.mats.push(o.material); } }); }
  for (const m of g.userData.mats) { m.opacity = a; m.depthWrite = a > 0.98; } }

// simple shoe: sole + upper + toe cap
export function shoe(color = '#c2702e', sole = '#efe9df') {
  const g = new THREE.Group();
  const up = new THREE.MeshPhysicalMaterial({ color, roughness: 0.6, sheen: 0.5 }), so = new THREE.MeshPhysicalMaterial({ color: sole, roughness: 0.7 });
  const s = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.08, 0.24, 3, 0.035), so); s.position.y = 0.04; g.add(s);
  const u = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.2, 0.22, 4, 0.09), up); u.position.set(-0.06, 0.17, 0); g.add(u);
  const t = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), up); t.scale.set(1.3, 0.75, 0.92); t.position.set(0.17, 0.12, 0); g.add(t);
  const c = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.14, 0.2, 3, 0.06), up); c.position.set(-0.16, 0.3, 0); g.add(c);
  return g;
}
export function cap(color = '#2e4a3a') {
  const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.85, sheen: 0.6 });
  const d = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m); g.add(d);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.015, 32, 1, false, -Math.PI / 2, Math.PI), m); b.scale.set(1, 1, 1.25); b.position.set(0, 0.005, 0.15); g.add(b);
  return g;
}
export function bag(color = '#7a4b2c') {
  const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.4 });
  const b = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.42, 0.2, 4, 0.06), m); b.position.y = 0.21; g.add(b);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 8, 32, Math.PI), m); h.position.y = 0.42; g.add(h);
  return g;
}
