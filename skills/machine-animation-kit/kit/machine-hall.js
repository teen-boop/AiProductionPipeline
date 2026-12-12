import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.min.js';

/* A hall full of grey machines, one hero machine with accent parts; camera flies over as u goes 0..1.
   createHall(canvas, {accent:0xff6fa8, ink:0x0a0a0c}) -> {resize(w,h,dpr), warm():Promise, frame(u, seconds), dispose()} */
let PINK = 0xff6fa8;
let INK = 0x0a0a0c;
const TAU = Math.PI * 2;
const UP = new THREE.Vector3(0, 1, 0);
const ONE = new THREE.Vector3(1, 1, 1);

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const span = (v, from, to) => clamp01((v - from) / (to - from));
const smooth = (t) => t * t * (3 - 2 * t);

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundedCylinder(radius, length, sides, steps, bevel = radius * 0.2) {
  const half = length / 2;
  const outline = [new THREE.Vector2(0, -half)];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    outline.push(new THREE.Vector2(radius - bevel + Math.sin(a) * bevel, -half + bevel - Math.cos(a) * bevel));
  }
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    outline.push(new THREE.Vector2(radius - bevel + Math.cos(a) * bevel, half - bevel + Math.sin(a) * bevel));
  }
  outline.push(new THREE.Vector2(0, half));
  return new THREE.LatheGeometry(outline, sides);
}

function polygonOutline(points) {
  const outline = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? outline.lineTo(x, y) : outline.moveTo(x, y)));
  outline.closePath();
  return outline;
}

function capsuleOutline(x1, y1, r1, x2, y2, r2) {
  const heading = Math.atan2(y2 - y1, x2 - x1);
  const flare = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / Math.hypot(x2 - x1, y2 - y1))));
  const outline = new THREE.Shape();
  outline.absarc(x1, y1, r1, heading + flare, heading - flare + TAU, false);
  outline.absarc(x2, y2, r2, heading - flare, heading + flare, false);
  outline.closePath();
  return outline;
}

function roundedOutline(width, height, round) {
  const x = width / 2 - round;
  const y = height / 2 - round;
  const outline = new THREE.Shape();
  outline.absarc(x, y, round, 0, Math.PI / 2, false);
  outline.absarc(-x, y, round, Math.PI / 2, Math.PI, false);
  outline.absarc(-x, -y, round, Math.PI, Math.PI * 1.5, false);
  outline.absarc(x, -y, round, Math.PI * 1.5, TAU, false);
  outline.closePath();
  return outline;
}

function extruded(outline, depth, detail) {
  const edge = Math.min(0.012, depth / 4);
  const core = depth - edge * 2;
  return new THREE.ExtrudeGeometry(outline, {
    depth: core,
    bevelEnabled: true,
    bevelThickness: edge,
    bevelSize: edge,
    bevelOffset: -edge,
    bevelSegments: 1,
    curveSegments: detail.curve,
  }).translate(0, 0, -core / 2);
}

function fingertip(side, detail) {
  const outline = new THREE.Shape();
  outline.moveTo(0, -0.032);
  outline.bezierCurveTo(0.14, -0.052, 0.26, -0.03, 0.335, 0.055);
  outline.quadraticCurveTo(0.348, 0.08, 0.315, 0.078);
  outline.bezierCurveTo(0.24, 0.06, 0.14, 0.036, 0, 0.032);
  outline.closePath();
  const geometry = new THREE.ExtrudeGeometry(outline, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: detail.bevels,
    curveSegments: detail.curve,
  });
  geometry.translate(0, 0, -0.025);
  geometry.rotateX(-side * (Math.PI / 2));
  return geometry;
}

const UPPER_ARM = 0.98;
const FOREARM = 0.86;
const FINE = { sides: 40, steps: 6, curve: 16, bevels: 3, seams: true };
const CLOSE = { sides: 20, steps: 3, curve: 7, bevels: 1, seams: false };
const FAR = { sides: 12, steps: 2, curve: 4, bevels: 1, seams: false };

