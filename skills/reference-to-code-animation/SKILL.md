---
name: reference-to-code-animation
description: >-
  Turns a motion reference (a social post, screen recording, UI video or product clip) into the same kind of
  animation built in code with three.js. scripts/intake.sh fetches the video and cuts contact sheets and
  transition strips. Every piece is broken down (shape, material, light, motion timing, state change, sound)
  into REFERENCE_ANALYSIS.md before building, each detail maps to a build trick, and the result is a local
  interactive page or MP4 clips, checked in the browser. Use when a user pastes a link or video and wants it
  recreated. Triggers - reference to animation, recreate this UI animation, 3D buttons like this, build these
  toggles in 3D, break the reference into details. Example - "recreate this toggle video" gives an analysis, a
  three.js page and clips.
---

# Reference to code animation

The method: **reference -> details -> build tricks -> code -> check -> clips -> catalog.**
Never build from a style label ("glassmorphism", "neumorphic"); build from the details you actually saw.

## This project first (binding)
- New project: ask once where the folder goes (propose `<drive>/KOSTI PROJECTS/AI pipeline/<Name>/`), then run
  `project-scaffold`. References go to `01_REFERENCES/EXTERNAL/<source>/`, the analysis to `00_BRIEF/REFERENCE_ANALYSIS.md`,
  code to `04_EDIT/interactive/`, clips to `05_FINAL_OUTPUTS/clips/`.
- Brand names, products, copy and prices in the demo are invented. Never copy the reference's names, logos or art.
- Everything is built in code (no downloaded models, images or HDRIs). If real product photos are wanted, they are made
  free on Lovart (unlimited mode) only after the user says yes. Publish, push or spend nothing without a yes.

## 1. Intake
`scripts/intake.sh <x.com status URL | file.mp4> <out_dir>` fetches the post through `api.fxtwitter.com` (x.com itself
needs a login; fall back to the user's Chrome), downloads the largest MP4, and writes `sheet.jpg`, full-res
`still_10/50/90.jpg`, `quad_XY.jpg` transition strips (showcase videos are often a 2x2 split screen) and `frames/` at 4 fps.
Read the post text too: the video is often not what the text says (a link list over a toggle showcase).
Note whether there is an audio stream.

## 2. Breakdown (look before you build)
Open the sheet, the stills and every transition strip. Fill `references/BREAKDOWN_TEMPLATE.md` for every piece:
shape and proportions, material, light and shadow, the moving object, the exact motion of hover / press / travel /
release (frames and seconds), what changes with the state (often the whole page, not just the widget), particles and
small extras, UI type and layout, sound. Then write **"What makes it look good"** as 5-8 concrete points and the timing.
Save it as `00_BRIEF/REFERENCE_ANALYSIS.md` before writing any code. Ask nothing the frames can answer.

## 3. Map details to build tricks
Pick from `references/BUILD_TRICKS.md` (recess, bezel, glass lens, ferrofluid blob, pixel scatter morph, mosaic
scene, ink wave, neon fill, garments, pendulum sway, focus lift, camera tabs, loupe, carousel...). Each detail of the
breakdown gets one trick; anything without a trick is either dropped (say so) or a new trick you add to that file.

## 4. Build
- Interactive pages: copy `code-motion-catalog/kit/interactive/` into `04_EDIT/interactive/`. `lib/core.js` is the realtime
  runtime (one renderer per cell, springs on real dt, raycast, flood material, synthesized sound, `?capture` manual
  clock); `lib/garments.js` builds clothes, shoes, caps, bags. `toggles.js` and `shop.js` are worked samples: copy one and
  change its content block.
- Pin three.js to an exact version in the import map (the kit uses 0.187.0, same as `code-motion-catalog`).
- Film look stays: grain overlay, vignette, ACES tone, a genre font pairing per piece (see the user's font rule).
- Rendered (non-interactive) pieces go through `code-motion-catalog` STAGE kit and `render.mjs` instead.

## 5. Check
- Add a `.claude/launch.json` entry (static node server, free port) and open it with `preview_start`.
- No console errors (`window.addEventListener('error')` collector), no horizontal scroll at 375 px, every cell at 1280x800.
- When the browser pane is hidden, rAF is paused: step frames with `window.__tick(n)` and click with real mouse events.
- Compare against the reference stills side by side; fix framing, exposure (light fabrics blow out first), colour space
  of render targets (tone-map in the sampling shader), z-order of DOM overlays (canvas must not cover them).

## 6. Clips
`capture.mjs` (in the interactive kit) opens the page with `?capture`, moves a real puppeteer mouse along a script per
scene, steps exact frames and writes `05_FINAL_OUTPUTS/clips/<scene>.mp4` (30 fps). `ONLY=a,b` records some scenes.
Look at a contact sheet of every clip before sending (a stalled capture shows as identical frames; rerun it).
Show stills and clips to the user, then STOP for feedback.

## 7. Catalog
If the user likes it, offer to add each piece to `code-motion-catalog/references/CATALOG.md` as a style card (look, idea
that makes it work, build, motion, pitfalls, good for), in English, without project names. Do it only on a yes.

## Examples

**Example 1: Recreate a toggle**
- Request: "Here is a screen recording of a glossy day/night toggle. Build the same thing in code."
- What happens: Runs scripts/intake.sh to produce sheet.jpg, stills and transition strips, then fills the breakdown template and saves 00_BRIEF/REFERENCE_ANALYSIS.md with 5 to 8 points on what makes it look good. It builds the page from the kit into 04_EDIT/interactive/ with invented names and copy, and checks console and phone width.

**Example 2: Clips and catalog**
- Request: "Record a clip of it and add the style to the catalog."
- What happens: Records MP4 clips with scripted mouse moves into 05_FINAL_OUTPUTS/clips/. After a yes it adds the result to code-motion-catalog as a style card.
