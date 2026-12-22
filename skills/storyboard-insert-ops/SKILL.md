---
name: storyboard-insert-ops
description: >-
  Places delivered frames into a script-ordered storyboard through declarative ops (replace, remove, fill,
  after, before, rebuild_beat and the late variants) applied in a fixed order, so new frames land in the right
  beat and nothing is lost. Use when adding shots to an existing storyboard, replacing or fixing frames,
  rebuilding a beat, or when a delivered frame did not show up or showed up twice. Triggers - insert frame,
  replace frame, rebuild beat, frame did not show up, frame shows twice, add shots to storyboard. Example -
  "Add the new close-up after the door shot, which was rebuilt" gives an after_late op so the frame survives
  the rebuild.
user-invocable: true
---

# Storyboard Insert Ops

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief or script, every file in its references folder (images, video frames, saved prompts and their notes) and the results already approved in it. Say what you see in concrete terms before generating or writing anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked, the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project, brand or earlier job: no images, fonts, prompts, names or folders from elsewhere. What is missing comes from this project's own sources or from the user.
4. **Examples here are samples.** Every name, date, place or line used as an example in this skill is invented sample data. Do not carry it into the work.
5. **Improve the skill, not a memory of one project.** When a lesson would help any project, propose it to the user as a general rule with no project names in it.

The storyboard is a list of beats in script order. Each beat holds an ordered list of frames. Delivered frames are not hand-edited into
it. Each job maps to an **op**, and the builder applies all ops in a fixed order every time, so the result is reproducible.

## Ops

| Op | Effect |
|---|---|
| `replace` | Put the new frame in the slot of `match` (by file name). Applied first. |
| `remove` | Drop the frame `match`. |
| `fill` | Fill an empty "missing frame" slot whose label contains the text. |
| `after` / `before` | Insert next to the anchor `match`. Consecutive `after` ops on the same anchor keep their order: each one goes after the previously inserted frame. |
| `rebuild_beat` | Replace the whole frame list of a beat (a beat that was re-shot). Applied late. |
| `after_late` / `before_late` | Like after/before, but applied **after** `rebuild_beat`. Use these for anything added into a beat that is or may be rebuilt. |
| `replace_late` | A replacement applied last. Use it when the target is itself an inserted or rebuilt frame. |

Order of application: replace → remove → fill → after/before → rebuild_beat → *_late inserts → replace_late → **fixes of fixes**.

## Rules that prevent the classic bugs

- **New frames vanish.** They were inserted with `after` into a beat that `rebuild_beat` later re-created. Use `after_late` or
  `before_late`.
- **A fix is overwritten.** You replaced `X_idfix1.png`, but an earlier job turns `X.png` into `X_idfix1.png` later in the order. Put
  fixes whose target contains `_idfix` into a final extra-late list, applied after everything else.
- **Two versions of one shot.** A redo is delivered as `…_2.png`. Place only the **latest delivery per job** (the last item in that job's result list). Never place
  every delivery.
- **Duplicate numbers.** Assign stable storyboard numbers with a `taken` set: `0170`, `0170a`, `0170b`, … Never reuse a number.
- **Labels cut off in file names.** Exported names often cut at `:`, so a label like "morning rush: the market" becomes "morning rush".
  Write labels with ` — `, never `:`.
- **Wrong anchors.** Anchor on a frame that will exist after all ops have run (check its file name in the built storyboard), not on a
  frame that a replacement renames.

## After every build, verify

- [ ] Count the frames per beat before and after the build. The difference equals the frames you delivered.
- [ ] Grep the built storyboard for the new file names. Each one appears exactly once, in the intended beat and position.
- [ ] The replaced frames no longer appear.
- [ ] Rebuild the downstream outputs (video prompts and the animation folder; see `animation-handoff-folder`).

## Examples

**Example 1: Add a frame to a rebuilt beat**
- Request: "I generated a new close-up that belongs after door_open.png, but beat 4 was re-shot and my frame vanished."
- What happens: The skill identifies the classic bug: an after op was applied before rebuild_beat re-created the beat.
  It switches the job to after_late, which runs after rebuild_beat, then verifies the frame appears once in the built storyboard.

**Example 2: Fix a frame that was already fixed**
- Request: "I replaced hero_idfix1.png but the old hero.png still shows up."
- What happens: The skill moves every fix whose target contains _idfix into the final extra-late list so it applies after everything else.
  It re-runs the build and checks the final order for the superseded version.
