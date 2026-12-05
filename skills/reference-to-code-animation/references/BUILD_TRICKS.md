# Build tricks (three.js, realtime)

Every trick names where it lives in `code-motion-catalog/kit/interactive/` so it can be copied, not rewritten.

## Surfaces and depth
- **Recess cut into a surface** (`core.recess` + `core.surfaceWithHole`): a closed extruded rounded shape drawn
  `BackSide` shows only its inner walls and floor, i.e. a hole. The surface plane gets a matching hole. Lighting then
  shades the top wall dark and the bottom wall lit for free.
- **Bezel / rim** (`roundedShape` with a hole, ExtrudeGeometry with a big bevel): thick cream bezel, thin white rim.
- **Soft contact shadow** (`core.softShadow`): a blurred rounded rect on a plane under the object; softer and cheaper
  than shadow maps, works on a transparent canvas.
- **Inner shadow of a capsule scene**: in the scene shader, darken by the distance to the capsule edge
  (`d = r - length(max(abs(p) - (half - r), 0))`).

## Materials
- **Glass lens / bubble that magnifies**: `MeshPhysicalMaterial` with `transmission: 1`, `thickness` about the diameter,
  `ior 1.33-1.45`, `clearcoat 1`. Transmission refracts every opaque object behind it, including ShaderMaterial scenes;
  pixel or mosaic content makes the bending readable. `iridescence` for a soap-bubble rim.
- **Ferrofluid blob**: indexed sphere (`mergeVertices(IcosahedronGeometry(1, 28))`) displaced on the CPU every frame:
  wobble noise; stretch along velocity (x * (1 + s), y, z / sqrt(1 + s)); a tail pulled behind; spikes as
  `sum(pow(dot(n, dir_i) - 0.9, 3))` over ~30 fibonacci directions, amount = night state. Black, roughness 0.07,
  clearcoat 1, strong env.
- **Ceramic / frosted tile**: `RoundedBoxGeometry`, physical material, colour and roughness lerped by state.
- **Fabric**: garments.js, `sheen` with a lighter sheen colour, roughness by fabric, `envMapIntensity 0.45` (fabrics
  look grey and washed out with full env light).

## State change
- **Pixel dissolve between two scenes**: per pixel cell threshold `uv.x * 0.62 + hash(cell) * 0.38` against progress.
- **Three-state crossfade** (day -> sunset -> night) with per-tile delay hash.
- **Ink wave over the page** (`core.floodMaterial`): surface colour flips inside a growing noisy circle around the knob;
  set from / to colours at each switch, radius eased 0 -> 16 in about 1.1 s.
- **Pixel icon scatter morph**: InstancedMesh of small boxes; icon A and B pixel lists sorted by angle; each instance
  lerps A -> B with an arc offset `sin(pi * u)` (random direction, lift, spin) and its own delay; drive by knob progress.
- **Neon fill**: SDF capsule shader on the groove floor from the left end to the knob, core + exp halo, additive;
  a point light follows the fill so the groove walls glow.
- **Underglow**: additive radial sprite under the tile edge, colour and side flip with the state (cyan below at night,
  warm above by day).

## Motion and physics
- **Springs on real dt** (`core.Spring`, substeps at 240 Hz): knob progress (k 70-150, c 13-17 for a small overshoot),
  press (k 520, c 30), hover (k 220, c 22).
- **Overshoot into squash**: clamp the knob at the track ends and turn the leftover into squash instead of travel.
- **Toggle rig** (`toggleRig` in toggles.js): click = switch, drag = follow the pointer on the knob plane and snap at 0.5,
  Space / Enter on the focused cell, the background flips once the knob passes the middle.
- **Pendulum sway** (shop.js rope): `th'' = -14 sin(th) - 1.6 th'`, the pointer's world x velocity adds to `th'` while it is
  inside a garment's bounds; a separate yaw spring for twist.
- **Focus lift**: per item spring 0 -> 1 lerps home -> a point in front of the camera, scales up, yaw idles; everything else
  fades to 0.2 opacity and the DOM headline blurs.
- **Camera tabs**: six springs (position + target) per section; on narrow screens push the camera back along the view axis.
- **Carousel**: index spring; dragging sets the target, release snaps with a little velocity carry-over; item x is a piecewise
  function of the distance to the centre (left items fly out fast, right items stack and recede).

## Extras
- **Loupe**: second camera with a narrow fov aimed at the hit point renders into a render target (`colorSpace` sRGB),
  shown on a round shader plane facing the camera; include `tonemapping_fragment` + `colorspace_fragment` in that shader
  or colours shift.
- **Hotspots / tags in DOM**: project 3D anchor points every frame (`vector.project(camera)`), DOM buttons follow.
- **Droplets**: a pool of small emissive spheres spawned behind a fast knob, reabsorbed when it passes over them again.
- **Sound** (`core.sfx`): tick (press), whoosh (travel), thock / glass / goo / blip (arrival); silent until the first click.

## Pitfalls seen
- A canvas appended after the overlays covers them: give overlays `z-index` above the canvas.
- Extrude caps are a few huge triangles: subdivide the caps before puffing them (garments.js `subdivideCaps`).
- Spline outlines explode the vertex count (`curveSegments` x points): keep curveSegments around 5.
- Light colours burn out under ACES: lower key light and exposure (0.85-0.9) for pale products.
- A flood material started at full radius shows night at load: start with day -> day colours.