function buildArm(skin, detail) {
  const { sides, steps } = detail;
  const part = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const joint = (parent, x, y, z) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  };
  const housing = (parent, radius, length, y, z, lidSide) => {
    part(parent, roundedCylinder(radius, length, sides, steps).rotateX(Math.PI / 2), skin.shell, 0, y, z);
    if (detail.seams) part(parent, new THREE.TorusGeometry(radius * 0.8, radius * 0.035, 8, 48), skin.seam, 0, y, z + lidSide * (length / 2 - radius * 0.02));
  };
  const tube = (parent, radius, length, z) => part(parent, new THREE.CylinderGeometry(radius, radius, length, sides, 1, true), skin.shell, 0, length / 2, z);

  const root = new THREE.Group();
  part(root, new THREE.CylinderGeometry(0.27, 0.29, 0.04, sides), skin.steel, 0, 0.02, 0);
  part(root, roundedCylinder(0.21, 0.3, sides, steps, 0.03), skin.shell, 0, 0.19, 0);

  const yaw = joint(root, 0, 0.34, 0);
  part(yaw, roundedCylinder(0.2, 0.3, sides, steps, 0.04), skin.shell, 0, 0.1, 0);
  housing(yaw, 0.2, 0.5, 0.2, 0.06, -1);

  const shoulder = joint(yaw, 0, 0.2, 0.31);
  housing(shoulder, 0.185, 0.34, 0, 0.17, 1);
  tube(shoulder, 0.125, UPPER_ARM, 0.17);
  housing(shoulder, 0.165, 0.32, UPPER_ARM, 0.17, 1);

  const elbow = joint(shoulder, 0, UPPER_ARM, 0);
  housing(elbow, 0.155, 0.3, 0, -0.15, -1);
  tube(elbow, 0.1, FOREARM, -0.15);
  housing(elbow, 0.12, 0.26, FOREARM, -0.15, -1);

  const wrist = joint(elbow, 0, FOREARM, -0.02);
  part(wrist, roundedCylinder(0.115, 0.36, sides, steps, 0.03), skin.shell, 0, 0.07, 0.115);
  if (detail.seams) part(wrist, new THREE.TorusGeometry(0.09, 0.005, 8, 40).rotateX(Math.PI / 2), skin.seam, 0, 0.247, 0.115);
  part(wrist, roundedCylinder(0.105, 0.26, sides, steps, 0.025).rotateZ(Math.PI / 2), skin.shell, 0.11, 0.14, 0.115);

  const hand = joint(wrist, 0.24, 0.14, 0.115);
  part(hand, new THREE.CylinderGeometry(0.098, 0.098, 0.05, sides).rotateZ(Math.PI / 2), skin.steel, 0.025, 0, 0);
  part(hand, new THREE.CylinderGeometry(0.082, 0.09, 0.1, sides).rotateZ(Math.PI / 2), skin.tool, 0.1, 0, 0);
  part(hand, new THREE.BoxGeometry(0.17, 0.1, 0.2), skin.tool, 0.235, 0, 0);

  const fingers = [-1, 1].map((side) => {
    const knuckle = joint(hand, 0.3, 0, side * 0.055);
    for (const offset of [-0.022, 0.022]) part(knuckle, new THREE.BoxGeometry(0.24, 0.05, 0.016), skin.tool, 0.12, 0, offset);
    const tip = joint(knuckle, 0.24, 0, 0);
    part(tip, new THREE.BoxGeometry(0.055, 0.07, 0.06), skin.steel, 0.02, 0, 0);
    part(tip, fingertip(side, detail), skin.pad, 0.045, 0, 0);
    return { knuckle, tip, side };
  });

  return { root, yaw, shoulder, elbow, wrist, fingers };
}

function setPose(arm, lean, bend, dip, grip) {
  arm.shoulder.rotation.z = -lean;
  arm.elbow.rotation.z = -bend;
  arm.wrist.rotation.z = lean + bend - dip;
  for (const { knuckle, tip, side } of arm.fingers) {
    knuckle.rotation.y = -side * grip;
    tip.rotation.y = side * grip;
  }
}

function fuse(geometries) {
  if (!geometries.length) return null;
  let vertices = 0;
  let corners = 0;
  for (const geometry of geometries) {
    vertices += geometry.attributes.position.count;
    corners += geometry.index ? geometry.index.count : geometry.attributes.position.count;
  }
  const position = new Float32Array(vertices * 3);
  const normal = new Float32Array(vertices * 3);
  const index = new (vertices > 65535 ? Uint32Array : Uint16Array)(corners);
  let v = 0;
  let c = 0;
  for (const geometry of geometries) {
    const count = geometry.attributes.position.count;
    position.set(geometry.attributes.position.array, v * 3);
    normal.set(geometry.attributes.normal.array, v * 3);
    if (geometry.index) for (let k = 0; k < geometry.index.count; k++) index[c++] = geometry.index.array[k] + v;
    else for (let k = 0; k < count; k++) index[c++] = v + k;
    v += count;
  }
  const fused = new THREE.BufferGeometry();
  fused.setAttribute('position', new THREE.BufferAttribute(position, 3));
  fused.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  fused.setIndex(new THREE.BufferAttribute(index, 1));
  return fused;
}

function workshop(detail) {
  const { sides } = detail;
  const pile = [];
  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  const along = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const place = new THREE.Matrix4();
  const shaft = (a, b, r1, r2, around) => {
    from.fromArray(a);
    to.fromArray(b);
    along.subVectors(to, from);
    const length = along.length();
    turn.setFromUnitVectors(UP, along.normalize());
    place.compose(from.add(to).multiplyScalar(0.5), turn, ONE);
    pile.push(new THREE.CylinderGeometry(r2, r1, length, around, 1, true).applyMatrix4(place));
  };
  const kit = {
    block(x, y, z, width, height, depth, round = 0) {
      const solid = round ? extruded(roundedOutline(width, height, round), depth, detail) : new THREE.BoxGeometry(width, height, depth);
      pile.push(solid.translate(x, y + height / 2, z));
      return kit;
    },
    post(x, y, z, radius, height, top = radius) {
      pile.push(new THREE.CylinderGeometry(top, radius, height, sides).translate(x, y + height / 2, z));
      return kit;
    },
    drum(x, y, z, radius, depth) {
      pile.push(roundedCylinder(radius, depth, sides, detail.steps, Math.min(radius, depth) * 0.18).rotateX(Math.PI / 2).translate(x, y, z));
      return kit;
    },
    ball(x, y, z, radius, tall = 1, deep = 1) {
      pile.push(new THREE.SphereGeometry(radius, sides, Math.max(3, Math.round(sides / 3))).scale(1, tall, deep).translate(x, y, z));
      return kit;
    },
    limb(a, b, r1, r2 = r1) {
      shaft(a, b, r1, r2, sides);
      return kit.ball(a[0], a[1], a[2], r1).ball(b[0], b[1], b[2], r2);
    },
    rod(a, b, radius) {
      shaft(a, b, radius, radius, 6);
      return kit;
    },
    bar(x1, y1, r1, x2, y2, r2, z, depth) {
      pile.push(extruded(capsuleOutline(x1, y1, r1, x2, y2, r2), depth, detail).translate(0, 0, z));
      return kit;
    },
    slab(points, z, depth) {
      pile.push(extruded(polygonOutline(points), depth, detail).translate(0, 0, z));
      return kit;
    },
    pipe(a, via, b, radius) {
      const run = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(...via), new THREE.Vector3(...b));
      pile.push(new THREE.TubeGeometry(run, 10, radius, 6));
      return kit;
    },
    arm(x, y, z, scale, stance) {
      const built = buildArm({}, detail);
      setPose(built, ...stance);
      built.root.position.set(x, y, z);
      built.root.scale.setScalar(scale);
      built.root.updateMatrixWorld(true);
      built.root.traverse((node) => node.isMesh && pile.push(node.geometry.applyMatrix4(node.matrixWorld)));
      return kit;
    },
    turned(angle) {
      for (const geometry of pile) geometry.rotateY(angle);
      return kit;
    },
    fused() {
      return fuse(pile);
    },
  };
  return kit;
}

