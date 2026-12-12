---
name: machine-animation-kit
description: Animate machines and robots in code for decks, pitch sites and short clips, with no generation credits - a jointed SVG arm rig drawn and posed in code (shoulder, elbow, two fingers, an item to pick), keyframe loops built from pose tables (pick, search and fail, sort, idle), ready scenes (A versus B "needs training vs learns", one brain wakes several machines through drawn cables, count-up numbers), a scroll-driven three.js hall full of grey machines with one hero in the accent colour, and a frame-accurate recorder that turns any of them into MP4 (CSS animations and JS counters on one virtual clock). Use when a slide or a site needs a robot, arm, gripper or machine that moves, when asked to animate a product comparison or "one brain, many machines", to make a hall or crowd of machines with one standing out, to count up numbers on a slide, or to export a deck animation as video. Triggers - animate the robot, robot arm animation, A vs B animation, brain wakes the robots, hall of robots, you see one, count up numbers, record the slide animation to mp4.
---

# Machine animation kit

Stage: story (`pitch-strategy-story`) -> **animated machine scenes** -> into a deck slide, a scroll site (`scroll-pitch-site`) or a clip (edit stage).
For product hero shots and 3D explainers in general use `code-motion-catalog`; this kit is for jointed machines and robots that do a task.

## This project first (binding)
1. **Study this project.** Look at the client's real machines in their photos and footage: which joints, which colour parts (that colour part is the accent), what task they really do. Never animate a task the product doesn't do.
2. **Learn from this project's results** in its `LESSONS.md`.
3. **Stay inside this project.** No client colours or copy from another job.
4. **Examples here are samples.** "Brightloop" ovens and all numbers in the demos are invented.
5. **Improve the skill, not a memory of one project:** new rigs, loops and scenes go to `references/CATALOG.md` without client names.

## Kit (`kit/`)
- `rig.js` - `Rig.arm({id, cls, accent, fingertips, item, held})` returns SVG markup of a jointed arm (metal gradients, joints with highlights, a floor shadow). `Rig.loop(cls, keys, seconds, {delay, ease})` writes the keyframes from a pose table: each key `{at:0..1, sh, el, f, item, held}` (shoulder and elbow rotation in degrees, finger opening -14 open .. 6 closed, item/held visibility). `Rig.start()` adds `.on` to `[data-anim]` blocks when 45% visible and starts `[data-to]` counters; `?still` in the URL shows the final state without motion; print shows the rest pose.
- `demo.html` - A versus B (A searches and gives up, B picks the item it has never seen) and the wake scene (core pulses, cables draw one by one, each machine turns from grey to colour and starts its own task, numbers count up).
- `machine-hall.js` - three.js module: `createHall(canvas, {accent, ink})` -> `resize(w,h,dpr)`, `warm()`, `frame(u, seconds)`, `dispose()`. Grey line-drawn hall of arms, humanoids, quadrupeds, palletizers, shelf pods; the camera flies from floor level up to a top view where one arm has accent fingertips and glows. `hall-demo.html` drives it by scroll with "A hall full of X." -> "You see one."
- `record.mjs` - `node record.mjs <url> <out.mp4> --sec 7 --fps 24 --el ".slide.avb"`: pauses every CSS animation and sets its exact time per frame, runs JS (performance.now, rAF) on the same virtual clock, screenshots the element, encodes with ffmpeg. Copy it next to a `playwright-core` install to run.

## Workflow
1. **Pose table first.** Write the loop as a table (time -> shoulder, elbow, fingers, item) in a comment, then pass it to `Rig.loop`. A readable task has: wait, reach, close fingers, item switches from floor to hand at the same frame, carry, release, return. Keep one loop length for machines shown side by side so they stay in sync.
2. **Colour rule:** grey machines are the world; the accent appears only on the hero (fingertips, a pad, a core) and on what the hero's brain touches (cables, glow).
3. **Start on view:** animations run when the slide is on screen (`data-anim`), not on page load; the deck PDF prints the rest pose.
4. **Check** with headless Chrome: record 1 frame a second to a sheet and look: no joint flies apart (wrong `transform-origin`), the item never floats, fingers close on the item.
5. **Export** with `record.mjs` for clips or a deck video version; 24 fps, 7 s loops.

## Pitfalls
- SVG groups rotate around their own box unless `transform-box:view-box` + `transform-origin` in viewBox pixels (the kit sets them).
- Item handover must be `steps(1,end)` on the same keyframe for `item` and `held`, or both show for a moment.
- `renderer.compileAsync` (the hall's `warm()`) can stall on software GL (headless, old machines): race it against a 4 s timeout and render anyway; on the live site keep a still image under the canvas and drop to the still if frames take >42 ms.
- A counter like "1 in 53,000" counts up from "1 in 0": fine in motion, but use `?still` for captures.
- Ratios and counts on screen are client facts: real and sourced only (see `pitch-strategy-story`).

## Catalog
`references/CATALOG.md` - the scenes, their beat timing and when to use each.
