---
name: scroll-pitch-site
description: Turn a pitch deck or a pitch story into a scroll-driven pitch website where scrolling plays the animations - pinned stages with beat tables (a drop falls and floods the page with the brand colour, two hands meet, one line per scroll step, a product part builds the logo letter by letter, a legacy backstory reveals the launch film's name), animated SVG product scenes for the deck (one brain wakes several robots, A versus B, counters), snap stops so no key slide is skipped, and fast navigation (chapter rail, arrow and number keys, Skip on long scenes, chapter overview). Ships a tested engine (engine.js + engine.css + demo.html), the motion catalog and the hosting rules (noindex, no-cache, clean slug with redirects). Use when asked to make a pitch site, a scroll version of a deck, scrollytelling for a client pitch, to animate deck slides, to fix skipped slides or slow navigation on a scroll site, or to add a new scroll motion. Triggers - pitch site, scroll site from the deck, scroll animation, animate this slide, slide is skipped, jump between blocks, chapter navigation.
---

# Scroll pitch site

Stage: story and texts (`pitch-strategy-story`) -> stills (image pipeline) -> **deck animations and scroll site** -> PDF (`site-to-pdf`).

## This project first (binding)
1. **Study this project.** Read the approved deck/story, the brand's palette, fonts and the product detail that carries the accent. The site follows the deck slide by slide; it never invents a new story.
2. **Learn from this project's results** in its `LESSONS.md` (what the user said about speed, skipped slides, each motion).
3. **Stay inside this project.** No images, fonts or copy from another pitch.
4. **Examples here are samples.** "Brightloop" and its ovens in `kit/demo.html` are invented.
5. **Improve the skill, not a memory of one project:** new motions go to `references/MOTIONS.md` without client names.

## Kit (`kit/`)
- `engine.js` - `ScrollPitch({snaps, longStages, thumbs, header, lightClass})` returns `drive(section, fn(p, pinH))` plus `range`, `eo` (ease out cubic), `ss` (smoothstep). Contains Lenis smooth scroll, beat snaps (one wheel gesture = one beat), arming (no snaps from restored scroll or jumps), reveals (`[data-reveal]` -> `.is-in`), `[data-fit]` big words shrink to the column, and the navigation.
- `engine.css` - tokens (`--ink --paper --acc --mono --pp --ser`), `.stage/.pin`, rail, Skip, overview.
- `demo.html` - working sample: drop -> flood -> new line, one-line-per-step stage, chapters, keys, overview. Copy it as the start.
Copy the kit into the project (or the site repo) and set the tokens; never edit the kit inside a project, extend it.

## Build order
1. **Map deck -> sections.** One `<section>` per slide; a slide with motion becomes `<section class="stage" id="..." style="height:N00vh"><div class="pin">...</div></section>` (about 100vh of scroll per beat). Mark chapters with `data-ch="Name"` (max 10, keys 1..0 reach them).
2. **Write the beat table first** as a comment above each `drive()`: progress ranges and what happens, e.g. `0.30-0.45 drop falls`. Then code it with `range(p,a,b)` + easing. Every value is a function of `p` only: scrolling back plays it backwards.
3. **Snaps:** put a stop on every beat the viewer must see (`snaps:{open:[.06,.2,.46,.97]}`); `null` = one stop per `.line`. A single key slide that gets skipped (a short section between two long stages) gets `[0]`. Do not slow the whole site to fix one skipped slide.
4. **Navigation:** always add rail + keys + Skip + overview on pitch sites longer than ~10 screens. Overview thumbnails: 640x360 jpgs of each chapter (cut from the PDF pages), set via JS.
5. **Check** with headless Chrome (Playwright): screenshots at 4-6 progress points per stage on 1440 and 390 wide, page errors empty, keys and overview work. Look at every shot.
6. **Host:** own hosting site per pitch domain, `noindex,nofollow` header, `Cache-Control: no-cache` on html and extensionless paths (so edits show at once), clean slug (`/client`), old/variant slugs as redirects. Deploy is manual; repo owner merges, we push a branch and PR.

## Motions
See `references/MOTIONS.md`: drop -> flood, hands meet with a closing circle, line stage, product part builds the logo, legacy backstory, hall reveal (3D with still fallback), SVG product scenes and counters for the deck.

## Rules
- Monochrome until the turn; the accent appears once, small, then floods.
- Performance: animate only `transform`, `opacity`, `scale`/`translate`, `clip-path`; skip work when the section is off screen (`drive` does). Heavy 3D loads on approach, measures frame time and falls back to a still.
- `prefers-reduced-motion`: no Lenis, no snaps, final states shown.
- Print/PDF: the rail, Skip and overview are hidden; stages print their final state.
- **Pitfall:** `display:grid; place-items:center` on all sections collapses a block `.pin` to zero width in current Chrome. Use `section:not(.stage)` for centering and give `.pin` `width:100%`.
- **Pitfall:** a stage's first line must be visible at progress 0 (and the last at 1), or a jump lands on an empty screen.
- No small labels, no long dashes, no invented numbers (see `pitch-strategy-story`).
- Keep each version (`/client` = chosen, `/client-v1` = previous) and say which link is which.