function heavyArm(k) {
  k.block(0, 0, 0, 0.92, 0.07, 0.8)
    .post(0, 0.07, 0, 0.4, 0.26, 0.32)
    .slab([[-0.36, 0.33], [0.42, 0.33], [0.58, 0.52], [0.56, 0.74], [0.3, 0.92], [-0.1, 0.84], [-0.34, 0.6]], 0, 0.56)
    .post(-0.3, 0.55, 0, 0.09, 0.4)
    .drum(0.3, 0.64, 0, 0.27, 0.7)
    .drum(0.3, 0.64, 0, 0.13, 0.74)
    .limb([-0.16, 0.66, 0.31], [0.02, 1.18, 0.31], 0.1, 0.07)
    .bar(0.3, 0.64, 0.21, 0.02, 1.7, 0.165, 0, 0.3)
    .drum(0.02, 1.7, 0, 0.215, 0.42)
    .drum(0.02, 1.7, 0, 0.1, 0.46)
    .bar(0.02, 1.72, 0.17, -0.36, 1.79, 0.15, 0, 0.34)
    .limb([-0.36, 1.86, 0.1], [-0.58, 1.9, 0.1], 0.05)
    .limb([-0.36, 1.86, -0.1], [-0.58, 1.9, -0.1], 0.05)
    .limb([-0.38, 1.7, 0], [-0.6, 1.735, 0], 0.05)
    .limb([0.02, 1.7, 0], [1.1, 1.5, 0], 0.15, 0.085)
    .drum(1.1, 1.5, 0, 0.11, 0.2)
    .limb([1.1, 1.5, 0], [1.1, 1.3, 0], 0.08, 0.07)
    .post(1.1, 1.23, 0, 0.11, 0.05)
    .block(1.1, 1.09, 0, 0.38, 0.14, 0.24)
    .block(0.947, 0.86, 0, 0.055, 0.25, 0.2)
    .block(1.253, 0.86, 0, 0.055, 0.25, 0.2)
    .pipe([-0.3, 1.93, 0.14], [0.44, 2.32, 0.2], [1.03, 1.62, 0.12], 0.028);
}

function palletizer(k) {
  k.block(0, 0, 0, 1.2, 0.09, 1)
    .slab([[-0.5, 0.09], [0.52, 0.09], [0.56, 0.5], [0.34, 0.98], [-0.18, 0.98], [-0.52, 0.58]], 0, 0.7)
    .block(-0.54, 0.42, 0, 0.24, 0.34, 0.3, 0.04)
    .drum(0.14, 0.76, 0, 0.29, 0.86)
    .drum(0.14, 0.76, 0, 0.14, 0.9)
    .rod([-0.34, 0.86, 0.3], [-0.6, 1.96, 0.3], 0.045)
    .drum(-0.34, 0.86, 0.3, 0.1, 0.1)
    .bar(0.14, 0.76, 0.19, -0.12, 1.86, 0.16, 0, 0.34)
    .drum(-0.12, 1.86, 0, 0.22, 0.5)
    .drum(-0.12, 1.86, 0, 0.1, 0.54)
    .bar(-0.12, 1.86, 0.16, -0.6, 1.96, 0.1, 0.3, 0.08)
    .bar(-0.12, 1.86, 0.17, 1.4, 1.66, 0.1, 0, 0.3)
    .rod([-0.04, 2.1, 0.2], [1.44, 1.9, 0.2], 0.03)
    .slab([[-0.16, 1.86], [0, 2.12], [-0.1, 2.14]], 0.2, 0.06)
    .slab([[1.36, 1.66], [1.46, 1.92], [1.5, 1.66]], 0.2, 0.06)
    .drum(1.4, 1.66, 0, 0.12, 0.4)
    .block(1.4, 1.3, 0, 0.22, 0.38, 0.24, 0.03)
    .post(1.4, 1.22, 0, 0.18, 0.07)
    .block(1.4, 1.1, 0, 0.96, 0.1, 0.6)
    .block(0.955, 0.74, 0, 0.05, 0.38, 0.56)
    .block(1.855, 0.74, 0, 0.05, 0.38, 0.56)
    .block(1.405, 0.72, 0, 0.81, 0.36, 0.5);
}

