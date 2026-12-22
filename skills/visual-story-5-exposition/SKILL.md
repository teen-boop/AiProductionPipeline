---
name: visual-story-5-exposition
description: >-
  Step 5 of 8 of the visual-story pipeline: generates a wide establishing shot for each location from the
  locked location sheets and the style lock, and keeps it as that location's master reference for later shots.
  Use after the design guide is locked and before covering scenes with character shots. Triggers -
  establishing shot, exposition shot, location master, wide shot of the location, open the scene. Example -
  "Make the establishing shots" gives one wide frame of the bakery and one of the harbor, each saved as the
  master for its scenes.
---

# Visual story — Step 5: Exposition / establishing shots

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief or script, every file in its references folder (images, video frames, saved prompts and their notes) and the results already approved in it. Say what you see in concrete terms before generating or writing anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked, the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project, brand or earlier job: no images, fonts, prompts, names or folders from elsewhere. What is missing comes from this project's own sources or from the user.
4. **Examples here are samples.** Every name, date, place or line used as an example in this skill is invented sample data. Do not carry it into the work.
5. **Improve the skill, not a memory of one project.** When a lesson would help any project, propose it to the user as a general rule with no project names in it.

Before covering a scene with character shots, every location needs its **establishing (exposition)
shot** — the wide frame that shows the space, its scale, palette, light, and era, and orients the
viewer. This is the shot that opens a scene and "exposes" the world. It's a distinct deliverable
between the reference bible and scene production: the reference sheets define what a location IS; the
establishing shot is the first real in-story frame of it, and it becomes that scene's **master**.

## Before you start: the room map
For every interior, run `location-room-map` first. One photo shows one wall; the establishing shot
and all later reverse shots need the whole room (4 walls, a door, windows on ≤2 adjacent walls, one
of each object). Generate the missing walls as references and use the right wall per camera
direction.

## What to produce

For each location the script visits, one (or a few) **wide establishing shot(s)**:
- Wide / extreme-wide framing that reveals the whole space and its composition (symmetry, depth,
  color-blocking — whatever the project's style dictates).
- Built from the location's approved **location sheet** (attach it) so the architecture matches, and
  obeying the **STYLE LOCK block** so palette/light/grain match the rest of the film.
- Include the atmosphere the location carries (haze, weather, time of day) — this is what every
  character entering the scene must then match (continuity/weather propagation, handled in step 6).
- Usually empty or near-empty of the main characters (it establishes the place, not the action) —
  though a small distant figure for scale is fine if the style uses it.

## Why it's its own step

- **It's the location master.** The approved establishing shot is attached as a reference to every
  subsequent shot in that scene, so the room/street never gets reinvented across coverage.
- **It sets the exposition rhythm.** Scenes generally open on the establishing wide, then cut in —
  having these first makes production (step 6) a matter of cutting in, not re-establishing.
- **It locks atmosphere.** Weather, light, time of day are decided here and propagate to every
  character shot in the scene.

## Order

1. For each location, take its locked location sheet + the STYLE LOCK block.
2. Generate the wide establishing shot; QC it against the sheet (same architecture) and the style
   (same palette/light/grain).
3. Approve it — it's now the scene's master. Save it into that scene's working folder AND note it as
   the location's establishing/master frame.

## When done

Every location has an approved establishing shot / master frame. **Next: `visual-story-6-production` —
cover each scene by cutting in from these establishing shots, attaching them as masters.**

## Examples

**Example 1: Establish each location**
- Request: "Make the establishing shot for the bakery and the harbor."
- What happens: The skill runs location-room-map for the interior so all four walls exist, then builds a wide frame from the locked location sheet and the STYLE LOCK block.
  Each approved frame is saved as that location's master reference.

**Example 2: Reverse shots later**
- Request: "I need the reverse angle of the bakery for scene 6."
- What happens: The skill uses the room map to pick the right wall for the camera direction.
  It keeps the establishing shot as the master and builds the reverse view from it, with one of each object.
