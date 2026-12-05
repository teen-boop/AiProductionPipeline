// Four 3D day/night toggles: Pixel Diorama (glass lens), Ferro Slider (ferrofluid blob + ink wave), Pixel Tile
// (scatter-morph icon), Bubble Bay (mosaic scene in a thick bezel). Each toggle owns its cell (page background included).
import { THREE, makeCell, Spring, clamp, lerp, smooth, easeInOut, rng, canvasTex, softShadow, roundedShape, planarUV,
  recess, surfaceWithHole, floodMaterial, glowTex, sfx, soundButton } from './lib/core.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const C = (c) => new THREE.Color(c);

// ------------------------------------------------------------------ shared toggle behaviour
// knob progress p (0 = left state, 1 = right state) on a spring; press and hover springs; click or drag to switch.
function toggleRig(cell, { x0, x1, z = 0, hitObjs, onSwitch, onArrive, onPress, stiffness = 120, damping = 15 }) {
  const rig = { state: false, p: new Spring(0, stiffness, damping), press: new Spring(0, 520, 30), hover: new Spring(0, 220, 22),
    theme: new Spring(0, 34, 11), dragging: false, pressing: false, startX: 0, arrived: true, vx: 0 };
  const setState = (s) => { if (s === rig.state) return; rig.state = s; rig.p.target = s ? 1 : 0; rig.arrived = false; onSwitch && onSwitch(s); };
  rig.setState = setState;
  cell.onDown = () => {
    if (!cell.hit(hitObjs)) return;
    rig.pressing = true; rig.dragging = false; const q = cell.onPlane(z); rig.startX = q ? q.x : 0; rig.press.target = 1; onPress && onPress();
  };
  cell.onMove = () => {
    const h = !!cell.hit(hitObjs); cell.el.style.cursor = h || rig.pressing ? (rig.dragging ? 'grabbing' : 'pointer') : '';
    rig.hover.target = h ? 1 : 0;
    if (!rig.pressing) return;
    const q = cell.onPlane(z); if (!q) return;
    if (Math.abs(q.x - rig.startX) > 0.12) rig.dragging = true;
    if (rig.dragging) rig.p.target = clamp((q.x - x0) / (x1 - x0), -0.04, 1.04);
  };
  cell.onUp = () => {
    if (!rig.pressing) return; rig.pressing = false; rig.press.target = 0;
    if (rig.dragging) { const s = rig.p.x > 0.5; if (s !== rig.state) setState(s); else rig.p.target = s ? 1 : 0; rig.dragging = false; }
    else setState(!rig.state);
  };
  cell.onLeave = () => { rig.hover.target = 0; };
  // keyboard: the cell is focusable, Space/Enter switches
  cell.el.tabIndex = 0;
  cell.el.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); sfx.unlock(); setState(!rig.state); } });
  rig.step = (dt) => {
    const prev = rig.p.x; rig.p.step(dt); rig.press.step(dt); rig.hover.step(dt);
    rig.vx = ((rig.p.x - prev) / Math.max(dt, 1e-4)) * (x1 - x0);
    const goal = rig.state ? 1 : 0;
    if (Math.abs(rig.p.x - goal) < 0.5 && !rig.dragging) rig.theme.target = goal;
    rig.theme.step(dt);
    if (!rig.arrived && Math.abs(rig.p.x - goal) < 0.03) { rig.arrived = true; onArrive && onArrive(rig.state); }
  };
  // knob x with the overshoot turned into squash instead of travel through the wall
  rig.knobX = () => lerp(x0, x1, clamp(rig.p.x, -0.015, 1.015));
  rig.squash = () => clamp(Math.abs(rig.p.x - clamp(rig.p.x)) * 4, 0, 0.25);
  return rig;
}

function studioLights(scene, { key = 2.2, fill = 0.6 } = {}) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8a90, fill); scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xffffff, key); dir.position.set(-3, 5, 7); scene.add(dir);
  return { hemi, dir };
}

// Pixel drawing helpers on a 2D context (one unit = one pixel).
function P(ctx) {
  const o = {
    p: (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); },
    r: (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
    circ: (cx, cy, rad, c) => { for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) if (x * x + y * y <= rad * rad + rad * 0.6) o.p(cx + x, cy + y, c); },
    dome: (cx, cy, rw, rh, c) => { for (let y = 0; y <= rh; y++) { const w = Math.round(rw * Math.sqrt(1 - Math.pow(y / rh, 2))); o.r(cx - w, cy - y, w * 2 + 1, 1, c); } },
    grad: (y0, y1, w, a, b, bands = 6) => { const A = C(a), B = C(b); for (let y = y0; y < y1; y++) { const t = Math.floor(((y - y0) / (y1 - y0)) * bands) / (bands - 1); o.r(0, y, w, 1, '#' + A.clone().lerp(B, t).getHexString()); } },
  };
  return o;
}