function welder(k) {
  k.block(0, 0, 0, 0.68, 0.05, 0.68)
    .block(0, 0.05, 0, 0.3, 0.74, 0.3)
    .slab([[-0.3, 0.05], [-0.15, 0.05], [-0.15, 0.3]], 0, 0.04)
    .slab([[0.3, 0.05], [0.15, 0.05], [0.15, 0.3]], 0, 0.04)
    .block(0, 0.78, 0, 0.52, 0.05, 0.52)
    .post(0, 0.83, 0, 0.21, 0.16)
    .slab([[-0.19, 0.99], [0.21, 0.99], [0.27, 1.16], [0.1, 1.34], [-0.12, 1.3], [-0.21, 1.12]], 0, 0.34)
    .drum(0.06, 1.16, 0, 0.17, 0.42)
    .drum(0.06, 1.16, 0, 0.085, 0.46)
    .bar(0.06, 1.16, 0.125, -0.14, 1.84, 0.105, 0, 0.2)
    .drum(-0.14, 1.84, 0, 0.14, 0.3)
    .drum(-0.14, 1.84, 0, 0.07, 0.34)
    .limb([-0.14, 1.85, 0], [-0.4, 1.8, 0], 0.11, 0.1)
    .limb([-0.14, 1.84, 0], [0.72, 1.98, 0], 0.105, 0.065)
    .slab([[0, 1.98], [0.3, 2.03], [0.28, 2.17], [-0.02, 2.12]], 0, 0.16)
    .drum(0.72, 1.98, 0, 0.085, 0.16)
    .limb([0.72, 1.98, 0], [0.8, 1.8, 0], 0.06, 0.05)
    .limb([0.8, 1.8, 0], [0.9, 1.56, 0], 0.035, 0.022)
    .rod([0.9, 1.56, 0], [0.99, 1.45, 0], 0.016)
    .pipe([0.2, 2.16, 0], [0.66, 2.42, 0], [0.85, 1.76, 0], 0.02)
    .pipe([-0.3, 1.9, 0.1], [-0.58, 1.3, 0.16], [-0.17, 0.96, 0.12], 0.023);
}

const cobotOnStand = (stance) => (k) => {
  k.block(0, 0, 0, 0.6, 0.04, 0.6).block(0, 0.04, 0, 0.18, 0.72, 0.18).block(0, 0.76, 0, 0.4, 0.04, 0.4).arm(0, 0.8, 0, 0.6, stance);
};

function deltaCell(k) {
  for (const x of [-0.825, 0.825]) {
    for (const z of [-0.5, 0.5]) k.block(x, 0, z, 0.07, 2.2, 0.07).block(x, 0, z, 0.2, 0.03, 0.2);
    k.block(x, 2.13, 0, 0.07, 0.09, 1.07);
  }
  for (const z of [-0.5, 0.5]) k.block(0, 2.13, z, 1.72, 0.09, 0.07);
  k.block(0, 2.13, 0, 0.5, 0.09, 1).post(0, 1.93, 0, 0.3, 0.2).post(0, 1.85, 0, 0.12, 0.08);
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + (i * TAU) / 3;
    const c = Math.cos(a);
    const s = Math.sin(a);
    k.limb([c * 0.22, 1.93, s * 0.22], [c * 0.56, 1.66, s * 0.56], 0.05, 0.035);
    for (const side of [-0.03, 0.03]) k.rod([c * 0.56 - s * side, 1.66, s * 0.56 + c * side], [c * 0.1 - s * side, 1.04, s * 0.1 + c * side], 0.011);
  }
  k.post(0, 1, 0, 0.13, 0.05)
    .post(0, 0.93, 0, 0.018, 0.08)
    .post(0, 0.89, 0, 0.05, 0.04, 0.03)
    .block(0, 0.74, 0, 1.48, 0.1, 0.5)
    .drum(-0.69, 0.79, 0, 0.05, 0.5)
    .drum(0.69, 0.79, 0, 0.05, 0.5)
    .block(-0.4, 0.84, 0, 0.16, 0.1, 0.14)
    .block(-0.14, 0.84, 0.08, 0.12, 0.08, 0.12)
    .block(0.39, 0.84, -0.05, 0.18, 0.12, 0.16);
  for (const x of [-0.595, 0.595]) for (const z of [-0.2, 0.2]) k.block(x, 0, z, 0.05, 0.76, 0.05);
}

function quadruped(k) {
  k.block(0, 0.5, 0, 1.12, 0.2, 0.3, 0.08).block(0.55, 0.52, 0, 0.1, 0.16, 0.26, 0.03);
  for (const fore of [-1, 1]) {
    for (const side of [-1, 1]) {
      const hip = fore * 0.42;
      const z = side * 0.2;
      k.drum(hip, 0.6, side * 0.185, 0.115, 0.1)
        .limb([hip, 0.59, z], [hip - 0.16, 0.31, z], 0.075, 0.052)
        .limb([hip - 0.16, 0.31, z], [hip - 0.01, 0.045, z], 0.042, 0.032);
    }
  }
  k.block(-0.19, 0.7, 0, 0.3, 0.07, 0.2)
    .block(-0.2, 0.77, 0, 0.14, 0.07, 0.14, 0.02)
    .block(0.35, 0.7, 0, 0.18, 0.06, 0.14)
    .drum(0.35, 0.8, 0, 0.065, 0.12)
    .limb([0.35, 0.8, 0], [0.16, 1.2, 0], 0.05, 0.045)
    .limb([0.16, 1.2, 0], [0.66, 1.4, 0], 0.042, 0.035)
    .slab([[0.66, 1.36], [0.86, 1.42], [0.92, 1.5], [0.84, 1.53], [0.68, 1.46]], 0, 0.09)
    .rod([0.7, 1.37, 0], [0.9, 1.35, 0], 0.014);
}

