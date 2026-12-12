# Scroll and slide motions

Each card: what the viewer sees, the beat table, the code core, pitfalls. All values come from progress `p` (0..1) through a pinned stage, via `drive()` from `kit/engine.js`. Brand and copy in examples are invented.

## 1. Drop -> flood -> hands meet (the colour turn)
**Sees:** a grey world; one small drop of the accent falls from the product's tip; it grows until the screen is the accent; the colour closes into the point where a human hand and the product meet; a glow; the new line rises.
**Beats:**
```
0.00-0.28 the grey world settles, headline
0.28-0.38 world goes grey, the product fades in
0.36-0.48 "But X is unique"
0.48-0.58 the drop falls from the tip
0.58-0.70 the drop grows until the screen is the accent
0.70-0.76 full colour
0.74-0.92 colour closes into the touch point, hands slide in from both sides
0.88-1.00 glow, the new line in 2 parts (top from above, bottom from below)
```
**Core:**
```js
const f=range(p,.48,.58), grow=range(p,.58,.7);
drop.style.translate=`-50% ${-50+(-330+330*eo(f))}%`;            // falls from above the tip
drop.style.scale=String((.3+.7*eo(range(p,.48,.52)))*(1+grow*grow*90)); // quadratic growth fills the screen
flood.style.opacity=range(p,.66,.7);                               // a flat layer hides the scaled drop's edge
const m=eo(range(p,.71,.86)), shift=(1-m)*18;                      // hands meet
hL.style.transform=`translate3d(${-shift}vw,0,0)`; hR.style.transform=`translate3d(${shift}vw,0,0)`;
const rad=(1-ss(range(p,.7,.75)))*Math.hypot(innerWidth,innerHeight)*1.1;
flood.style.clipPath=`circle(${rad}px at ${cx}px ${cy}px)`;        // colour closes into the touch point
```
**Pitfalls:** scale the drop, don't resize it; switch to the flat flood before the drop's edge shows; the touch point (cx, cy) is measured from the hands image box every frame.

## 2. One line per step (nightmares, hooks, questions)
**Sees:** one big line at a time, the background image follows, counter `01 / 05`.
**Core:** `x = range(p,.04,.96)*n`; line i: `t=x-i`, opacity `range(t,0,.18)*(1-range(t,.82,1))`, rises 40px in and out. Hold the first line at t<.18 and the last at t>.82. Snaps `null` = one stop per line.
**Variant:** the same sentence with one word changing ("...of every bakery: NIGHT SHIFTS." -> "...every cafe: NO STAFF.").

## 3. The product builds the logo (gripper picks letters)
**Sees:** jumbled dim letters; the brand's product part (two coloured fingertips) hovers, descends, pinches each letter, lifts it into place, releases; at the end it drops under the word and rises into the logo mark.
**Core:** Web Animations API, not scroll: starts once when the block is on screen (`[data-lead]` gets `.is-in`), awaits `document.fonts.ready`, measures final letter boxes, shuffles them into other slots with small rotation, then per letter `hover -> descend -> pinch -> lift (letter animates with it) -> place -> release`. On any error: cancel, show the finished word.
**Pitfalls:** the PDF capture must wait for the whole run (about 10 s); the snap list needs a stop on this slide (`logoSlide:[0]`) or fast scrolling skips it.

## 4. Legacy backstory -> launch film name
**Sees:** a dark stage; a headline ("[Country] gave the world its great [makers]."), names appear one by one from the left, the line "Their legacy made the world around them better.", then "Now it's time for X.", then 3 stills cross-fade and the film name lands: small serif "Introducing", giant NAME, serif "the [product]".
**Core:** beats in pin heights (`u=p*LG`), stills cross-fade by `range(u,a,b)`; names: `on=eo(range(u,.24+i*.036,.42+i*.036))`, `translate3d(${(1-on)*-30}px,0,0)`.
**Pitfall:** between snap beats the eased scroll makes motion uneven; map time through the inverse of the snap easing (`unease`) so the move plays at an even pace.

## 5. Hall reveal (one coloured product among many grey)
**Sees:** a hall full of grey machines, camera pulls back; one in the accent colour. Text: "A hall full of X." -> "You see one."
**Core:** WebGL scene loaded by IntersectionObserver well before the section (`rootMargin:'400% 0px'`), `frame(u,time)` each rAF while visible; a still image under it. Measure average frame time over 50 frames: >42 ms -> drop DPR to 1, still slow -> dispose and keep the still. Handle `webglcontextlost`.

## 6. SVG product scenes for deck slides (no scroll)
The rig, loops, wake scene, hall and the MP4 recorder are ready in the `machine-animation-kit` skill; use it instead of rebuilding.
Built as inline SVG with CSS keyframes that start when the slide gets `.on` (IntersectionObserver). `@media print` stops all animation so the PDF shows the rest pose.
- **One brain wakes several machines:** a glowing core on top, cables drawn with `pathLength="1"` + `stroke-dashoffset 1 -> 0`, one per machine with 1 s delays; each machine goes from 35% opacity grey to full with its accent parts filled; then each loops its own task.
- **A versus B arm:** two identical jointed arms (shoulder, elbow, two fingers as groups with `transform-origin` at the joints, `transform-box:view-box`). A loops and fails (keeps searching), B picks: shoulder/elbow keyframes, fingers close at 35%, the held item appears while the "free" item hides. Same 7 s loop, caption under each.
- **Counters:** `data-to="500" data-fmt="#M+"`, count up over 1.6 s with ease-out when 45% visible; a `?still` URL flag skips all motion for captures.

## Navigation (in the engine)
Rail of dots on the right (hover shows "3 · Name"), dark dots on light sections, grid icon opens the overview of chapter thumbnails; `→`/`←` next/previous chapter (← first returns to the start of the current one), `1..9, 0` chapters 1-10, `O` overview, `Esc` closes; Skip appears inside long stages and jumps past them. Jumps disarm snaps so they land exactly.