// ================================================================== 1. PIXEL DIORAMA
function pixelScene(ctx, w, h, night) {
  const d = P(ctx), R = rng(night ? 7 : 3);
  d.grad(0, h, w, night ? '#0b1230' : '#69b8ee', night ? '#20305e' : '#d4eefa', 7);
  if (night) {
    for (let i = 0; i < 70; i++) d.p(R() * w, R() * h * 0.7, R() < 0.3 ? '#fff6b0' : '#ffffff');
    for (const [x, y] of [[14, 8], [52, 5], [80, 15], [104, 6]]) { d.p(x, y, '#fff'); d.p(x - 1, y, '#aac'); d.p(x + 1, y, '#aac'); d.p(x, y - 1, '#aac'); d.p(x, y + 1, '#aac'); }
    d.circ(96, 11, 5, '#f5f0d2'); d.circ(98, 9, 4, '#20305e'); // crescent
  } else {
    d.circ(18, 11, 6, '#ffe58a'); d.circ(18, 11, 4, '#fff3c2');
    for (const [x, y, s] of [[56, 7, 1], [92, 13, 0.8]]) { d.r(x, y, 14 * s, 3, '#ffffff'); d.r(x + 3, y - 2, 7 * s, 2, '#ffffff'); d.r(x + 2, y + 3, 10 * s, 1, '#e6f3fb'); }
    for (let i = 0; i < 14; i++) d.p(30 + R() * 70, 10 + R() * 22, '#ffd36a');
  }
  const gy = h - 13;
  d.r(0, gy, w, h - gy, night ? '#3b2a22' : '#8a5a32');
  for (let x = 0; x < w; x++) { if ((x * 7) % 5 < 3) d.p(x, gy + 4 + ((x * 3) % 4), night ? '#2b1d17' : '#734a28'); }
  d.r(0, gy - 2, w, 3, night ? '#1f4a2c' : '#5bb63e');
  for (let x = 0; x < w; x += 2) d.p(x, gy - 3 - ((x * 5) % 3 === 0 ? 1 : 0), night ? '#2a5e38' : '#7fd456');
  // bushes and rocks
  for (const bx of [6, 104]) { d.dome(bx, gy - 1, 7, 6, night ? '#173d26' : '#3f9a35'); d.dome(bx + 2, gy - 3, 4, 3, night ? '#215434' : '#62c04a'); }
  d.dome(94, gy - 1, 5, 3, night ? '#4a4f5e' : '#9aa0a6'); d.dome(93, gy - 2, 3, 2, night ? '#5c6272' : '#c2c7cc');
  // big mushroom
  const mx = 36;
  d.r(mx - 3, gy - 18, 7, 17, night ? '#9fe7dc' : '#f4ecd6'); d.r(mx - 3, gy - 18, 2, 17, night ? '#7cc9bf' : '#ddd2b6');
  d.dome(mx, gy - 17, 13, 11, night ? '#2fd6b8' : '#d83a2e'); d.dome(mx, gy - 19, 10, 8, night ? '#5cf2d6' : '#ec5244');
  for (const [x, y] of [[-7, -21], [-1, -25], [5, -21], [-4, -18], [8, -18], [1, -19]]) { d.r(mx + x, gy + y, 2, 2, night ? '#d8fff6' : '#ffffff'); }
  // small mushrooms
  for (const sx of [22, 50, 56]) { d.r(sx, gy - 5, 2, 4, night ? '#9fe7dc' : '#f4ecd6'); d.dome(sx + 1, gy - 5, 3, 2, night ? '#45e8c8' : '#e04a3c'); }
  // stone lantern
  const lx = 74;
  d.r(lx - 4, gy - 3, 9, 2, night ? '#4c5262' : '#8d939b'); d.r(lx - 1, gy - 12, 3, 9, night ? '#5c6272' : '#a8adb3');
  d.r(lx - 4, gy - 18, 9, 6, night ? '#5c6272' : '#a8adb3'); d.r(lx - 2, gy - 17, 5, 4, night ? '#ffd36a' : '#5f646b');
  d.r(lx - 6, gy - 20, 13, 2, night ? '#4c5262' : '#8d939b'); d.r(lx - 1, gy - 22, 3, 2, night ? '#4c5262' : '#8d939b');
  // signpost planks
  d.r(84, gy - 10, 10, 3, night ? '#5a4030' : '#c08a52'); d.r(86, gy - 13, 9, 3, night ? '#4d3628' : '#a8743f'); d.r(88, gy - 8, 2, 7, night ? '#4d3628' : '#8a5a32');
}