function humanoid(k) {
  k.ball(0, 1.64, 0, 0.082, 1.25, 1.05)
    .ball(0, 1.635, 0.04, 0.058, 1.2, 0.85)
    .post(0, 1.49, 0, 0.04, 0.08)
    .ball(0, 1.3, 0, 0.22, 0.95, 0.6)
    .limb([0, 1.16, 0], [0, 0.98, 0], 0.105, 0.115)
    .ball(0, 0.9, 0, 0.165, 0.72, 0.72);
  for (const side of [-1, 1]) {
    k.ball(side * 0.25, 1.41, 0, 0.07)
      .limb([side * 0.265, 1.4, 0], [side * 0.31, 1.12, 0], 0.058, 0.05)
      .limb([side * 0.31, 1.12, 0], [side * 0.29, 0.86, 0.05], 0.046, 0.04)
      .limb([side * 0.29, 0.86, 0.05], [side * 0.285, 0.76, 0.06], 0.044, 0.036)
      .limb([side * 0.1, 0.86, 0], [side * 0.115, 0.5, 0.02], 0.078, 0.06)
      .ball(side * 0.115, 0.5, 0.02, 0.064)
      .limb([side * 0.115, 0.5, 0.02], [side * 0.12, 0.13, 0], 0.056, 0.045)
      .block(side * 0.122, 0, 0.04, 0.11, 0.09, 0.26, 0.03);
  }
  k.turned(Math.PI / 2);
}

function toteBiped(k) {
  k.limb([0, 0.95, 0.13], [0.17, 0.62, 0.13], 0.085, 0.06)
    .limb([0.17, 0.62, 0.13], [-0.11, 0.34, 0.13], 0.05, 0.036)
    .limb([-0.11, 0.34, 0.13], [0.05, 0.075, 0.13], 0.032, 0.028)
    .block(0.07, 0, 0.13, 0.28, 0.05, 0.11, 0.02)
    .limb([-0.02, 0.95, -0.13], [0.02, 0.6, -0.13], 0.085, 0.06)
    .limb([0.02, 0.6, -0.13], [-0.3, 0.38, -0.13], 0.05, 0.036)
    .limb([-0.3, 0.38, -0.13], [-0.2, 0.075, -0.13], 0.032, 0.028)
    .block(-0.2, 0, -0.13, 0.28, 0.05, 0.11, 0.02)
    .slab([[-0.15, 0.93], [0.17, 0.93], [0.2, 1.4], [0.1, 1.47], [-0.12, 1.47], [-0.18, 1.38]], 0, 0.34)
    .block(0.01, 1.47, 0, 0.1, 0.06, 0.12)
    .block(0.03, 1.52, 0, 0.24, 0.15, 0.22, 0.045)
    .block(0.14, 1.57, 0, 0.025, 0.05, 0.15)
    .block(0.51, 0.93, 0, 0.4, 0.24, 0.36)
    .block(0.51, 1.165, 0, 0.46, 0.035, 0.42);
  for (const side of [-1, 1]) {
    k.ball(0.03, 1.36, side * 0.2, 0.068)
      .limb([0.03, 1.36, side * 0.21], [0.12, 1.09, side * 0.22], 0.05, 0.042)
      .limb([0.12, 1.09, side * 0.22], [0.38, 1.03, side * 0.2], 0.04, 0.034);
  }
}

const SHELF_LEVELS = [0.33, 0.73, 1.13, 1.52, 1.92, 2.345];
const SHELF_GOODS = [
  [[-0.31, 0.26, 0.2], [-0.04, 0.2, 0.28], [0.29, 0.3, 0.16]],
  [[-0.35, 0.18, 0.26], [-0.05, 0.34, 0.14], [0.31, 0.22, 0.3]],
  [[-0.22, 0.36, 0.22], [0.12, 0.16, 0.3], [0.35, 0.18, 0.12]],
  [[-0.34, 0.2, 0.16], [-0.05, 0.26, 0.3], [0.3, 0.28, 0.2]],
  [[-0.27, 0.3, 0.26], [0.04, 0.2, 0.14], [0.32, 0.2, 0.3]],
];

function shelfPod(k) {
  k.block(0, 0.02, 0, 0.84, 0.27, 0.66, 0.1).block(0, 0.1, 0, 0.86, 0.05, 0.68).post(0, 0.29, 0, 0.26, 0.04);
  for (const x of [-0.495, 0.495]) for (const z of [-0.42, 0.42]) k.block(x, 0, z, 0.045, 2.38, 0.045);
  for (const y of SHELF_LEVELS) k.block(0, y, 0, 1.04, 0.035, 0.9);
  SHELF_GOODS.forEach((row, level) => {
    row.forEach(([x, width, height], i) => k.block(x, SHELF_LEVELS[level] + 0.035, (i - 1) * 0.06, width, height, 0.62));
  });
}

const mobileCobot = (stance) => (k) => {
  k.block(0, 0.05, 0, 1.04, 0.3, 0.7, 0.07).block(0, 0.14, 0, 1.06, 0.04, 0.72);
  for (const x of [-0.34, 0.34]) for (const z of [-0.33, 0.33]) k.drum(x, 0.07, z, 0.07, 0.07);
  k.block(0, 0.35, 0, 0.8, 0.44, 0.6, 0.02)
    .block(0, 0.79, 0, 0.88, 0.035, 0.66)
    .arm(-0.13, 0.825, 0, 0.5, stance)
    .rod([0.355, 0.825, 0.22], [0.355, 1.03, 0.22], 0.014)
    .block(0.355, 1.02, 0.22, 0.06, 0.07, 0.06);
};

