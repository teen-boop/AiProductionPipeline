// Four shop interactions built on code garments: Lookbook (ghost type, hotspots, zoom loupe, drag to next look),
// Swap Rail (drag carousel), Virtual Store (camera tabs, hover lift, focus card), Rope Rail (swinging hangers, lift
// to focus). Names, products and prices are invented sample content.
import { THREE, makeCell, Spring, clamp, lerp, smooth, canvasTex, softShadow, glowTex, sfx, soundButton } from './lib/core.js';
import { garment, setOpacity, shoe, cap, bag } from './lib/garments.js';

const $ = (root, s) => root.querySelector(s);
function shopLights(scene, { key = 1.25, fill = 0.4, rim = 0.8 } = {}) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9b4aa, fill));
  const k = new THREE.DirectionalLight(0xfff6ea, key); k.position.set(-4, 6, 8); scene.add(k);
  const r = new THREE.DirectionalLight(0xdfe8ff, rim); r.position.set(5, 3, -6); scene.add(r);
  return { k, r };
}
const tmpV = new THREE.Vector3();
function toScreen(cell, v) { tmpV.copy(v).project(cell.camera); return [(tmpV.x * 0.5 + 0.5) * cell.el.clientWidth, (-tmpV.y * 0.5 + 0.5) * cell.el.clientHeight, tmpV.z]; }
function rootOf(o) { while (o && !o.userData.root) o = o.parent; return o; }
const money = (n) => '$' + n.toLocaleString('en-US');
function pressable(btn, fn) { btn.addEventListener('pointerdown', (e) => e.stopPropagation()); btn.addEventListener('click', (e) => { e.stopPropagation(); sfx.unlock(); fn(e); }); }