function buildDiorama(el) {
  const W = 3.6, H = 1.6;
  const cell = makeCell(el, { fitWidth: W * 1.75, fitHeight: H * 2.6, tilt: 0.06 });
  const { scene } = cell;
  const L = studioLights(scene, { key: 2.4, fill: 0.7 });
  const bg = floodMaterial('#f2eee6', '#dde2ea'); const surf = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), bg); surf.position.z = -0.02; scene.add(surf);
  const sh = softShadow(W + 0.2, H + 0.2, { radius: H / 2, blur: 0.22, opacity: 0.32 }); sh.position.set(0, -0.14, -0.01); scene.add(sh);

  const res = [120, 53];
  const day = canvasTex(res[0], res[1], (c, w, h) => pixelScene(c, w, h, false), { nearest: true });
  const night = canvasTex(res[0], res[1], (c, w, h) => pixelScene(c, w, h, true), { nearest: true });
  const sceneMat = new THREE.ShaderMaterial({
    uniforms: { uDay: { value: day }, uNight: { value: night }, uProg: { value: 0 }, uRes: { value: new THREE.Vector2(...res) }, uSize: { value: new THREE.Vector2(W, H) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D uDay, uNight; uniform float uProg; uniform vec2 uRes, uSize; varying vec2 vUv;
      void main(){
        vec2 cc = floor(vUv * uRes); float h = fract(sin(dot(cc, vec2(12.9898,78.233))) * 43758.5453);
        float th = vUv.x * 0.62 + h * 0.38;
        float m = step(th, uProg * 1.08 - 0.02);
        vec3 c = mix(texture2D(uDay, vUv).rgb, texture2D(uNight, vUv).rgb, m);
        vec2 p = (vUv - 0.5) * uSize; float r = uSize.y * 0.5; vec2 q = vec2(max(abs(p.x) - (uSize.x * 0.5 - r), 0.0), p.y);
        float d = r - length(q);
        c *= mix(0.5, 1.0, smoothstep(0.0, 0.16, d));
        c += vec3(1.0) * 0.08 * smoothstep(0.0, 0.05, d) * (1.0 - smoothstep(0.05, 0.12, d)) * step(0.0, p.y);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const plane = new THREE.Mesh(planarUV(new THREE.ShapeGeometry(roundedShape(W, H, H / 2), 64), W, H), sceneMat);
  plane.position.z = 0.02; scene.add(plane);

  const ring = roundedShape(W + 0.14, H + 0.14, (H + 0.14) / 2); ring.holes.push(roundedShape(W, H, H / 2, new THREE.Path()));
  const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 6, curveSegments: 64 }),
    new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }));
  scene.add(rim);

  const R = 0.66;
  const lens = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshPhysicalMaterial({
    color: '#ffffff', metalness: 0, roughness: 0.03, transmission: 1, thickness: 1.5, ior: 1.42, clearcoat: 1, clearcoatRoughness: 0.02,
    attenuationColor: new THREE.Color('#eaf4ff'), attenuationDistance: 6, specularIntensity: 1, envMapIntensity: 1.4 }));
  scene.add(lens);
  const lensGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#bff7ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  lensGlow.scale.set(2.2, 2.2, 1); scene.add(lensGlow);

  // fireflies at night
  const ff = []; const fr = rng(11);
  for (let i = 0; i < 16; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: i % 3 ? '#e8ff8a' : '#7dffe0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.userData = { x: fr() * 2 - 1, y: fr() * 0.8 - 0.3, ph: fr() * 10, sp: 0.3 + fr() * 0.6 }; s.scale.setScalar(0.12); scene.add(s); ff.push(s);
  }
  const x0 = -(W / 2 - H / 2), x1 = W / 2 - H / 2;
  const rig = toggleRig(cell, { x0, x1, z: 0.3, hitObjs: [plane, lens, rim], onPress: () => sfx.tick(3200, 0.2),
    onSwitch: (s) => { sfx.whoosh(s); setLabel(el, s); }, onArrive: () => sfx.glass(0.1) });
  cell.onFrame((dt, t) => {
    rig.step(dt);
    const k = rig.p.x, th = clamp(rig.theme.x);
    sceneMat.uniforms.uProg.value = clamp(k);
    bg.flood.uMix.value = th;
    const sq = rig.squash(), sp = clamp(Math.abs(rig.vx) * 0.04, 0, 0.12);
    lens.position.set(rig.knobX(), 0, 0.3 + 0.08 * rig.hover.x - 0.07 * rig.press.x);
    lens.scale.set(1 + sp - sq, 1 - sp * 0.5 + sq * 0.5, 1).multiplyScalar(1 + 0.03 * rig.hover.x - 0.05 * rig.press.x);
    lensGlow.position.copy(lens.position); lensGlow.material.opacity = 0.22 * th;
    L.dir.intensity = lerp(2.4, 1.6, th); L.hemi.intensity = lerp(0.7, 0.45, th);
    ff.forEach((s) => { const u = s.userData; s.position.set((u.x + Math.sin(t * u.sp + u.ph) * 0.12) * (W / 2 - 0.3), u.y + Math.cos(t * u.sp * 1.3 + u.ph) * 0.12, 0.06);
      s.material.opacity = th * (0.5 + 0.5 * Math.sin(t * 3 + u.ph * 3)); });
  });
}