function unloader(k) {
  k.block(0, 0.07, 0, 1.36, 0.4, 1, 0.05).block(0, 0.2, 0, 1.38, 0.05, 1.02);
  for (const x of [-0.45, 0.45]) for (const z of [-0.47, 0.47]) k.drum(x, 0.09, z, 0.09, 0.09);
  k.block(-0.6, 0.47, -0.38, 0.11, 1.78, 0.11)
    .block(-0.6, 2.2, -0.38, 0.27, 0.17, 0.2, 0.04)
    .post(0.16, 0.47, 0, 0.24, 0.12)
    .drum(0.16, 0.72, 0, 0.2, 0.42)
    .drum(0.16, 0.72, 0, 0.1, 0.46)
    .bar(0.16, 0.72, 0.15, -0.1, 1.62, 0.12, 0, 0.24)
    .drum(-0.1, 1.62, 0, 0.17, 0.34)
    .drum(-0.1, 1.62, 0, 0.085, 0.38)
    .limb([-0.1, 1.62, 0], [0.92, 2.02, 0], 0.11, 0.085)
    .drum(0.92, 2.02, 0, 0.11, 0.22)
    .limb([0.92, 2.02, 0], [1.1, 1.94, 0], 0.07, 0.06)
    .block(1.155, 1.62, 0, 0.11, 0.6, 0.7)
    .block(1.435, 1.7, 0, 0.42, 0.44, 0.5)
    .pipe([0, 1.82, 0.14], [0.42, 2.3, 0.18], [0.88, 2.13, 0.12], 0.028);
}

const ROBOTS = [
  { build: heavyArm, share: 3, scale: 1.2, back: 0.5, front: 1.35, girth: 0.9 },
  { build: palletizer, share: 2, scale: 1.1, back: 0.7, front: 1.9, girth: 1 },
  { build: welder, share: 3, scale: 1.05, back: 0.6, front: 1.05, girth: 0.7 },
  { build: cobotOnStand([-0.15, 2.2, 0.2, 0.12]), share: 2, scale: 1, back: 0.45, front: 1, girth: 0.6, frontRow: true },
  { build: cobotOnStand([0.35, 1.35, 0.5, 0.3]), share: 2, scale: 1, back: 0.4, front: 1.25, girth: 0.6 },
  { build: deltaCell, share: 2, scale: 1, back: 0.95, front: 0.95, girth: 1.2 },
  { build: quadruped, share: 2, scale: 1.05, back: 0.7, front: 0.95, girth: 0.55, frontRow: true },
  { build: humanoid, share: 4, scale: 1, back: 0.3, front: 0.3, girth: 0.75, frontRow: true },
  { build: toteBiped, share: 3, scale: 1, back: 0.45, front: 0.75, girth: 0.6, frontRow: true },
  { build: shelfPod, share: 3, scale: 1, back: 0.55, front: 0.55, girth: 1 },
  { build: mobileCobot([0.35, 1.35, 0.5, 0.3]), share: 3, scale: 1.05, back: 0.55, front: 0.85, girth: 0.75, frontRow: true },
  { build: unloader, share: 2, scale: 1.1, back: 0.75, front: 1.7, girth: 1.05 },
];

const FLIGHT = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 1, 29.4),
  new THREE.Vector3(1.2, 1.05, 23),
  new THREE.Vector3(6, 1.9, 15.5),
  new THREE.Vector3(9.5, 5.2, 9),
  new THREE.Vector3(5, 10.2, 3.8),
  new THREE.Vector3(0.2, 11.5, 0.4),
]);
const LOOK_HOME = new THREE.Vector3(0, 0.7, 0);
const SCREEN_UP_FROM_ABOVE = new THREE.Vector3(0, 0, -1);
const WIDE_FOV = 42;

const RINGS = 11;
const FIRST_RING = 3.6;
const RING_GAP = 2.3;
const FRONT_ROWS = 2;
const FRONT_ROW_SLOT = 1.45;
const SLOT = 1.9;
const AISLE = 1.3;
const HEADROOM = 3.4;
const CLOSE_RANGE = 7;
const PERSONAL_SPACE = 0.08;
const CROWD = 1;
const HERO = 2;
const BODY = 0x17171b;
const LINE = 0xd9d5cc;

function aisle() {
  const cleared = [];
  for (let i = 0; i <= 120; i++) {
    const point = FLIGHT.getPointAt(i / 120);
    if (point.y < HEADROOM) cleared.push([point.x, point.z]);
  }
  return cleared;
}

function softSpot() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d');
  const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, 'rgba(255,255,255,1)');
  fade.addColorStop(0.45, 'rgba(255,255,255,.4)');
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function studioLight(renderer) {
  const room = new THREE.Scene();
  const panel = (width, height, x, y, z, tilt, turn, glow) => {
    const light = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(glow), side: THREE.DoubleSide, toneMapped: false }));
    light.position.set(x, y, z);
    light.rotation.set(tilt, turn, 0);
    room.add(light);
  };
  panel(16, 16, 0, 10, 0, Math.PI / 2, 0, 1.6);
  panel(7, 9, -11, 4, -7, 0, Math.PI / 3, 3.2);
  panel(9, 4, 10, 3, 9, 0, -Math.PI * 0.75, 0.7);
  const baker = new THREE.PMREMGenerator(renderer);
  const light = baker.fromScene(room, 0.03).texture;
  baker.dispose();
  return light;
}

function footprint(robot, x, z, heading, size) {
  const radius = (robot.girth * size) / 2;
  const tail = -robot.back * size + radius;
  const nose = Math.max(tail, robot.front * size - radius);
  const steps = Math.max(1, Math.ceil((nose - tail) / radius));
  const dx = Math.cos(heading);
  const dz = -Math.sin(heading);
  const circles = [];
  for (let i = 0; i <= steps; i++) {
    const along = tail + ((nose - tail) * i) / steps;
    circles.push([x + dx * along, z + dz * along, radius]);
  }
  return circles;
}