// ================================================================== 1. LOOKBOOK
const LOOKS = [
  { ghost: 'HALDEN × RUO', season: 'AW26', type: 'coat', color: '#1f1f22', items: [{ name: 'HR 07 Field Trench', price: 1240, at: [0.35, -0.55, 0.2] }, { name: 'HR 07 Belt', price: 180, at: [-0.3, -1.2, 0.25] }] },
  { ghost: 'MIRE × OSTA', season: 'SS27', type: 'puffer', color: '#4d5a40', items: [{ name: 'MO 03 Padded Parka', price: 960, at: [-0.4, -0.45, 0.3] }, { name: 'MO 03 Zip Pull', price: 40, at: [0.05, -0.9, 0.32] }] },
  { ghost: 'TOVE × KAI', season: 'AW27', type: 'coat', color: '#c4ad86', items: [{ name: 'TK 11 Sand Trench', price: 1380, at: [0.38, -0.7, 0.2] }, { name: 'TK 11 Horn Button', price: 25, at: [0.1, -0.95, 0.22] }] },
];
function buildLookbook(el) {
  const cell = makeCell(el, { fitWidth: 5.6, fitHeight: 4.1, exposure: 0.9 });
  const { scene, camera, renderer } = cell; shopLights(scene);
  const root = new THREE.Group(); root.position.y = 1.05; scene.add(root);
  const looks = LOOKS.map((L, i) => { const g = garment({ type: L.type, color: L.color, hanger: false }); g.userData.root = true; g.userData.i = i; g.scale.setScalar(L.type === 'puffer' ? 1.45 : 1.0); root.add(g); return g; });
  const sh = softShadow(1.2, 0.3, { radius: 0.15, blur: 0.15, opacity: 0.25 }); sh.position.set(0, -1.05, -0.4); sh.rotation.x = -1.2; scene.add(sh);
  const pos = new Spring(0, 60, 14), yaw = new Spring(0, 40, 9);
  let idx = 0, drag = null, total = 0;
  const ghost = $(el, '.ghost'), num = $(el, '.num b'), meta = $(el, '.meta'), toast = $(el, '.toast'), tot = $(el, '.total b'), zoomTag = $(el, '.zoomtag');
  const hots = $(el, '.hots');
  const setLook = (i) => {
    idx = clamp(i, 0, LOOKS.length - 1); pos.target = idx; const L = LOOKS[idx];
    ghost.classList.remove('in'); void ghost.offsetWidth; ghost.textContent = L.ghost; ghost.classList.add('in');
    num.textContent = String(idx + 1).padStart(2, '0'); meta.innerHTML = `${L.ghost.replace('×', '&times;')}<br><span>Season: ${L.season}</span>`;
    hots.innerHTML = ''; L.items.forEach((it) => { const b = document.createElement('button'); b.className = 'hot'; b.innerHTML = `<i></i><span>${it.name}<em>${money(it.price)}</em></span>`;
      pressable(b, () => { total += it.price; tot.textContent = money(total); toast.textContent = `Added  ${it.name}`; toast.classList.remove('show'); void toast.offsetWidth; toast.classList.add('show'); sfx.thock(260, 0.25); });
      b._at = new THREE.Vector3(...it.at); hots.appendChild(b); });
  };
  setLook(0);
  // zoom loupe: a second camera renders into a target shown on a round lens plane near the camera
  const rt = new THREE.WebGLRenderTarget(512, 512, { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace; // tone-mapped in the lens shader
  const zoomCam = new THREE.PerspectiveCamera(8, 1, 0.1, 100);
  const loupeMat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, toneMapped: true, uniforms: { uTex: { value: rt.texture }, uA: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D uTex; uniform float uA; varying vec2 vUv;
      void main(){ vec2 p = vUv - 0.5; float r = length(p); if (r > 0.5) discard;
        vec2 uv = 0.5 + p * (1.0 - 0.18 * r * r);
        vec3 c = texture2D(uTex, uv).rgb; c = mix(c, vec3(0.94), 0.0);
        float ring = smoothstep(0.455, 0.47, r) * (1.0 - smoothstep(0.49, 0.5, r));
        float shade = smoothstep(0.3, 0.47, r) * 0.18; c = c * (1.0 - shade) + vec3(1.6) * ring;
        c += vec3(1.0) * 0.12 * smoothstep(0.2, 0.0, length(p - vec2(-0.16, 0.18)));
        gl_FragColor = vec4(c, uA);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const loupe = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), loupeMat); loupe.renderOrder = 10; scene.add(loupe);
  const loupeA = new Spring(0, 200, 24); let hovering = false, lastHit = null;
  cell.onDown = () => { drag = { x: cell.pointer.x, p: pos.x }; };
  cell.onMove = () => { if (drag) { const dx = cell.pointer.x - drag.x; pos.target = clamp(drag.p - dx / (el.clientWidth * 0.5), -0.3, LOOKS.length - 0.7); el.style.cursor = 'grabbing'; } };
  cell.onUp = () => { if (!drag) return; const dx = cell.pointer.x - drag.x; drag = null; el.style.cursor = '';
    if (Math.abs(dx) > 50) { const n = idx + (dx < 0 ? 1 : -1); if (n !== idx && n >= 0 && n < LOOKS.length) { setLook(n); sfx.whoosh(dx < 0, 0.08, 0.4); } else pos.target = idx; } else pos.target = idx; };
  $(el, '.prev') && pressable($(el, '.prev'), () => { setLook(idx - 1); sfx.whoosh(false, 0.08, 0.4); });
  $(el, '.next') && pressable($(el, '.next'), () => { setLook(idx + 1); sfx.whoosh(true, 0.08, 0.4); });
  const fwd = new THREE.Vector3();
  cell.onFrame((dt, t) => {
    pos.step(dt); yaw.target = cell.pointer.inside ? cell.pointer.ndc.x * 0.35 : Math.sin(t * 0.4) * 0.15; yaw.step(dt);
    looks.forEach((g, i) => { const d = i - pos.x; g.position.set(d * 3.6, 0, -Math.abs(d) * 1.2); g.rotation.y = yaw.x + d * 0.6 + Math.sin(t * 0.8 + i) * 0.02; g.rotation.z = Math.sin(t * 1.1 + i) * 0.006; setOpacity(g, clamp(1.2 - Math.abs(d))); g.visible = Math.abs(d) < 1.3; });
    // hotspots follow their garment pieces
    const g = looks[idx];
    hots.querySelectorAll('.hot').forEach((b) => { const w = g.localToWorld(b._at.clone()); const [x, y] = toScreen(cell, w); b.style.transform = `translate(${x}px, ${y}px)`; b.style.opacity = clamp(1 - Math.abs(idx - pos.x) * 3); });
    // loupe
    const h = !drag && cell.pointer.inside ? cell.hit(looks) : null; hovering = !!h; if (h) lastHit = h.point.clone();
    loupeA.target = hovering ? 1 : 0; loupeA.step(dt); loupeMat.uniforms.uA.value = clamp(loupeA.x);
    if (loupeA.x > 0.01 && lastHit) {
      camera.getWorldDirection(fwd); const lp = cell.onPlane(2.2) || lastHit;
      loupe.position.copy(lp); loupe.quaternion.copy(camera.quaternion); loupe.scale.setScalar(0.95 * (0.7 + 0.3 * clamp(loupeA.x)));
      zoomCam.position.copy(camera.position); zoomCam.lookAt(lastHit); zoomCam.updateProjectionMatrix();
      loupe.visible = false; renderer.setRenderTarget(rt); renderer.setClearColor(new THREE.Color(getComputedStyle(el).backgroundColor), 1); renderer.clear(); renderer.render(scene, zoomCam); renderer.setRenderTarget(null); renderer.setClearColor(0x000000, 0);
      loupe.visible = true; const [x, y] = toScreen(cell, lp); zoomTag.style.transform = `translate(${x + 26}px, ${y + 18}px)`;
    } else loupe.visible = false;
    zoomTag.style.opacity = clamp(loupeA.x); el.style.cursor = drag ? 'grabbing' : hovering ? 'zoom-in' : 'grab';
  });
}

// ================================================================== 2. SWAP RAIL
const RAIL = [
  { name: 'Drift Shell', price: 196, type: 'jacket', color: '#8e9a92' },
  { name: 'Alpine Puffer', price: 238, type: 'puffer', color: '#8593a1' },
  { name: 'Harbor Parka', price: 284, type: 'jacket', color: '#2a3446' },
  { name: 'Ridge Fleece', price: 142, type: 'tee', color: '#6f8f6a' },
  { name: 'Cinder Puffer', price: 252, type: 'puffer', color: '#3a3a3e' },
  { name: 'Moss Anorak', price: 210, type: 'jacket', color: '#5d6a45' },
];
function buildRail(el) {
  const cell = makeCell(el, { fitWidth: 6.6, fitHeight: 3.6, exposure: 0.88 });
  const { scene, camera } = cell; shopLights(scene, { key: 1.2 });
  scene.fog = new THREE.Fog(new THREE.Color('#dfe6ec'), 12, 22);
  const items = RAIL.map((r, i) => { const g = garment({ type: r.type, color: r.color, hanger: false }); g.userData.root = true; g.userData.i = i; scene.add(g); return g; });
  const pos = new Spring(0, 70, 15), yaw = new Spring(0, 30, 8); let drag = null, idx = 0, vel = 0, lastX = 0;
  const title = $(el, '.ptitle'), price = $(el, '.pprice'), bar = $(el, '.bar'), barName = $(el, '.bar .bn'), barPrice = $(el, '.bar .bp'), add = $(el, '.bar button'), dots = $(el, '.dots');
  dots.innerHTML = RAIL.map(() => '<i></i>').join('');
  const show = (i) => { idx = i; const r = RAIL[i];
    title.classList.remove('in'); void title.offsetWidth; title.textContent = r.name; title.classList.add('in'); price.textContent = money(r.price) + '.00';
    const n = RAIL[(i + 1) % RAIL.length]; barName.textContent = r.name; barPrice.textContent = money(r.price); add.textContent = 'Add to cart'; add.classList.remove('done');
    dots.querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === i)); };
  show(0);
  pressable(add, () => { add.textContent = 'Added ✓'; add.classList.add('done'); sfx.thock(240, 0.25); });
  cell.onDown = () => { drag = { x: cell.pointer.x, p: pos.x }; lastX = cell.pointer.x; vel = 0; };
  cell.onMove = () => { if (!drag) return; const dx = cell.pointer.x - drag.x; vel = (cell.pointer.x - lastX); lastX = cell.pointer.x; pos.target = clamp(drag.p - dx / (el.clientWidth * 0.32), -0.4, RAIL.length - 0.6); };
  cell.onUp = () => { if (!drag) return; const moved = Math.abs(cell.pointer.x - drag.x) > 6; drag = null;
    let n = Math.round(pos.target - vel * 0.04); if (!moved) { const h = cell.hit(items); n = h ? rootOf(h.object).userData.i : idx; }
    n = clamp(n, 0, RAIL.length - 1); pos.target = n; if (n !== idx) { show(n); sfx.whoosh(n > idx, 0.08, 0.35); } };
  cell.onFrame((dt, t) => {
    const prev = Math.round(pos.x); pos.step(dt); if (Math.round(pos.x) !== prev) sfx.tick(2200, 0.08);
    yaw.target = (cell.pointer.inside ? cell.pointer.ndc.x * 0.5 : 0) + Math.sin(t * 0.5) * 0.12; yaw.step(dt);
    const hit = !drag && cell.pointer.inside ? cell.hit(items) : null; el.style.cursor = drag ? 'grabbing' : hit ? 'pointer' : 'grab';
    items.forEach((g, i) => {
      const d = i - pos.x, ad = Math.abs(d);
      const ox = camera.aspect < 1 ? 0 : 0.9, x = d >= 0 ? ox + d * 1.75 - Math.max(0, d - 1) * 0.35 : ox + d * 3.4;
      g.position.set(x, (camera.aspect < 1 ? 0.75 : 0.95) + 0.02 * Math.sin(t + i), -ad * 1.5 - (d > 0 ? 0.4 * smooth(0, 1, d) : 0));
      const s = 1.15 / (1 + ad * 0.25); g.scale.setScalar(s * (hit && rootOf(hit.object) === g && ad > 0.5 ? 1.05 : 1));
      g.rotation.y = d > 0.4 ? -0.35 : yaw.x * (1 - clamp(ad)); g.rotation.z = Math.sin(t * 0.9 + i) * 0.01;
      setOpacity(g, clamp(d < 0 ? 1 + d * 1.6 : 1.25 - (ad - 2.2))); g.visible = d > -0.9 && d < 3.6;
    });
  });
}