// ================================================================== 2. FERRO SLIDER
function buildFerro(el) {
  const W = 5.6, H = 1.05, D = 0.36, R = 0.43;
  const cell = makeCell(el, { fitWidth: W * 1.3, fitHeight: H * 4.2, tilt: 0.12 });
  const { scene } = cell;
  const L = studioLights(scene, { key: 2.6, fill: 0.75 });
  const DAY = ['#e6e6e8', '#d2d2d6'], NIGHT = ['#1b1626', '#120e1a'];
  const surfMat = floodMaterial(DAY[0], DAY[0], { noise: 1 }), wallMat = floodMaterial(DAY[1], DAY[1], { noise: 1, roughness: 0.85 });
  const surf = new THREE.Mesh(surfaceWithHole(60, 40, W, H, H / 2), surfMat); scene.add(surf);
  scene.add(recess(W, H, H / 2, D, wallMat));

  // neon fill: SDF capsule from the left end to the blob, with a soft halo, drawn on the groove floor
  const fillMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uEnd: { value: -W / 2 }, uR: { value: H / 2 - 0.03 }, uX0: { value: -W / 2 }, uA: { value: 0 }, uNight: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float uEnd, uR, uX0, uA, uNight; varying vec2 vP;
      void main(){
        float a = uX0 + uR, b = max(a, uEnd);
        vec2 q = vec2(vP.x - clamp(vP.x, a, b), vP.y); float d = length(q) - uR;
        float core = smoothstep(0.03, -0.03, d), halo = exp(-max(d, 0.0) * 5.0) * 0.55;
        vec3 col = mix(vec3(0.62,0.42,1.0), vec3(0.55,0.33,1.0), uNight);
        vec3 c = col * core * mix(0.75, 0.95, uNight) + col * halo * (0.35 + 0.5 * uNight) + vec3(1.0) * core * 0.12 * smoothstep(-0.25, -0.05, d);
        gl_FragColor = vec4(c * uA, 1.0);
      }` });
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.5, H + 1.5), fillMat); fill.position.z = -D + 0.005; scene.add(fill);
  const fillLight = new THREE.PointLight('#9a6bff', 0, 4, 1.5); scene.add(fillLight);

  // blob: smooth indexed sphere displaced on the CPU every frame (stretch, tail, wobble, magnetic spikes)
  const geo = mergeVertices(new THREE.IcosahedronGeometry(1, 28)); const pos = geo.attributes.position; const base = Float32Array.from(pos.array);
  const blob = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#040406', roughness: 0.07, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.8, sheen: 0, sheenColor: new THREE.Color('#9a6bff') }));
  scene.add(blob);
  const spikes = []; { const n = 34, ga = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i; const v = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r); if (v.z > -0.35 && v.y > -0.55) spikes.push(v); } }
  const sh = softShadow(R * 2, R * 1.2, { radius: R, blur: 0.12, opacity: 0.4 }); sh.position.z = -D + 0.01; scene.add(sh);

  // droplets left behind in the groove
  const drops = []; const dGeo = new THREE.SphereGeometry(1, 20, 14);
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(dGeo, new THREE.MeshPhysicalMaterial({ color: '#8f63ff', emissive: '#6d3cff', emissiveIntensity: 0.6, roughness: 0.1, clearcoat: 1 }));
    m.visible = false; m.userData = { s: 0, target: 0 }; scene.add(m); drops.push(m); }
  let dropT = 0, dropI = 0;

  // ink wave across the page on every switch
  const wave = { t: 9, from: DAY, to: NIGHT, cx: 0 };
  const startWave = (s, x) => { wave.from = s ? DAY : NIGHT; wave.to = s ? NIGHT : DAY; wave.t = 0; wave.cx = x;
    [surfMat, wallMat].forEach((m, i) => { m.flood.uDay.value.set(wave.from[i]); m.flood.uNight.value.set(wave.to[i]); m.flood.uMix.value = 0; m.flood.uCenter.value.set(x, 0); m.flood.uRadius.value = 0; }); };

  const x0 = -(W / 2 - H / 2) + 0.06, x1 = W / 2 - H / 2 - 0.1;
  const rig = toggleRig(cell, { x0, x1, z: 0, hitObjs: [blob, fill], stiffness: 70, damping: 13, onPress: () => sfx.goo(0.18),
    onSwitch: (s) => { sfx.whoosh(s, 0.1, 0.7); setLabel(el, s); }, onArrive: (s) => { sfx.goo(0.3); startWave(s, x1 * (s ? 1 : -1)); } });
  const v = new THREE.Vector3();
  cell.onFrame((dt, t) => {
    rig.step(dt);
    const th = clamp(rig.theme.x), x = rig.knobX(), vx = rig.vx;
    // wave
    wave.t += dt; const wr = easeInOut(clamp(wave.t / 1.1)) * 16;
    [surfMat, wallMat].forEach((m) => { m.flood.uRadius.value = wr; m.flood.uTime.value = t; });
    // fill
    fillMat.uniforms.uEnd.value = x; fillMat.uniforms.uA.value = smooth(0.0, 0.08, rig.p.x) * (0.8 + 0.2 * th); fillMat.uniforms.uNight.value = th;
    fillLight.position.set((x0 + x) / 2 - 0.5, 0, 0.2); fillLight.intensity = 1.1 * fillMat.uniforms.uA.value;
    // blob deform
    const s = clamp(Math.abs(vx) * 0.11, 0, 0.95), dir = Math.sign(vx) || 1, sq = rig.squash();
    const spike = th * (1 - s) * (1 - rig.press.x * 0.6) * (0.85 + 0.15 * Math.sin(t * 2));
    for (let i = 0; i < pos.count; i++) {
      const nx = base[i * 3], ny = base[i * 3 + 1], nz = base[i * 3 + 2];
      let r = 1 + 0.035 * Math.sin(nx * 5 + t * 3.1) * Math.sin(ny * 4 + t * 2.3) + 0.02 * Math.sin(nz * 7 - t * 4);
      if (spike > 0.01) { let acc = 0; for (const d of spikes) { const c = nx * d.x + ny * d.y + nz * d.z; if (c > 0.9) acc += Math.pow((c - 0.9) / 0.1, 3); } r += spike * 0.55 * Math.min(acc, 1.2); }
      v.set(nx * r, ny * r, nz * r);
      v.x *= 1 + s * 1.3 - sq; v.y *= 1 / Math.sqrt(1 + s * 1.3) + sq * 0.6 - rig.press.x * 0.1; v.z *= 1 / Math.sqrt(1 + s * 1.3) - rig.press.x * 0.15;
      const back = Math.max(0, -nx * dir); v.x -= dir * s * 0.6 * back * back; // tail drags behind the motion
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
    blob.scale.setScalar(R * (1 + 0.04 * rig.hover.x)); blob.position.set(x, 0, -D + R * 0.92 + 0.05 * rig.hover.x);
    blob.material.sheen = th * 0.3;
    sh.position.x = x; sh.scale.set(1 + s, 1, 1);
    // droplets: spawn behind a fast blob, get reabsorbed when it passes over them again
    dropT -= dt;
    if (Math.abs(vx) > 2.2 && dropT <= 0 && rig.p.x > 0.06 && rig.p.x < 0.94) {
      dropT = 0.07; const d = drops[dropI++ % drops.length]; d.visible = true;
      d.position.set(x - dir * R * (1.2 + s), (Math.sin(dropI * 2.7) * 0.22), -D + 0.06); d.userData.s = 0.01; d.userData.target = 0.035 + 0.03 * Math.abs(Math.sin(dropI * 1.7));
    }
    drops.forEach((d) => { if (!d.visible) return; const u = d.userData;
      if (Math.abs(d.position.x - x) < R * 0.9 || d.position.x > Math.max(x, x0) + 0.1 && rig.p.x < 0.5) u.target = 0;
      u.s = lerp(u.s, u.target, 1 - Math.exp(-dt * 12)); d.scale.setScalar(Math.max(u.s, 0.0001)); d.position.y += Math.sin(t * 2 + d.id) * 0.0006; if (u.target === 0 && u.s < 0.003) d.visible = false; });
    L.dir.intensity = lerp(2.6, 1.3, th); L.hemi.intensity = lerp(0.75, 0.35, th);
    el.classList.toggle('night', th > 0.5);
  });
}

// ================================================================== 3. PIXEL TILE
const MOON = ['....###....', '..#####....', '.#####.....', '.####......', '#####......', '#####......', '#####......', '.#####....#', '.#######.##', '..#######..', '....####...'];
const SUN = ['.....#.....', '.#.......#.', '...#####...', '..#######..', '..#######..', '#.#######.#', '..#######..', '..#######..', '...#####...', '.#.......#.', '.....#.....'];
function bitmap(rows) { const out = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') out.push([x - 5, 5 - y]); })); return out; }

function buildTile(el) {
  const W = 3.0, H = 1.7, D = 0.55, T = 1.42;
  const cell = makeCell(el, { fitWidth: W * 1.8, fitHeight: H * 2.8, tilt: 0.1 });
  const { scene } = cell;
  const L = studioLights(scene, { key: 2.2, fill: 0.6 });
  // theme 0 = left = night, 1 = right = day
  const surfMat = floodMaterial('#07080a', '#ebe7df'), wallMat = floodMaterial('#020203', '#d6d1c7', { roughness: 0.8 });
  scene.add(new THREE.Mesh(surfaceWithHole(60, 40, W, H, 0.5), surfMat)); scene.add(recess(W, H, 0.5, D, wallMat));
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(T * 1.7, T * 1.7), new THREE.MeshBasicMaterial({ map: glowTex(), color: '#56c6ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 }));
  glow.position.z = -D + 0.01; scene.add(glow);
  const tileMat = new THREE.MeshPhysicalMaterial({ color: '#8b93a2', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15, sheen: 0.4, sheenColor: new THREE.Color('#cfe8ff'), envMapIntensity: 1.1 });
  const tile = new THREE.Mesh(new RoundedBoxGeometry(T, T, 0.42, 8, 0.26), tileMat); scene.add(tile);
  const rimLight = new THREE.PointLight('#56c6ff', 2, 2.5, 1.5); scene.add(rimLight);
  const sh = softShadow(T, T, { radius: 0.3, blur: 0.12, opacity: 0.5 }); sh.position.z = -D + 0.005; scene.add(sh);

  const A = bitmap(MOON), B = bitmap(SUN); const ang = ([x, y]) => Math.atan2(y, x); A.sort((a, b) => ang(a) - ang(b)); B.sort((a, b) => ang(a) - ang(b));
  const N = Math.max(A.length, B.length), ps = 0.074;
  const pix = new THREE.InstancedMesh(new THREE.BoxGeometry(ps * 0.86, ps * 0.86, 0.03), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.25, roughness: 0.4 }), N);
  scene.add(pix);
  const R = rng(5), jit = Array.from({ length: N }, () => ({ dx: (R() - 0.5) * 1.6, dy: (R() - 0.5) * 1.6, dz: 0.2 + R() * 0.5, rx: (R() - 0.5) * 8, ry: (R() - 0.5) * 8, delay: R() * 0.25 }));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pv = new THREE.Vector3(), sc = new THREE.Vector3();

  const x0 = -(W / 2 - T / 2 - 0.08), x1 = -x0;
  const rig = toggleRig(cell, { x0, x1, z: 0, hitObjs: [tile], stiffness: 150, damping: 17, onPress: () => sfx.tick(1800, 0.3),
    onSwitch: (s) => { sfx.whoosh(s, 0.08, 0.35); setLabel(el, s); }, onArrive: (s) => { sfx.thock(s ? 220 : 160, 0.3); sfx.blip(s ? 880 : 520, 0.06); } });
  const cN = C('#6c7484'), cD = C('#f7f4ee'), gN = C('#56c6ff'), gD = C('#ffc27a'), iconN = C('#f4f7ff'), iconD = C('#2f3136');
  cell.onFrame((dt, t) => {
    rig.step(dt);
    const th = clamp(rig.theme.x), x = rig.knobX(), sq = rig.squash();
    surfMat.flood.uMix.value = th; wallMat.flood.uMix.value = th;
    const z = -D + 0.21 + 0.1 * rig.hover.x - 0.08 * rig.press.x + 0.18;
    tile.position.set(x, 0, z); tile.rotation.y = clamp(rig.vx * 0.03, -0.25, 0.25); tile.rotation.x = 0.06 * rig.hover.x;
    tile.scale.set(1 - sq, 1 + sq * 0.5, 1 - 0.06 * rig.press.x);
    tileMat.color.copy(cN).lerp(cD, th); tileMat.roughness = lerp(0.28, 0.45, th);
    glow.material.color.copy(gN).lerp(gD, th); glow.position.set(x, lerp(-0.42, 0.42, th), -D + 0.01); glow.material.opacity = 0.75 + 0.15 * rig.hover.x;
    rimLight.color.copy(glow.material.color); rimLight.position.set(x, lerp(-0.9, 0.9, th), -0.1); rimLight.intensity = 2.2;
    sh.position.x = x;
    pix.material.color.copy(iconN).lerp(iconD, th); pix.material.emissive.copy(iconN).multiplyScalar(lerp(0.35, 0, th));
    const m = smooth(0.05, 0.95, clamp(rig.p.x)), top = z + 0.21 * tile.scale.z + 0.018;
    for (let i = 0; i < N; i++) {
      const a = A[i % A.length], b = B[i % B.length], j = jit[i];
      const u = smooth(0, 1, m * (1 + j.delay) - j.delay); const arc = Math.sin(Math.PI * u);
      pv.set(x + lerp(a[0], b[0], u) * ps + j.dx * arc * 0.45, lerp(a[1], b[1], u) * ps + j.dy * arc * 0.45, top + j.dz * arc);
      e.set(j.rx * arc, j.ry * arc, 0); q.setFromEuler(e); sc.setScalar(1 - 0.3 * arc); m4.compose(pv, q, sc); pix.setMatrixAt(i, m4);
    }
    pix.instanceMatrix.needsUpdate = true;
    L.dir.intensity = lerp(1.1, 2.4, th); L.hemi.intensity = lerp(0.25, 0.75, th);
    el.classList.toggle('night', th < 0.5);
  });
}

// ================================================================== 4. BUBBLE BAY
const PAL = {
  day: { top: '#5cb2ea', bot: '#c6e8f8', sea: '#2d7cc2', hi: '#9ad6f6', sand: '#e4c78e', land: '#c49558', grass: '#55a23c', tree: '#3e8c36', trunk: '#6b4423', red: '#d8342c', white: '#f4f1ea', house: '#22386c', roof: '#2f52a6', win: '#9ad6f6', sun: '#ffd34d', cloud: '#ffffff', boat: '#b8352a' },
  dusk: { top: '#3c3170', bot: '#f59a6a', sea: '#6b4f90', hi: '#f6ad80', sand: '#c88d6c', land: '#9a6a52', grass: '#4d6b3a', tree: '#3c5a34', trunk: '#4a3024', red: '#b8342e', white: '#f2d8c8', house: '#2a2c58', roof: '#3a3c7a', win: '#ffd28a', sun: '#ffb15a', cloud: '#f8c6b0', boat: '#9a2f2a' },
  night: { top: '#0b1130', bot: '#24305c', sea: '#131c44', hi: '#3c4f92', sand: '#463e58', land: '#3a3248', grass: '#223a34', tree: '#1c3330', trunk: '#2a2028', red: '#6e2a3a', white: '#9aa0be', house: '#151b3c', roof: '#1f2a5a', win: '#ffd56e', sun: '#f2eed8', cloud: '#3a4470', boat: '#4a2a3a' },
};
function mosaicScene(pal, night) {
  const w = 96, h = 38, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const ctx = cv.getContext('2d'), d = P(ctx), R = rng(night ? 9 : 4);
  d.grad(0, 22, w, pal.top, pal.bot, 6);
  if (night) { for (let i = 0; i < 40; i++) d.p(R() * w, R() * 20, '#ffffff'); d.circ(52, 7, 3, pal.sun); }
  else { d.circ(48, pal === PAL.dusk ? 19 : 7, 4, pal.sun); for (const [x, y] of [[62, 5], [74, 9]]) { d.r(x, y, 9, 2, pal.cloud); d.r(x + 2, y - 1, 5, 1, pal.cloud); } }
  d.r(0, 22, w, 9, pal.sea); for (let i = 0; i < 26; i++) d.r(R() * w, 23 + R() * 7, 2 + R() * 3, 1, pal.hi);
  if (pal === PAL.dusk) for (let y = 22; y < 31; y++) d.r(44 + (y % 2), y, 8 - (y % 3), 1, pal.hi);
  d.r(0, 31, w, 7, pal.sand); d.r(60, 26, 36, 12, pal.land); d.r(60, 25, 36, 2, pal.grass);
  // lighthouse
  for (let y = 0; y < 18; y++) d.r(10, 13 + y, 7, 1, Math.floor(y / 3) % 2 ? pal.white : pal.red);
  d.r(9, 10, 9, 3, '#2b2b33'); d.r(11, 10, 5, 2, night ? '#ffe9a0' : '#cfe8f5'); d.r(10, 8, 7, 2, pal.red); d.r(12, 7, 3, 1, pal.red);
  if (night) { for (let i = 0; i < 22; i++) d.r(18 + i, 10 - i * 0.12, 1, 1 + i * 0.1, 'rgba(255,233,160,0.55)'); }
  // house
  d.r(19, 22, 13, 9, pal.house); for (let i = 0; i < 6; i++) d.r(18 + i, 21 - i, 15 - i * 2, 1, pal.roof); d.r(22, 25, 3, 3, pal.win); d.r(27, 25, 3, 3, pal.win);
  // boat
  d.r(40, 27, 9, 2, pal.boat); d.r(41, 29, 7, 1, pal.boat); for (let i = 0; i < 7; i++) d.r(44 - Math.floor(i / 2), 26 - i, 1 + Math.floor(i / 2), 1, pal.white); d.r(44, 19, 1, 8, pal.trunk);
  // tree and bench
  d.r(74, 16, 2, 10, pal.trunk); d.r(73, 18, 1, 2, pal.trunk); d.dome(75, 15, 10, 4, pal.tree); d.dome(73, 13, 6, 2, pal.grass);
  d.r(84, 22, 6, 1, pal.trunk); d.r(84, 23, 1, 2, pal.trunk); d.r(89, 23, 1, 2, pal.trunk); d.r(84, 20, 6, 1, pal.trunk);
  // tile it: each pixel becomes a glossy square tile with grout
  const S = 12, out = document.createElement('canvas'); out.width = w * S; out.height = h * S; const o = out.getContext('2d'); const img = ctx.getImageData(0, 0, w, h).data;
  o.fillStyle = night ? '#1a1828' : '#d9cfbd'; o.fillRect(0, 0, out.width, out.height);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = (y * w + x) * 4, j = 0.9 + R() * 0.16; const r = Math.min(255, img[k] * j), g = Math.min(255, img[k + 1] * j), b = Math.min(255, img[k + 2] * j);
    o.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`; o.fillRect(x * S + 1, y * S + 1, S - 2, S - 2);
    o.fillStyle = 'rgba(255,255,255,0.18)'; o.fillRect(x * S + 1, y * S + 1, S - 2, 2); o.fillStyle = 'rgba(0,0,0,0.12)'; o.fillRect(x * S + 1, y * S + S - 3, S - 2, 2);
  }
  const tex = new THREE.CanvasTexture(out); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}