function standCrowd(scene) {
  const random = seeded(11);
  const cleared = aisle();
  const body = new THREE.MeshBasicMaterial({ color: BODY, toneMapped: false });
  const shares = ROBOTS.reduce((sum, robot) => sum + robot.share, 0);
  const levels = [CLOSE, FAR];
  const stands = levels.map(() => ROBOTS.map(() => []));
  const taken = [];

  for (let ring = 0; ring < RINGS; ring++) {
    const radius = FIRST_RING + ring * RING_GAP;
    const slots = Math.floor((TAU * radius) / (ring < FRONT_ROWS ? FRONT_ROW_SLOT : SLOT));
    for (let slot = 0; slot < slots; slot++) {
      const angle = (slot / slots) * TAU + ring * 0.37 + (random() - 0.5) * 0.12;
      const reach = radius + (random() - 0.5) * 0.5;
      const x = Math.cos(angle) * reach;
      const z = Math.sin(angle) * reach;
      const heading = Math.atan2(z, -x) + (random() - 0.5) * 1.1;
      for (let attempt = 0; attempt < 5; attempt++) {
        let roll = random() * shares;
        const kind = Math.max(0, ROBOTS.findIndex((robot) => (roll -= robot.share) < 0));
        const robot = ROBOTS[kind];
        if (ring < FRONT_ROWS && !robot.frontRow) continue;
        const size = robot.scale * (0.95 + random() * 0.1);
        const circles = footprint(robot, x, z, heading, size);
        const gap = Math.min(...circles.map(([cx, cz, r]) => Math.min(...cleared.map(([ax, az]) => Math.hypot(cx - ax, cz - az))) - r));
        if (gap < AISLE) continue;
        if (circles.some(([cx, cz, r]) => taken.some(([tx, tz, tr]) => Math.hypot(cx - tx, cz - tz) < r + tr + PERSONAL_SPACE))) continue;
        taken.push(...circles);
        stands[ring < 1 || gap < CLOSE_RANGE ? 0 : 1][kind].push({ x, z, heading, size });
        break;
      }
    }
  }

  const pose = new THREE.Matrix4();
  const at = new THREE.Vector3();
  const size = new THREE.Vector3();
  const spin = new THREE.Quaternion();
  levels.forEach((detail, level) => {
    ROBOTS.forEach((robot, kind) => {
      const placed = stands[level][kind];
      if (!placed.length) return;
      const kit = workshop(detail);
      robot.build(kit);
      const mesh = new THREE.InstancedMesh(kit.fused(), body, placed.length);
      placed.forEach((stand, n) => {
        spin.setFromAxisAngle(UP, stand.heading);
        mesh.setMatrixAt(n, pose.compose(at.set(stand.x, 0, stand.z), spin, size.setScalar(stand.size)));
      });
      mesh.frustumCulled = false;
      mesh.layers.set(CROWD);
      scene.add(mesh);
    });
  });
}

const GRIP_OPEN = 0.52;
const GRIP_SHUT = 0.1;

function standHero() {
  const arm = buildArm(
    {
      shell: new THREE.MeshStandardMaterial({ color: 0xf3f1ec, roughness: 0.42 }),
      seam: new THREE.MeshStandardMaterial({ color: 0x4a4c50, roughness: 0.6 }),
      steel: new THREE.MeshStandardMaterial({ color: 0xc9cbce, roughness: 0.32, metalness: 0.2 }),
      tool: new THREE.MeshStandardMaterial({ color: 0x17171a, roughness: 0.55 }),
      pad: new THREE.MeshStandardMaterial({ color: PINK, roughness: 0.5, emissive: PINK, emissiveIntensity: 0.2 }),
    },
    FINE,
  );
  arm.root.traverse((node) => node.layers.set(HERO));
  return {
    root: arm.root,
    pose(seconds, turn) {
      const beat = seconds % 3.4;
      const pinch = Math.max(Math.exp(-(((beat - 0.5) / 0.11) ** 2)), Math.exp(-(((beat - 0.95) / 0.11) ** 2)));
      setPose(arm, 0.75 + Math.sin(seconds * 0.6) * 0.05, 1.5 - Math.sin(seconds * 0.6 + 0.8) * 0.07, 0, GRIP_OPEN + (GRIP_SHUT - GRIP_OPEN) * pinch);
      arm.yaw.rotation.y = turn + Math.sin(seconds * 0.4) * 0.18;
    },
  };
}

