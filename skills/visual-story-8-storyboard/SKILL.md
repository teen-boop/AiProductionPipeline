---
name: visual-story-8-storyboard
description: >-
  Step 8 of 8 of the visual-story pipeline: the final storyboard. Produces a shot list table, numbered
  storyboard panels with slug lines, a color-coded motion layer (body, camera, framing, lighting, VFX) and the
  assembled Seedance animation prompt. Use only when the script is final, the design guide is locked, scene
  stills are face-locked and reference tests passed. Triggers - storyboard, shot list table, motion
  annotations, seedance prompt, final storyboard, animation prompt. Example - "Make the storyboard for scene
  3" gives a shot list, panels with captions, a motion layer and a CAMERA/LOOK/STYLE/CHARACTER/SETTING/SCENES
  prompt.
---

# Visual story — Storyboard (the production-ready step)

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief or script, every file in its references folder (images, video frames, saved prompts and their notes) and the results already approved in it. Say what you see in concrete terms before generating or writing anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked, the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project, brand or earlier job: no images, fonts, prompts, names or folders from elsewhere. What is missing comes from this project's own sources or from the user.
4. **Examples here are samples.** Every name, date, place or line used as an example in this skill is invented sample data. Do not carry it into the work.
5. **Improve the skill, not a memory of one project.** When a lesson would help any project, propose it to the user as a general rule with no project names in it.

**This is the last step, and it goes straight into production.** Do it ONLY when all of these are
true:
- the script is final and segmented into numbered scenes (`visual-story-2-script`),
- the **Production Design Guide is locked** — every character/location/prop has an approved design
  sheet, plus the NOTES FOR ART DEPARTMENT (`visual-story-4-references`),
- the scene stills are generated and faces are locked/replaced (`visual-story-6-production`),
- the reference tests have all passed.

By this point it's clear which shots the scene needs and which movements to add. **The storyboard is
where those get committed, not explored** — no experimenting with look or identity here; that's
already locked upstream. Full format spec in `references/storyboard-formats.md` and
`references/seedance-storyboard-format.md` — read both.

## Hard requirements

- **The face must be IDENTICAL to the real reference in every panel.** This is the top priority. A
  storyboard whose face has drifted from the real actor is a failure, no matter how good the layout.
  So on every storyboard generation, attach BOTH the character's **real face photo** AND the approved
  finished still (and the character sheet if one exists), and append the mandatory face clause:
  *"Maintain precise facial proportions and identity, and keep the eye color exactly as in the
  reference — use my image with accurate face 100%."* Attaching only the finished still is NOT enough
  — the real face photo must be in the attachment set, exactly as in the character-lock rule from
  `visual-story-4-references`. In a multi-panel grid this matters more, not less: the face has to hold
  identical across all 12 panels.
- **At least 12 panels per storyboard sheet**, on one image (3×4 or 4×3 grid). Not 6, not 9 — 12
  minimum. Break the scene's beats finer if needed to reach 12.
- **Every panel has a description** — slug line + ACTION/DIALOGUE, exactly like the reference boards.
- **Every panel states a camera movement** — static/push/pull/pan/tilt/track/orbit/handheld. Required
  on each panel, even "static."

## Produce, in this order

1. **Shot list (table) — 12+ rows.** One row per shot:
   `# | Size | Angle | Camera move | Subject | Action/Dialogue`. Camera move is a required column.
   This is the coverage plan; every row becomes a frame. (Sizes: WS/MWS/MS/MCU/CU/OTS/etc.)
2. **Storyboard frames — 12+ panels.** Numbered panels, each with a slug-line header
   (`1. EXT. CLOCK TOWER — WIDE ESTABLISHING SHOT`), the frame drawn in a consistent style (clean
   sketch OR the finished film look — attach design-guide sheets if finished-look), an
   `ACTION / DIALOGUE:` caption, and a `CAM:` camera-move label. Generate the frames CLEAN (no baked
   text — it garbles); the slug lines / captions / camera-move labels / motion arrows are composited
   as a layout/overlay pass, numbered to match the panels.
3. **Motion annotations — the movements layer (the bridge to animation).** Colored arrows over each
   frame, standard legend printed on the sheet:
   - **RED = body movement**, **BLUE = camera movement**, **GREEN = framing/composition**,
     **ORANGE = lighting direction**, **YELLOW = VFX/energy**.
   - Each panel also carries shot# + framing + **lens** (`1. WIDE DIAGONAL 24mm`).
   - Draw trajectories, not just poses.
4. **Assemble the Seedance prompt** from all three: the shot list gives the beats, the annotations
   give the movement. Each color maps to a section of the dense prompt — RED→SCENES action,
   BLUE→CAMERA, GREEN→shot size/lens per beat, ORANGE→LOOK, YELLOW→inline `[VFX:]` tags. Nothing
   about the motion is invented at the Seedance stage; it's decided and drawn here first.

## The style-match rule (still the thing that breaks everything if ignored)

The written Seedance `LOOK`/`STYLE` sections, the storyboard frames, and the finished stills must all
describe the SAME world — palette, lighting, film stock — anchored to the design guide's NOTES FOR
ART DEPARTMENT. The storyboard plans motion; the design guide owns the look; they must agree.

## Tooling — which engine, and the one real gotcha

**nano-banana-pro via Lovart works fine and free** for single-image generations AND multi-panel
sheets (turnarounds, storyboard grids) — a dependable choice for everyday work (character
shots, 4-panel location/prop turnarounds, multi-panel grids). Lovart's CLI
does route everything through its `chat` (agent) endpoint, but for nano-banana that has been reliable
and cost-free. Default to it: `--prefer-models '{"IMAGE":["generate_image_nano_banana_pro"]}'`.

Two genuine gotchas, both verified live — the distinction is by MODEL, not by "agent vs not":
- **GPT Image 2 on Lovart is paid and step-gated.** The Lovart agent runs it per-panel and prompts
  for paid-credit confirmation each step, and its first output can be a single
  portrait, not a grid. So do NOT use GPT Image 2 via Lovart for a multi-panel storyboard. If GPT
  Image 2 is specifically wanted, use **Krea's direct `generate_image` with `openai/gpt-image-2`**
  (one generation, no agent) — paid, but predictable.
- **Occasional text-only flake on complex multi-panel prompts** — the Lovart agent sometimes responds
  with text and no artifact. Per platform notes this is transient; a straightforward re-submit
  (phrased "generate one image now: ...") usually triggers the generation. If it flakes twice, switch
  to Krea direct `generate_image` (`google/nano-banana-pro`) rather than burning more attempts.

## When done

The scene has a shot list + storyboard frames + motion annotations + an assembled Seedance prompt,
all style-locked to the Production Design Guide. This is production-ready. The actual Seedance video
generation is the paid step that follows, driven by the prompt this step produced.

## Examples

**Example 1: Storyboard a scene**
- Request: "Make the storyboard for scene 3."
- What happens: The skill checks the preconditions, then produces in order: the shot list table, storyboard frames with slug-line headers and ACTION and DIALOGUE captions, and the motion-annotated layer.
  The real face reference is attached to every panel generation and the style matches the design guide.

**Example 2: Animation prompt**
- Request: "Now give me the animation prompt."
- What happens: The skill assembles the dense Seedance prompt in the CAMERA, LOOK, STYLE, CHARACTER, SETTING and SCENES format from the approved panels and motion layer.
  It follows references/seedance-storyboard-format.md.