function buildBubble(el) {
  const W = 3.8, H = 1.5, B = 0.26;
  const cell = makeCell(el, { fitWidth: W * 1.6, fitHeight: H * 2.9, tilt: 0.12 });
  const { scene } = cell;
  const L = studioLights(scene, { key: 2.3, fill: 0.7 });
  const bg = floodMaterial('#efe9dc', '#272938'); const surf = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), bg); surf.position.z = -0.3; scene.add(surf);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.7, H * 3), new THREE.MeshBasicMaterial({ map: glowTex(), color: '#ff9a4a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
  halo.position.z = -0.29; scene.add(halo);
  const sh = softShadow(W + B * 2, H + B * 2, { radius: H, blur: 0.3, opacity: 0.35 }); sh.position.set(0, -0.2, -0.29); scene.add(sh);

  const tex = [mosaicScene(PAL.day, false), mosaicScene(PAL.dusk, false), mosaicScene(PAL.night, true)];
  const sceneMat = new THREE.ShaderMaterial({
    uniforms: { uA: { value: tex[0] }, uB: { value: tex[1] }, uC: { value: tex[2] }, uProg: { value: 0 }, uSize: { value: new THREE.Vector2(W, H) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D uA, uB, uC; uniform float uProg; uniform vec2 uSize; varying vec2 vUv;
      void main(){
        vec2 cc = floor(vUv * vec2(96.0, 38.0)); float h = fract(sin(dot(cc, vec2(12.9898,78.233))) * 43758.5453);
        float p = clamp(uProg * 1.25 - h * 0.25, 0.0, 1.0) * 2.0;
        vec3 a = texture2D(uA, vUv).rgb, b = texture2D(uB, vUv).rgb, c = texture2D(uC, vUv).rgb;
        vec3 col = p < 1.0 ? mix(a, b, smoothstep(0.0, 1.0, p)) : mix(b, c, smoothstep(1.0, 2.0, p));
        vec2 q0 = (vUv - 0.5) * uSize; float r = uSize.y * 0.5; vec2 q = vec2(max(abs(q0.x) - (uSize.x * 0.5 - r), 0.0), q0.y);
        float d = r - length(q); col *= mix(0.45, 1.0, smoothstep(0.0, 0.2, d));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }` });
  const plane = new THREE.Mesh(planarUV(new THREE.ShapeGeometry(roundedShape(W, H, H / 2), 64), W, H), sceneMat); plane.position.z = -0.12; scene.add(plane);
  const ring = roundedShape(W + B * 2, H + B * 2, (H + B * 2) / 2); ring.holes.push(roundedShape(W, H, H / 2, new THREE.Path()));
  const bezelMat = new THREE.MeshPhysicalMaterial({ color: '#e6d9bf', roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2, sheen: 0.3, sheenColor: new THREE.Color('#fff4e0') });
  const bezel = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.1, bevelSegments: 10, curveSegments: 72 }), bezelMat);
  bezel.position.z = -0.12; scene.add(bezel);

  const R = H / 2 - 0.1;
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshPhysicalMaterial({
    color: '#ffffff', roughness: 0.02, transmission: 1, thickness: 0.9, ior: 1.33, clearcoat: 1, iridescence: 0.7, iridescenceIOR: 1.3, iridescenceThicknessMinimum: 200, iridescenceThicknessMaximum: 600,
    attenuationColor: new THREE.Color('#ffe6ea'), attenuationDistance: 5, envMapIntensity: 1.5 }));
  scene.add(bubble);
  const x0 = -(W / 2 - H / 2), x1 = -x0;
  const rig = toggleRig(cell, { x0, x1, z: 0.2, hitObjs: [plane, bubble, bezel], stiffness: 90, damping: 13, onPress: () => sfx.tick(2600, 0.2),
    onSwitch: (s) => { sfx.whoosh(s, 0.1, 0.6); setLabel(el, s); }, onArrive: () => sfx.glass(0.12) });
  const bD = C('#e6d9bf'), bN = C('#cbbd9f');
  cell.onFrame((dt) => {
    rig.step(dt);
    const th = clamp(rig.theme.x), sq = rig.squash(), sp = clamp(Math.abs(rig.vx) * 0.03, 0, 0.08);
    sceneMat.uniforms.uProg.value = clamp(rig.p.x);
    bg.flood.uMix.value = th; halo.material.opacity = 0.45 * th; bezelMat.color.copy(bD).lerp(bN, th);
    bubble.position.set(rig.knobX(), 0, 0.12 + 0.07 * rig.hover.x - 0.06 * rig.press.x);
    bubble.scale.set(1 + sp - sq, 1 - sp + sq * 0.5, 1).multiplyScalar(1 + 0.03 * rig.hover.x - 0.05 * rig.press.x);
    L.dir.intensity = lerp(2.3, 1.5, th); L.dir.color.set(th > 0.5 ? '#ffd9b0' : '#ffffff'); L.hemi.intensity = lerp(0.7, 0.4, th);
    el.classList.toggle('night', th > 0.5);
  });
}

// ------------------------------------------------------------------ page
function setLabel(el, s) { const st = el.querySelector('.state'); if (st) st.textContent = s ? st.dataset.on : st.dataset.off; }
const builders = { diorama: buildDiorama, ferro: buildFerro, tile: buildTile, bubble: buildBubble };
document.querySelectorAll('[data-toggle]').forEach((el) => builders[el.dataset.toggle](el));
soundButton(document.getElementById('sound'));
