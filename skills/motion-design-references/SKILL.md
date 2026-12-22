---
name: motion-design-references
description: >-
  Reference and design intake for a motion-graphics project, the step between locking a style pack and
  generating anything. Inspects what is actually in the references folder and reports it, has the user assign
  roles, sorts every reference into STYLE (teaches the look) or ASSET (supplies a specific thing), builds the
  folder taxonomy and an INDEX.md, and decides which references attach to which Lovart generation. Runs fresh
  per project and never inherits another project's references. Use when starting visual work, when new reference
  screenshots arrive, or when a result does not match the reference. Triggers - references folder, which
  references to attach, reference intake, reference index. Example - 'sort my 12 screenshots' gives a style
  versus asset split and INDEX.md.
---

# Motion Design References

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief or script, every file in its references folder (images, video frames, saved prompts and their notes) and the results already approved in it. Say what you see in concrete terms before generating or writing anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked, the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project, brand or earlier job: no images, fonts, prompts, names or folders from elsewhere. What is missing comes from this project's own sources or from the user.
4. **Examples here are samples.** Every name, date, place or line used as an example in this skill is invented sample data. Do not carry it into the work.
5. **Improve the skill, not a memory of one project.** When a lesson would help any project, propose it to the user as a general rule with no project names in it.

## Why this step exists

**Every project has its own design.** The pipeline and the ten-slot schema stay constant; the look does not. So references cannot live in the skill — they live in the project, get inventoried per project, and feed that project's STYLE PACK. Nothing is inherited from a previous project unless the user says so explicitly.

The failure this prevents: a folder of forty screenshots that nobody has classified, so at generation time the wrong three get attached, or the same "vibe" reference gets attached to everything and every frame drifts toward it.

## Law 1 — inspect before you ask

**Never ask the user what is in the folder. Look, then report what is actually there, then ask.**

1. List the references folder recursively. Report counts and what each file actually depicts — open them, do not guess from filenames.
2. Present the inventory.
3. **Then** ask the user to assign roles: which reference is the main character, which are secondary, which teach the look, what the aspect ratio is (never infer it — always ask).

## Law 2 — every reference is either STYLE or ASSET

This single split decides everything downstream. Ask of each file: **does it teach the look, or supply a thing?**

| | STYLE reference | ASSET reference |
|---|---|---|
| Answers | *how should this look* | *what exactly is this* |
| Feeds | the STYLE PACK slots | the generation as an attached image |
| Examples | a Vox frame, a poster, a palette, a type specimen, a texture | this character's face, this room's angle, this specific prop |
| Attached to a generation? | usually as the style sheet only | yes, per shot |
| Reused? | once, into the pack | every time that thing appears |

A file can be both — a frame that teaches the look *and* contains the hero prop. Then it is filed twice, with a note, never silently in one place.

## Law 3 — read the reference concretely before naming it

Do not shortcut to a style label ("looks Vox", "kind of mid-century") and generate from the label. Before a reference feeds anything, write down in concrete terms:

- **Color blocking** — which areas carry which color, in what proportion, what is deliberately empty
- **Placement** — where the subject sits in frame, where weight and eye go
- **Composition** — symmetry, horizon, margins, how crowded
- **Edge and finish** — how forms terminate, grain, texture
- **Emphasis mechanism** — what makes one element dominant here

That description is what feeds the pack. The label feeds nothing.

## Law 4 — if the reference folder contains written prompts, they outrank mood

If a reference folder ships full text prompts alongside images, **copy their pattern** — exact fabric and color words, named props, how locations are described — into the script and into generation. Do not demote them to mood-board inspiration and write your own looser prompts.

## Folder taxonomy

```
<project>/
  STYLE-PACK.md
  references/
    INDEX.md
    style/            ← teach the look; feed the pack
      palette/  type/  texture/  composition/  motion/
    assets/           ← supply a thing; get attached per shot
      characters/<name>/
        source/       raw photos, as supplied — never edited, never moved
        locked/       APPROVED generated images — these are the reference from now on
      locations/<name>/
        establishing/ the master angle for the scene
        angles/
      props/<name>/
    working-details/  ← screenshots pulled from test generations, pending classification
```

**Originals stay put.** Anything the user supplied is never moved, renamed or overwritten; outputs go into the project folder.

## The lock rule

Once a character's first portrait is approved, **that approved image becomes the reference for every later appearance** — not the raw source photo. Same for a location's establishing shot and a prop's first clean render. Going back to the raw photo re-rolls identity and the face drifts.

`assets/*/locked/` is the only folder generation reads from. `source/` exists to make the locked image, once.

## INDEX.md

One row per reference. This is what gets consulted at generation time, not the folder listing.

| ID | File | Class | Depicts | Feeds | Locked? | Notes |
|---|---|---|---|---|---|---|
| `CHR-01` | assets/characters/character-a/locked/portrait-v3.png | ASSET | Character A, 3/4, neutral | every Character A shot | ✅ | approved, date noted |
| `STY-04` | style/composition/vox-frame-02.png | STYLE | halftone cutout + offset stroke | PACK: EDGE, DEPTH | — | |

## Assembly for Lovart

Before any generation, state the attachment set explicitly:

1. **The style sheet** — one image, always, carrying the pack.
2. **Character locks** — the approved image for each person in frame, plus their real face photo when identity must hold exactly.
3. **The location's establishing shot** — the master angle for that scene.
4. **Prop references** — only for props actually handled in this shot.

Keep the set tight. Every extra reference dilutes the ones that matter. If the platform caps references, drop prop references first, location second, never the character lock or the style sheet.

For sequential coverage inside one scene, use the validated pattern: `Change to <next beat>:` + the approved previous image + the real face photo + the exact mandatory face clause.

Companion skills for the mechanics: `storyboard-reference-assembly` (per-panel attachment sets), `detail-reference-intake` (new screenshots from test generations), `loveart-video-animation` (platform specifics).

## Gate before generation starts

1. Folder inspected and inventoried — not assumed?
2. Every reference classified STYLE or ASSET?
3. Aspect ratio stated by the user, not inferred?
4. STYLE PACK filled from the concrete readings, with untested numbers marked?
5. Every recurring character, location and prop has a **locked** image?
6. INDEX.md written?
7. Attachment set named for the first shot?

Anything unchecked → fix it now. A frame generated against an unclassified reference folder will be reshot.

## Hand-off

References indexed and locked → `motion-remotion-build` (CODE) or `motion-video-route` (VIDEO), per shot.

## Examples

**Example 1: Intake new references**
- Request: "Here are 12 screenshots for the ceramic coffee grinder explainer, sort them"
- What happens: Lists what is actually in the folder, asks you to confirm roles, then files each into style/ or assets/ subfolders and writes INDEX.md with an ID, class and what each one feeds.

**Example 2: Which to attach**
- Request: "Which references go with the grinder close-up generation?"
- What happens: Reads INDEX.md, picks the locked asset image of the grinder plus the matching style references, and lists them in attach order for Lovart.
