---
name: visual-story-1-setup
description: >-
  Step 1 of 8 of the visual-story pipeline: inspects the references folder and reports what is there, asks the
  user to assign roles and state the aspect ratio, then builds the working folder and the Characters,
  Locations and Props hierarchy. Use first on any new story-to-image or story-to-video project, before any
  script or generation. Triggers - start a visual story, project setup, set up references, aspect ratio,
  assign characters, new storyboard project. Example - "New project, here is my references folder" gives an
  inventory report, a role assignment question and a folder tree at 16:9.
---

# Visual story — Step 1: Project setup

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief or script, every file in its references folder (images, video frames, saved prompts and their notes) and the results already approved in it. Say what you see in concrete terms before generating or writing anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked, the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project, brand or earlier job: no images, fonts, prompts, names or folders from elsewhere. What is missing comes from this project's own sources or from the user.
4. **Examples here are samples.** Every name, date, place or line used as an example in this skill is invented sample data. Do not carry it into the work.
5. **Improve the skill, not a memory of one project.** When a lesson would help any project, propose it to the user as a general rule with no project names in it.

**This is step 1 of an 8-part sequential pipeline. Do this first, in order:**
1. **visual-story-1-setup** ← you are here
2. visual-story-2-script
3. visual-story-3-cast-world
4. visual-story-4-references
5. visual-story-5-exposition
6. visual-story-6-production
7. visual-story-7-platform-qc
8. visual-story-8-storyboard

Do not skip ahead. Each step assumes the previous one is done.

## FIRST: inspect the references folder — before asking anything

This skill is **story-agnostic** — it must work for any project and assume NOTHING about the cast.
So the very first action is to **study the references folder and report what's actually there**, then
ask the user to assign roles. Never pre-fill character names, roles, or the look from prior knowledge.

1. **Locate and inventory `01_References/`** (or the project's references folder). For each
   `Characters/` subfolder, note: the folder name (may be a real name or a placeholder like
   "character 7"), whether it has a real face/subject photo, and whether it has a persona/concept
   subfolder. Do the same for any `Locations/` and `Props/` folders if present.
2. **Present the inventory to the user** as a plain list — "here's who/what I found in references" —
   so the role assignment is grounded in the actual files, not an assumption.

## New project vs. restart — when to ask for the folder

- **New project:** ASK the user where the project lives and where the references are — you don't know
  the paths yet, so get them explicitly before inspecting anything.
- **Restart / continuing an existing project:** do NOT ask for the location again — the working folder
  and references path are already known; reuse them. (If that known path is temporarily unavailable,
  say so and ask the user to reconnect it — don't re-ask as if it's a new project.)

## THEN ask the user, in one pass

Ask, and take explicit answers — never infer:

1. **Working folder.** For a NEW project, confirm where the project lives (and the references path).
   For a restart, this is already known — skip it.
2. **Who is the main character — and which reference is it?** Point the user at the inventory and let
   them map: which reference folder is the lead. Same question for the **secondary** character, and
   then the remaining references. **Characters can be animals, not only people.** The cast size is
   whatever the references contain — no reference left unused, no extra character invented. (Their
   tasks/arc/costume get worked out fully in step 3; here just capture role + which reference.)
3. **Aspect ratio.** Ask explicitly — 16:9 / 9:16 / 1:1 / 4:3 / other. **Never infer it from the
   references.** Lock it before the first generation; redoing a batch for the wrong ratio is
   expensive rework.
4. **Resolution.** 2K or 4K.
5. **Project type.** Series/TV, film, commercial/ad, music video, or other.

Capture the answers as short notes; step 3 (`visual-story-3-cast-world`) turns the role assignments
into the full cast & world bible (per-character goal/arc/costume/location/references + locations +
props).

## Build the folder structure

Inside the working folder, set up the references hierarchy and the scene-output convention now, so
everything generated later has a home. Full detail in `references/reference-taxonomy.md`.

**References — one folder per item, three categories:**
```
01_References/
  Characters/<character-name>/   -- real face photos + persona/concept (people AND animals)
  Locations/<location-name>/     -- location reference sheets (built in step 4)
  Props/<prop-name>/             -- recurring-prop reference sheets (built in step 4)
```

**Generations — scoped per scene, not per batch:**
```
Scene_<NN>_v<version>/
  Tests_v<version>/          -- exploratory attempts, not yet approved
  Working_frames_v<version>/ -- approved shots actually in the cut
```

## Decision tree — how much repeats

| Situation | What to do |
|---|---|
| Brand-new project | Full pipeline, steps 1→8 |
| New episode, same project | Skip this questionnaire if already established; reuse the locked cast bible + style + reference sheets exactly, go to step 2 for the new episode's script |
| Just adding one scene to an existing project | Skip to step 4 (references for any new character/location/prop), then step 5 (establishing shot) and step 6 |

## When done

Working folder confirmed, resolution/aspect/type locked, reference folders created. **Next:
`visual-story-2-script`.**

## Examples

**Example 1: Start a project**
- Request: "I want to turn a short story into images. My references are in the 01_References folder."
- What happens: The skill inventories 01_References (Characters, Locations, Props), reports what each folder holds and asks, in one pass, which reference is the main character, which are secondary, and the aspect ratio and resolution.
  It then builds the folder structure for the project.

**Example 2: Restart on an existing project**
- Request: "I am back to the project from last week."
- What happens: The skill applies its new-project-versus-restart rule and asks whether the folder location is still valid before building anything.
  It re-inventories the references, since new files may have been added, and confirms the roles before moving to step 2.