// ================================================================== 3. VIRTUAL STORE
const STORE_ITEMS = [
  { name: 'Glacier Quarter-Zip Fleece', price: 129, type: 'jacket', color: '#3f78b8' }, { name: 'Ember Shell', price: 189, type: 'jacket', color: '#d8692a' },
  { name: 'Pine Rain Jacket', price: 159, type: 'jacket', color: '#3f7a52' }, { name: 'Frost Shell', price: 169, type: 'jacket', color: '#eceef0' },
  { name: 'Night Down Puffer', price: 249, type: 'puffer', color: '#25324a' }, { name: 'Sky Windbreaker', price: 119, type: 'jacket', color: '#5c8fc6' },
  { name: 'Ember Anorak', price: 179, type: 'jacket', color: '#d26a2c' }, { name: 'Slate Puffer', price: 229, type: 'puffer', color: '#4a4f58' },
];
const SECTIONS = { Store: { p: [3, 2.4, 13], l: [3, 1.2, -1] }, Clothing: { p: [0, 2.0, 6.6], l: [0, 1.75, -1.5] }, Caps: { p: [-6.8, 1.5, 3.4], l: [-6.8, 1.4, -1.5] }, Bags: { p: [13, 1.0, 3.6], l: [13, 0.4, -1.5] }, Shoes: { p: [6.8, 1.0, 4.0], l: [6.8, 0.9, -1.5] } };
function buildStore(el) {
  const cell = makeCell(el, { fitWidth: 6, fitHeight: 3.4, exposure: 0.85 });
  const { scene, camera } = cell; shopLights(scene, { key: 1.4, fill: 0.55, rim: 0.5 });
  scene.fog = new THREE.Fog(new THREE.Color('#dcdde2'), 9, 30);
  const wallM = new THREE.MeshStandardMaterial({ color: '#e7e8ec', roughness: 0.95 }), floorM = new THREE.MeshStandardMaterial({ color: '#d4d5da', roughness: 0.6, metalness: 0 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), floorM); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.6; scene.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 12), wallM); wall.position.set(3, 4, -2.4); scene.add(wall);
  for (const x of [-3.4, 3.4, 10]) { const pil = new THREE.Mesh(new THREE.BoxGeometry(0.4, 12, 0.4), wallM); pil.position.set(x, 4, -2.2); scene.add(pil); }
  const pick = [], hov = new Map();
  // clothing rail
  const metal = new THREE.MeshStandardMaterial({ color: '#2a2a2e', metalness: 0.8, roughness: 0.3 });
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 6.2, 12), metal); rail.rotation.z = Math.PI / 2; rail.position.set(0, 2.3, -1.6); scene.add(rail);
  for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 8), metal); st.position.set(3.1 * s, 2.9, -1.6); scene.add(st); }
  const jackets = STORE_ITEMS.map((it, i) => { const g = garment({ type: it.type, color: it.color, hanger: 'black' }); g.userData = { ...g.userData, root: true, item: it, home: new THREE.Vector3(-2.66 + i * 0.76, 2.42, -1.6 + (i % 2) * 0.06), f: new Spring(0, 90, 16), h: new Spring(0, 160, 18), sw: 0, swv: 0 };
    g.scale.setScalar(0.84); g.rotation.y = 0; scene.add(g); pick.push(g); return g; });
  // shoes shelf
  const shelfM = new THREE.MeshStandardMaterial({ color: '#3a3a3e', metalness: 0.6, roughness: 0.35 });
  for (let r = 0; r < 4; r++) { const b = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 0.8), shelfM); b.position.set(6.8, r * 0.75 - 0.2, -1.8); scene.add(b); }
  for (const s of [-1, 1]) for (const z of [-2.15, -1.45]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.6, 0.04), shelfM); p.position.set(6.8 + 1.6 * s, 0.9, z); scene.add(p); }
  const shoeCols = ['#c2702e', '#e9e6df', '#5b7a9a', '#c2702e', '#6e8b74', '#3a3a3e'];
  shoeCols.forEach((c, i) => { const s = shoe(c); s.position.set(6.8 + (i % 2 ? 0.7 : -0.7), Math.floor(i / 2) * 0.75 - 0.18, -1.75); s.rotation.y = i % 2 ? -0.3 : 0.3; s.scale.setScalar(1.25);
    s.userData = { root: true, item: { name: ['Trail Runner', 'Cloud Low', 'Lake Hiker', 'Canyon Boot', 'Fern Trail', 'Basalt Mid'][i], price: 140 + i * 15 }, home: s.position.clone(), f: new Spring(0, 90, 16), h: new Spring(0, 160, 18), sw: 0, swv: 0, still: true }; scene.add(s); pick.push(s); });
  // caps wall
  ['#2e4a3a', '#c9a46a', '#1f2a44', '#b5482f', '#e6e2d8', '#4a4f58'].forEach((c, i) => { const k = cap(c); k.position.set(-7.8 + (i % 3) * 1.0, 1.0 + Math.floor(i / 3) * 0.8, -2.2); k.rotation.x = 0.5;
    k.userData = { root: true, item: { name: ['Field Cap', 'Sand Cap', 'Navy Cap', 'Rust Cap', 'Bone Cap', 'Slate Cap'][i], price: 38 + i * 2 }, home: k.position.clone(), f: new Spring(0, 90, 16), h: new Spring(0, 160, 18), sw: 0, swv: 0, still: true }; scene.add(k); pick.push(k); });
  // bags on a plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.6, 1.0), wallM); plinth.position.set(13, -0.3, -1.6); scene.add(plinth);
  ['#7a4b2c', '#1d1d20', '#b9a27c'].forEach((c, i) => { const b = bag(c); b.position.set(12 + i, 0, -1.6); b.rotation.y = -0.2 + i * 0.2; b.scale.setScalar(1.2);
    b.userData = { root: true, item: { name: ['Saddle Tote', 'Night Carry', 'Dune Bag'][i], price: 190 + i * 30 }, home: b.position.clone(), f: new Spring(0, 90, 16), h: new Spring(0, 160, 18), sw: 0, swv: 0, still: true }; scene.add(b); pick.push(b); });
  // logo on the wall
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.0), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(1024, 320, (c, w, h) => {
    c.fillStyle = '#16161a'; c.font = '400 150px "Archivo Black"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ALDER', w / 2, h * 0.55);
    c.beginPath(); c.moveTo(w / 2 - 120, 70); c.lineTo(w / 2 - 40, 10); c.lineTo(w / 2, 45); c.lineTo(w / 2 + 50, 0); c.lineTo(w / 2 + 130, 70); c.lineWidth = 14; c.strokeStyle = '#16161a'; c.stroke();
    c.font = '500 34px "Inter"'; c.letterSpacing = '18px'; c.fillText('VIRTUAL STORE', w / 2, h * 0.9); }) }));
  logo.position.set(0, 3.45, -2.35); scene.add(logo);
  document.fonts && document.fonts.ready.then(() => { const m = logo.material.map; m.ctx.clearRect(0, 0, 1024, 320); m.ctx.fillStyle = '#16161a'; m.ctx.font = '400 150px "Archivo Black"'; m.ctx.textAlign = 'center'; m.ctx.textBaseline = 'middle'; m.ctx.fillText('ALDER', 512, 176);
    m.ctx.beginPath(); m.ctx.moveTo(392, 70); m.ctx.lineTo(472, 10); m.ctx.lineTo(512, 45); m.ctx.lineTo(562, 0); m.ctx.lineTo(642, 70); m.ctx.lineWidth = 14; m.ctx.strokeStyle = '#16161a'; m.ctx.stroke();
    m.ctx.font = '500 34px "Inter"'; m.ctx.letterSpacing = '18px'; m.ctx.fillText('VIRTUAL STORE', 512, 288); m.needsUpdate = true; });

  const cp = [0, 1, 2, 3, 4, 5].map((k) => new Spring(0, 34, 11.7)); const setCam = (name, snap) => { const s = SECTIONS[name]; [...s.p, ...s.l].forEach((v, k) => { cp[k].target = v; if (snap) cp[k].set(v); }); };
  let section = 'Clothing'; setCam('Clothing', true);
  const tabs = $(el, '.tabs'); tabs.innerHTML = Object.keys(SECTIONS).map((n) => `<button data-s="${n}" class="${n === section ? 'on' : ''}">${n}</button>`).join('');
  tabs.querySelectorAll('button').forEach((b) => pressable(b, () => { if (focus) closeFocus(); section = b.dataset.s; setCam(section); tabs.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); sfx.whoosh(true, 0.07, 0.6); sfx.tick(2000, 0.12); }));
  const card = $(el, '.card'); let focus = null;
  const openFocus = (g) => { focus = g; const it = g.userData.item; card.querySelector('h4').textContent = it.name; card.querySelector('.cp').textContent = money(it.price); const ab = card.querySelector('.add'); ab.textContent = 'Add to bag'; ab.classList.remove('done'); card.classList.add('show'); el.classList.add('focus'); sfx.whoosh(true, 0.08, 0.5); };
  const closeFocus = () => { focus = null; card.classList.remove('show'); el.classList.remove('focus'); sfx.whoosh(false, 0.06, 0.4); };
  pressable(card.querySelector('.x'), closeFocus);
  card.querySelectorAll('.sizes button').forEach((b) => pressable(b, () => { card.querySelectorAll('.sizes button').forEach((x) => x.classList.toggle('on', x === b)); sfx.blip(700, 0.05); }));
  let qty = 1; const qv = card.querySelector('.qv'); card.querySelectorAll('.q').forEach((b) => pressable(b, () => { qty = clamp(qty + (+b.dataset.d), 1, 9); qv.textContent = qty; sfx.tick(2600, 0.1); }));
  pressable(card.querySelector('.add'), (e) => { e.currentTarget.textContent = 'Added ✓'; e.currentTarget.classList.add('done'); sfx.thock(240, 0.25); });
  cell.onUp = () => { const h = cell.hit(pick); if (h) { const g = rootOf(h.object); if (g !== focus) openFocus(g); } else if (focus) closeFocus(); };
  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), tgt = new THREE.Vector3(), lastNdc = new THREE.Vector2();
  cell.onFrame((dt, t) => {
    cp.forEach((s) => s.step(dt));
    const narrow = camera.aspect < 1, back = narrow ? 1.9 : 1;
    camera.position.set(cp[0].x, cp[1].x, cp[2].x); tgt.set(cp[3].x, cp[4].x, cp[5].x);
    camera.position.sub(tgt).multiplyScalar(back).add(tgt); camera.lookAt(tgt);
    camera.getWorldDirection(fwd); right.crossVectors(fwd, camera.up).normalize();
    const h = !focus && cell.pointer.inside ? cell.hit(pick) : null, hg = h && rootOf(h.object);
    const pv = cell.pointer.ndc.x - lastNdc.x; lastNdc.copy(cell.pointer.ndc);
    el.style.cursor = hg ? 'pointer' : '';
    scene.fog.near = lerp(9, 4, el.classList.contains('focus') ? 1 : 0) * back; scene.fog.far = 30 * back;
    pick.forEach((g) => { const u = g.userData; u.h.target = g === hg ? 1 : 0; u.f.target = g === focus ? 1 : 0; u.h.step(dt); u.f.step(dt);
      if (g === hg && !u.still) u.swv += pv * 9;
      u.swv += (-28 * u.sw - 2.8 * u.swv) * dt; u.sw += u.swv * dt;
      const f = clamp(u.f.x, 0, 1.1);
      const fp = tmpV.copy(camera.position).addScaledVector(fwd, narrow ? 6.5 : 4.6).addScaledVector(right, narrow ? 0 : -0.9).addScaledVector(camera.up, (u.still ? -0.25 : 0.7) + (narrow ? 0.6 : 0));
      g.position.lerpVectors(u.home, fp, f); g.position.z += 0.35 * u.h.x * (1 - f);
      g.rotation.z = u.sw * (1 - f); g.rotation.y = (u.ry ??= g.rotation.y) * (1 - f) + Math.sin(t * 0.8) * 0.1 * f;
      const base = (u.bs ??= g.scale.x); g.scale.setScalar(base * (1 + 0.06 * u.h.x) * lerp(1, u.still ? 1.7 : 1.25, f));
      setOpacity(g, focus && g !== focus ? 0.25 : 1);
    });
  });
}