const LINEWORK = {
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D facing;
    uniform sampler2D depth;
    uniform vec2 texel;
    uniform vec3 line;
    uniform float width, near, far, fogNear, fogFar, strength;
    varying vec2 vUv;
    float metres(vec2 uv) {
      float z = texture2D(depth, uv).x * 2.0 - 1.0;
      return 2.0 * near * far / (far + near - z * (far - near));
    }
    void main() {
      vec2 reach = texel * width;
      vec4 here = texture2D(facing, vUv);
      vec4 a = texture2D(facing, vUv + reach * vec2(-1.0, -1.0));
      vec4 b = texture2D(facing, vUv + reach * vec2(1.0, 1.0));
      vec4 c = texture2D(facing, vUv + reach * vec2(-1.0, 1.0));
      vec4 d = texture2D(facing, vUv + reach * vec2(1.0, -1.0));
      float da = metres(vUv + reach * vec2(-1.0, -1.0));
      float db = metres(vUv + reach * vec2(1.0, 1.0));
      float dc = metres(vUv + reach * vec2(-1.0, 1.0));
      float dd = metres(vUv + reach * vec2(1.0, -1.0));
      float crease = smoothstep(0.35, 0.7, length(a.xyz - b.xyz) + length(c.xyz - d.xyz));
      float rim = smoothstep(0.015, 0.04, (abs(da - db) + abs(dc - dd)) / metres(vUv));
      float drawn = max(max(a.a, b.a), max(c.a, d.a));
      float behindHero = (1.0 - here.a) * step(texture2D(depth, vUv).x, 0.99999);
      float haze = 1.0 - smoothstep(fogNear, fogFar, min(min(da, db), min(dc, dd)));
      gl_FragColor = vec4(line, max(crease, rim) * drawn * (1.0 - behindHero) * haze * strength);
      #include <colorspace_fragment>
    }`,
};

export function createHall(canvas, opt = {}) {
  if (opt.accent != null) PINK = opt.accent;
  if (opt.ink != null) INK = opt.ink;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const ink = new THREE.Color(INK);
  const scene = new THREE.Scene();
  scene.environment = studioLight(renderer);
  scene.fog = new THREE.Fog(INK, 8, 44);
  const camera = new THREE.PerspectiveCamera(WIDE_FOV, 1, 0.1, 200);

  const sky = new THREE.HemisphereLight(0xe6e2dc, 0x15130f, 0.2);
  const lamp = new THREE.SpotLight(0xfff6ec, 260, 40, 0.45, 0.6, 1.6);
  lamp.position.set(2, 16, 3);
  lamp.target.position.set(0, 0.6, 0);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(2048, 2048);
  lamp.shadow.bias = -0.0004;
  lamp.shadow.camera.near = 8;
  lamp.shadow.camera.far = 24;
  scene.add(sky, lamp, lamp.target);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(80, 96), new THREE.MeshStandardMaterial({ color: 0x1f1d1b, roughness: 0.9, envMapIntensity: 0 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.MeshBasicMaterial({ map: softSpot(), color: PINK, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.01;
  scene.add(halo);

  standCrowd(scene);
  const hero = standHero();
  hero.root.position.set(1, 0, 0);
  scene.add(hero.root);

  const sketch = new THREE.WebGLRenderTarget(1, 1, { depthTexture: new THREE.DepthTexture(1, 1) });
  const facing = new THREE.MeshNormalMaterial();
  const occluder = new THREE.ShaderMaterial({
    vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'void main() { gl_FragColor = vec4(0.5, 0.5, 1.0, 0.0); }',
  });
  const pen = new THREE.ShaderMaterial({
    ...LINEWORK,
    uniforms: {
      facing: { value: sketch.texture },
      depth: { value: sketch.depthTexture },
      texel: { value: new THREE.Vector2(1, 1) },
      line: { value: new THREE.Color(LINE) },
      width: { value: 1 },
      near: { value: camera.near },
      far: { value: camera.far },
      fogNear: { value: 8 },
      fogFar: { value: 44 },
      strength: { value: 1 },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const linework = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pen);
  linework.frustumCulled = false;
  const flat = new THREE.Camera();

  const target = new THREE.Vector3();
  const lookAhead = new THREE.Vector3(0, 2.1, 16);
  let shown = -1;
  let reveal = 0;

  function aim(progress) {
    FLIGHT.getPointAt(progress, camera.position);
    camera.up.copy(UP).lerp(SCREEN_UP_FROM_ABOVE, smooth(span(progress, 0.68, 1)));
    camera.lookAt(target.copy(lookAhead).lerp(LOOK_HOME, smooth(span(progress, 0.2, 0.65))));
    reveal = smooth(span(progress, 0.55, 1));
    scene.fog.near = 8 + 4 * reveal;
    scene.fog.far = 44 - 21 * reveal;
    pen.uniforms.fogNear.value = scene.fog.near;
    pen.uniforms.fogFar.value = scene.fog.far;
    pen.uniforms.strength.value = 1 - 0.5 * reveal;
    halo.material.opacity = 0.14 * reveal;
    lamp.intensity = 260 + 200 * reveal;
  }

  return {
    resize(width, height, pixelRatio) {
      if (!width || !height) return;
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      sketch.setSize(Math.round(width * pixelRatio), Math.round(height * pixelRatio));
      pen.uniforms.texel.value.set(1 / sketch.width, 1 / sketch.height);
      pen.uniforms.width.value = 0.75 * pixelRatio;
      camera.aspect = width / height;
      camera.fov = Math.max(WIDE_FOV, THREE.MathUtils.radToDeg(2 * Math.atan(0.27 / camera.aspect)));
      camera.updateProjectionMatrix();
      lookAhead.y = 2.1 + 0.2 * (camera.fov - WIDE_FOV);
      shown = -1;
    },
    frame(progress, seconds) {
      if (progress !== shown) {
        shown = progress;
        aim(progress);
      }
      hero.pose(seconds, Math.PI - 0.9 * (1 - reveal));

      scene.background = null;
      renderer.setRenderTarget(sketch);
      renderer.setClearColor(0x000000, 0);
      camera.layers.set(CROWD);
      scene.overrideMaterial = facing;
      renderer.render(scene, camera);
      renderer.autoClear = false;
      camera.layers.set(HERO);
      scene.overrideMaterial = occluder;
      renderer.render(scene, camera);

      scene.overrideMaterial = null;
      scene.background = ink;
      camera.layers.enableAll();
      renderer.setRenderTarget(null);
      renderer.autoClear = true;
      renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      renderer.autoClear = false;
      renderer.render(linework, flat);
      renderer.autoClear = true;
    },
    warm() {
      return renderer.compileAsync(scene, camera);
    },
    dispose() {
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
