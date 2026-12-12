---
name: code-animation-kit
description: Make animations in code for any subject - decks, pitch and landing pages, slides, short clips - with no generation credits. Jointed objects of any kind (an arm, a lamp, a crane, a character limb, a door, a book cover) drawn as SVG skeletons and moved by pose tables; entrances for cards, text, images and drawn lines in a set order; count-up numbers; ready scene recipes (A versus B, one source wakes many things, hook or story card reveals); a three.js "one among many" scene (a field of grey look-alikes of anything - people, products, houses, objects - with one hero in the accent colour while the camera rises); and a frame-accurate recorder that turns any of them into MP4. Use when a slide, page or clip needs something that moves, to animate a comparison, a "one thing powers many" idea, cards or text appearing, numbers counting, a crowd with one standing out, or to export an HTML animation as video. Triggers - animate this slide, animate the cards, make it move, pose animation, A vs B animation, one among many, you see one, count up, export the animation to mp4.
---

# Code animation kit

Animations built in HTML, SVG, CSS and three.js: every frame is exact, the brand's colours and type are real, nothing is generated. Used by `scroll-pitch-site` (pages), decks and the edit stage (MP4). For product hero shots and 3D explainers use `code-motion-catalog`; for motion graphics in video use `motion-graphics-director`.

## This project first (binding)
1. **Study this project.** The subject, its real parts and colours come from the project's own references (photos, product shots, the brand's accent). Animate only what the subject really does.
2. **Learn from this project's results** in its `LESSONS.md`.
3. **Stay inside this project.** Nothing from another project or client: no colours, copy, shapes or files.
4. **Examples here are samples.** Every word, number and object in `kit/` demos is invented.
5. **Improve the skill, not a memory of one project:** new rigs, recipes and fixes go to `references/CATALOG.md` with no project or client names.

## Kit (`kit/`)
| File | What it does |
|---|---|
| `rig.js` | `Rig.svg(spec, cls)` draws a skeleton: a tree of parts, each with a pivot, SVG, children, optional `top` and `hidden`. `Rig.loop(cls, keys, seconds, {delay, ease, fade})` writes the animation from a pose table: per key `{at:0..1, part: degrees}` or `{part:{r, x, y, s, o}}`. Presets to copy: `Rig.presets.arm()`, `Rig.presets.lamp()`. |
| `reveal.js` | `Reveal.start()`: blocks with `data-anim` get `.on` when 45% visible. Inside: `data-in="left/right/up/down/scale/fade/wipe"` entrances, `data-card` groups that stagger as units, `data-draw` paths that draw themselves, `data-o` order, `data-gap`, `data-start`, `data-card-gap`, `data-dur` timing; `data-to` + `data-fmt` + `data-d` counters. `?still` or print = final state. |
| `crowd.js` | `createCrowd(canvas, {accent, ink, line, build, hero, rings, slot, path, heroScale})`: one among many. `build(kit, rng, i)` returns any crowd member from primitives (`kit.box/cyl/sphere/cone/torus`, `kit.mesh(geo,'fill'/'light'/'accent')`); default = assorted objects. `frame(u, seconds)` flies the camera from eye level to above. |
| `record.mjs` | `node record.mjs <url> <out.mp4> --sec 7 --fps 24 --el "<selector>"`: page time frozen from load, every CSS animation and transition set to the exact frame time, JS (performance.now, rAF) on the same virtual clock, ffmpeg encode. Copy next to a `playwright-core` install. |
| `demo.html` | A versus B (arm preset), one source wakes many (arm + two lamps, drawn lines, counters), four hook cards entering in order. |
| `crowd-demo.html` | `?set=objects` (default builders) and `?set=people` (a custom builder and hero) on a scroll stage. |

## Workflow
1. **Pick the recipe** from `references/CATALOG.md` by what the beat must say.
2. **Draw or reuse the subject.** For a jointed thing, copy a preset and change parts and pivots (pivot = the joint's centre in viewBox pixels). For a crowd, write `build` and `hero` from primitives in the subject's shape.
3. **Pose table first.** Write the loop as a table (time -> each part) in a comment, then pass it to `Rig.loop`. Hand-overs (an item leaves the floor and appears in the hand) happen on the same key with opacity, which jumps by default.
4. **Order the entrances** with `data-o` and the block timing; the main word lands last or biggest.
5. **Check:** record 1 frame a second to a contact sheet and look at every frame (parts stay attached, nothing floats, text never shows before its entrance, final frame complete). `?still` for stills and PDFs.
6. **Export** with `record.mjs` when the scene goes into a video.

## Pitfalls
- SVG parts turn around their own box unless `transform-box:view-box` and `transform-origin` in viewBox pixels (rig.js sets both from the pivot).
- Never set `opacity` on an element that has `data-in`: a more specific rule overrides the entrance and it shows from frame one. Use colour alpha instead.
- `renderer.compileAsync` can stall on software GL (headless, old laptops): race `warm()` against a 4 s timeout; on live pages keep a still image under the canvas and drop to it when frames take >42 ms.
- A screen recorder drops frames and catches transitions mid-way; use `record.mjs` (it freezes page time from the first frame).
- Counters count from 0 ("1 in 0" for a ratio format): fine in motion, use `?still` for captures. Numbers on screen are the client's real, sourced facts only.
