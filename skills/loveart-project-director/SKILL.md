---
name: loveart-project-director
description: >-
  The entry-point orchestrator for a Love Art video-animation project. It reads which phase the user is asking
  for (project setup, reference locking, storyboarding, full-panel generation, video prompts) and routes to the
  right companion skills in the right order instead of leaving sequencing to memory. Use whenever starting or
  resuming a Love Art story or animation project, or when it is unclear which skill applies. Triggers - new
  project setup, what is next for this project, build the storyboard, generate the panels, which skill do I
  need, project pipeline. Example - 'resume the lighthouse story, what is next?' gives the current phase and the
  next skill to run.
---

# Love Art Project Director

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief or script, every file in its references folder (images, video frames, saved prompts and their notes) and the results already approved in it. Say what you see in concrete terms before generating or writing anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked, the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project, brand or earlier job: no images, fonts, prompts, names or folders from elsewhere. What is missing comes from this project's own sources or from the user.
4. **Examples here are samples.** Every name, date, place or line used as an example in this skill is invented sample data. Do not carry it into the work.
5. **Improve the skill, not a memory of one project.** When a lesson would help any project, propose it to the user as a general rule with no project names in it.

## Why this exists

This pipeline keeps its skills as distinct, narrow tools (one per concern: shot-size logic, continuity, reference assembly, folder intake...). That's correct for keeping each one sharp, but it creates a new failure mode: picking the wrong skill for the moment, running them out of order, or skipping one silently. This skill is the dispatcher — it doesn't replace any of the specialist skills, it decides which ones apply right now and in what order, so that decision isn't re-made ad hoc every session.

## The skill roster, by phase

**Phase 0 — Script/Story Parsing** (only if the approved script/story from
Phase 1 is an actual screenplay or narrative text with scenes and
characters, not already a shot list)
- `script-extractor` — breaks the material down scene by scene into
  location (INT/EXT, day/night), characters present, props, actions, and
  wardrobe, each tied to its scene, plus a cross-reference index for
  anything recurring. Its output is binding for Phase 2 (which characters/
  wardrobe need locking) and for every later prompt: once a breakdown
  exists, a shot's day/night, wardrobe, and location facts get pulled from
  its scene entry, never re-guessed from a one-line shot description —
  that's the mechanism that stops night/day mixups and wardrobe drift
  across shots of the same scene.

**Phase 1 — Project Setup** (`loveart-video-animation` Stage 1)
- Confirm new-project status and output folder (originals stay untouched, outputs go to a dedicated project folder).
- Get the script approved, in text, before any visual work starts.

**Phase 2 — Reference Locking** (`loveart-video-animation` Stage 2, plus `detail-reference-intake`)
- Lock the main character (face + body), locations (with named angles), recurring subjects/objects, and clothing.
- Run `detail-reference-intake` at the start of this phase (and re-check it at the start of any later session) to pull in any new screenshots the user has dropped into this project's working-references folder (ask where it is) and fold them into the locked-reference index.

**Phase 3 — Storyboarding** (three companion skills, run in this fixed order, on the text shot list, before any image exists)
1. `storyboard-shot-selection` — for every beat, determine which shot size's defined narrative job (orientation / gesture / action / emotion / object contact / detail accent / dialogue / relationship) it actually needs, and write the reason inline. Flags/fixes adjacent shots that would share the same job without justification.
2. `storyboard-continuity-tracker` — build the state ledger for the character and every recurring subject/object/handled prop across the now-sized shot list, and verify each shot's starting state is either identical carryover or an explicit shown consequence of the previous shot's ending state. Fixes or flags state-teleportation.
   - then `scene-continuity-lock` — carry that ledger into the actual prompts: seat map, prop states, mirrored order on reverse shots, CONTINUITY block in every prompt, check vs previous AND next prompt, QC each frame. Interiors need `location-room-map` first (full room, correct wall behind each camera direction).
3. `storyboard-reference-assembly` — per panel, read the locked-reference index in full, resolve every noun in the shot (including the full canonical environment of its location, not just what the one-line description names) to its exact locked asset, and produce the attachment manifest for generation.

**Phase 4 — Generation** (`loveart-video-animation` Stage 4)
- Master-shot chaining, "Change to:" reframe discipline, face replacement technique — using the manifests and ledger produced in Phase 3 as the source of truth for what to attach and what state each shot should show.

**Phase 5 — Video Prompts** (`seedance-prompt-writer`, which itself wraps `loveart-video-animation`'s video-specific rules plus `video-clip-continuity-chain`, delivered via `seedance-shotlist-tracker`)
- Write every Seedance prompt with `seedance-prompt-writer` — it merges the general Seedance block-structure technique (FOV in degrees, @tag references, positive-only phrasing) with the pipeline's default rules (no music unless the brief asks, prompts in English, color fidelity to locked references).
- Whenever a scene is split into more than one clip meant to play consecutively, run `video-clip-continuity-chain` before writing each clip after the first: re-read the previous clip's exact ending state for every prop/subject. Per `seedance-prompt-writer`'s resolution of the context-isolation rule, write that inherited state as a plain present-tense fact in the new clip's own `SCENE CONTEXT`/`POSITIVE LOCKS` — never as a citation to the previous clip's filename. This is not optional polish — an uncaught mismatch here is only visible after a paid generation completes, unlike an image-storyboard mismatch which is free to catch and fix.
- Once a batch of clips (a scene, several scenes, or the full episode) is finalized, run `seedance-shotlist-tracker` to package them into one interactive, checkbox-per-clip HTML production tracker (published as an Artifact) — this is a delivery/tracking layer only, it never writes or simplifies prompt content itself, only `seedance-prompt-writer`'s real output goes into it.

## Process

1. **Identify the phase the current request actually belongs to** — don't assume; a request like "let's build a storyboard for scene X" is Phase 3 even if some Phase 2 references are still missing (in which case, flag the gap and route back to Phase 2 for just the missing piece, rather than skipping it).
2. **Run the skills for that phase in the documented order.** Don't skip a step because it "seems obvious this time" — the whole point of splitting these out was that skipping the obvious-seeming step is exactly where past drift came from (a locked reference can exist and still go unused when no explicit reference-assembly pass runs).
3. **If a phase surfaces a problem** (continuity break, missing reference, unjustified shot), fix or flag it before moving to the next phase — don't carry a known problem forward into generation "to save time."
4. **When resuming a project across sessions**, always re-run Phase 2's `detail-reference-intake` check first — the working-references folder may have gained new files since the last session even if nothing else changed.
5. **State which phase and which skill(s) are active** when doing the work, so the user can follow and correct the routing itself if it's wrong — this routing is a working assumption, not a black box.

## What this skill is not

It doesn't contain generation rules, taxonomy, or continuity logic itself — all of that stays in the specialist skills so each one can be corrected independently. This skill only owns the map of which one applies when.

## Examples

**Example 1: Start a project**
- Request: "New Love Art story about a lighthouse keeper, where do I begin?"
- What happens: Reads the brief and references folder, names the phase (setup), then routes in order: setup, reference locking, storyboard, panel generation, video prompts, naming the companion skill for each.

**Example 2: Resume work**
- Request: "I have the locked references, what is next?"
- What happens: Detects that references are locked and routes to the storyboard step, listing which skill handles it and what it needs as input.