// ================================================================== 4. ROPE RAIL
const ROPE = [['coat', '#1c1c1e', 'Onyx Wrap Coat', 1120], ['coat', '#e8dcc6', 'Ivory Trench', 980], ['dress', '#5a1820', 'Bordeaux Slip', 690], ['coat', '#8c7a66', 'Taupe Overcoat', 1040],
  ['dress', '#c9a46a', 'Gilt Satin Gown', 840], ['coat', '#151517', 'Midnight Blazer Dress', 760], ['dress', '#efe4d0', 'Pearl Silk Slip', 690], ['coat', '#9c8670', 'Camel Trench', 1060],
  ['dress', '#6e1a22', 'Claret Column', 720], ['coat', '#e2d6c0', 'Bone Duster', 940], ['dress', '#d1b27c', 'Champagne Bias Dress', 780], ['dress', '#25090c', 'Noir Slip', 650]];
function buildRope(el) {
  const cell = makeCell(el, { fitWidth: 9.6, fitHeight: 4.8, exposure: 0.9 });
  const { scene, camera } = cell; shopLights(scene, { key: 2.1, fill: 0.9 });
  const N = ROPE.length, X0 = -5.2, X1 = 5.2, a = 9, y0 = 1.25;
  const sag = (x) => y0 + (a * Math.cosh(x / a) - a * Math.cosh(X1 / a)) * 0.9;
  const pts = []; for (let i = 0; i <= 80; i++) { const x = lerp(X0 - 1.5, X1 + 1.5, i / 80); pts.push(new THREE.Vector3(x, sag(x), -0.05)); }
  const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.028, 10), new THREE.MeshPhysicalMaterial({ color: '#b39a72', roughness: 0.8, sheen: 0.8 })); scene.add(rope);
  const tagTex = (txt) => canvasTex(160, 80, (c, w, h) => { c.fillStyle = '#fbf8f2'; c.fillRect(8, 8, w - 16, h - 16); c.strokeStyle = '#c9c2b4'; c.lineWidth = 2; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#1a1a1a'; c.font = '600 30px "Inter"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 2); });
  const items = ROPE.map(([type, color, name, price], i) => {
    const g = garment({ type, color, hanger: 'wood' });
    const x = lerp(X0, X1, i / (N - 1)), home = new THREE.Vector3(x, sag(x) + 0.13, 0);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), new THREE.MeshBasicMaterial({ map: tagTex(money(price)), transparent: true })); tag.position.set(0.16, -0.36, 0.25); tag.rotation.z = -0.25; g.add(tag); g.userData.mats.push(tag.material);
    g.userData = { ...g.userData, root: true, i, name, price, home, th: 0, thv: 0, yaw: 0, yawv: 0, f: new Spring(0, 80, 15) };
    scene.add(g); return g; });
  const head = $(el, '.headline'), card = $(el, '.card'); let focus = null;
  const open = (g) => { focus = g; card.querySelector('h4').textContent = g.userData.name; card.querySelector('.cp').textContent = money(g.userData.price) + '.00'; const b = card.querySelector('.add'); b.textContent = 'Add to cart'; b.className = 'add'; card.classList.add('show'); el.classList.add('focus'); sfx.whoosh(true, 0.08, 0.6); };
  const close = () => { if (!focus) return; focus.userData.thv += 2.5; focus = null; card.classList.remove('show'); el.classList.remove('focus'); sfx.whoosh(false, 0.06, 0.5); };
  pressable(card.querySelector('.x'), close);
  card.querySelectorAll('.sizes button').forEach((b) => pressable(b, () => { card.querySelectorAll('.sizes button').forEach((x) => x.classList.toggle('on', x === b)); sfx.blip(700, 0.05); }));
  pressable(card.querySelector('.add'), (e) => { const b = e.currentTarget; if (b.classList.contains('busy')) return; b.classList.add('busy'); b.textContent = 'Adding…'; sfx.tick(1800, 0.12);
    setTimeout(() => { b.classList.remove('busy'); b.classList.add('done'); b.textContent = 'Added ✓'; sfx.thock(240, 0.25); }, 900); });
  cell.onUp = () => { const h = cell.hit(items); if (h) { const g = rootOf(h.object); if (g !== focus) open(g); } else close(); };
  const last = new THREE.Vector3(), cur = new THREE.Vector3(); let havePrev = false;
  cell.onFrame((dt, t) => {
    const p = cell.pointer.inside ? cell.onPlane(0) : null; let pvx = 0;
    if (p) { cur.copy(p); if (havePrev) pvx = (cur.x - last.x) / Math.max(dt, 1e-3); last.copy(cur); havePrev = true; } else havePrev = false;
    const hit = !focus && p ? cell.hit(items) : null; el.style.cursor = hit ? 'pointer' : '';
    const narrow = camera.aspect < 1;
    items.forEach((g) => { const u = g.userData;
      // pendulum: the pointer sweeping through a garment pushes it
      if (p && !focus && Math.abs(p.x - u.home.x) < 0.38 && p.y < u.home.y + 0.1 && p.y > u.home.y - 2.4) { u.thv += clamp(pvx, -12, 12) * 1.6 * dt; u.yawv += clamp(pvx, -12, 12) * 0.05; }
      u.thv += (-14 * Math.sin(u.th) - 1.6 * u.thv) * dt; u.th += u.thv * dt;
      u.yawv += (-10 * u.yaw - 1.8 * u.yawv) * dt; u.yaw += u.yawv * dt;
      u.f.target = g === focus ? 1 : 0; u.f.step(dt); const f = clamp(u.f.x, 0, 1.08);
      const s0 = 0.58, s1 = narrow ? 1.0 : 1.12;
      tmpV.set(narrow ? 0 : -1.9, narrow ? 2.3 : 1.95, 1.2);
      g.position.lerpVectors(u.home, tmpV, f); g.position.y += Math.sin(Math.PI * clamp(u.f.x)) * 0.5;
      g.scale.setScalar(lerp(s0, s1, f)); g.rotation.z = u.th * (1 - f); g.rotation.y = u.yaw * (1 - f) + Math.sin(t * 0.7) * 0.12 * f;
      setOpacity(g, focus && g !== focus ? 0.18 : 1);
      g.renderOrder = g === focus ? 5 : 0;
    });
    rope.material.opacity = focus ? 0.3 : 1; rope.material.transparent = true;
  });
}

const builders = { lookbook: buildLookbook, rail: buildRail, store: buildStore, rope: buildRope };
document.querySelectorAll('[data-shop]').forEach((el) => builders[el.dataset.shop](el));
soundButton(document.getElementById('sound'));
