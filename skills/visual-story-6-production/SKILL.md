---
name: visual-story-6-production
description: >-
  Step 6 of 8 of the visual-story pipeline: writes the STYLE LOCK block, makes a master shot per scene,
  generates every mini-scene's coverage with locked references attached, and uses "Change to..." for
  sequential shots plus a scene continuity lock. Use after the references and establishing shots exist and
  scene stills are needed. Triggers - scene production, style lock block, master shot, coverage, change to,
  generate the scene. Example - "Produce scene 3" gives a scene state sheet, a master shot and 5 coverage
  stills with the same chairs, light and props.
---

# Visual story — Step 4: Scene production

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief or script, every file in its references folder (images, video frames, saved prompts and their notes) and the results already approved in it. Say what you see in concrete terms before generating or writing anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked, the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project, brand or earlier job: no images, fonts, prompts, names or folders from elsewhere. What is missing comes from this project's own sources or from the user.
4. **Examples here are samples.** Every name, date, place or line used as an example in this skill is invented sample data. Do not carry it into the work.
5. **Improve the skill, not a memory of one project.** When a lesson would help any project, propose it to the user as a general rule with no project names in it.

**Step 4 of 5.** Before this: `visual-story-4-references` (approved reference sheets for every
character/location/prop must exist). After this: `visual-story-7-platform-qc`.

Full mechanics, prompt skeletons, and worked examples are in `references/prompt-engineering.md` —
read it; this SKILL.md is the checklist.

## Build the STYLE LOCK block first (once per project)

After the style references and first approved masters exist, write a STYLE LOCK block (photographic
mode, light, depth of field, atmosphere, palette, film/technical, aspect ratio) and paste it
**verbatim** into every production prompt. Never re-derive the look from memory per-prompt — that's
how drift creeps in over a long shot list. Template in `references/prompt-engineering.md`.

## Scene continuity lock (run before writing the scene's prompts)
Run `scene-continuity-lock` for every multi-shot scene: build the scene state sheet (who sits where on
which furniture, props and their states, light, camera axis and mirroring for reverse shots), check each
prompt against the previous and the next one, paste the CONTINUITY block verbatim into every prompt,
and QC each generated frame against it. Background wall per shot comes from `location-room-map`.

## Master shot + continuity per scene

- The first approved wide/establishing shot of a location is that scene's **master** — attach it
  (plus the location reference sheet from step 3) to every other shot in the scene, not just
  re-described in text.
- **Weather/physical-state propagation:** if the master shows rain/snow/mud, every character
  entering that space afterward shows visible evidence of it (wet hair, damp fabric) — stated
  explicitly, not left to the model.
- Every locked visual detail (a stain, a torn sleeve, a prop, a hairstyle state) is copied
  **verbatim** across every prompt in the same mini-scene.

## Attach references on every generation

For each shot, attach: the scene's master shot → each in-frame character's sheet + real face photo +
approved portrait → each in-frame location/prop reference sheet. One face photo per person in a
multi-character frame. (Character-lock attachment order detail lives in step 3's
`character-lock.md`.)

## "Change to..." for sequential coverage within a mini-scene

To build the next beat of a mini-scene (wide→close-up, gaze shift, next action, or relocating an
established look), use an already-approved shot as a reference and write a prompt starting with
"Change to [the next beat]: keep/same [restated costume + identity details]." Always also attach the
character's real face photo, even alongside the base image. This depicts the next beat of ACTION in
the same continuous scene — not an unrelated alternate. Full technique + the three variant types
(reframe / redirect gaze / relocate) in `references/prompt-engineering.md`.

## Prompt series per mini-scene

Each mini-scene gets one anchor prompt plus additional prompts scaled to how many discrete actions
happen in it — a simple establishing beat needs 1–2; a multi-action sequence needs 5–6+, one per
beat.

## When done

Every scene's coverage is generated against the locked style + references. **Next:
`visual-story-7-platform-qc` — platform operation notes and the QC pass before delivery.**

## Examples

**Example 1: Produce a scene**
- Request: "Produce scene 3 in the bakery."
- What happens: The skill runs scene-continuity-lock for the scene state sheet, pastes the STYLE LOCK block verbatim and makes the master shot.
  It then generates each mini-scene with the character, location and prop references attached and a prompt series per mini-scene.

**Example 2: Next beat**
- Request: "Now she turns and looks at the oven."
- What happens: The skill writes a "Change to" prompt that takes the approved frame as input and changes only the next beat.
  The weather, light and prop states are carried over from the previous shot.
