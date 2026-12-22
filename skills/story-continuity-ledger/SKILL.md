---
name: story-continuity-ledger
description: >-
  Keeps a versioned ledger of every recurring element in a long illustrated story (character looks and
  injuries, vehicles, props, locations, who is where), with one reference image per version and a chapter
  state file. Use when generating many images across chapters or episodes, when a recurring object or costume
  returns, when a story event changes a look or prop, or when the user reports continuity errors. Triggers -
  continuity, long story, series, recurring prop, vehicle reference, costume change, injury, errors between
  chapters. Example - "Her van looked different in chapter 9" gives a LEDGER.md entry VAN_A with versions, a
  reference image and a pre-generation checklist.
---

# Story Continuity Ledger

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief or script, every file in its references folder (images, video frames, saved prompts and their notes) and the results already approved in it. Say what you see in concrete terms before generating or writing anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked, the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project, brand or earlier job: no images, fonts, prompts, names or folders from elsewhere. What is missing comes from this project's own sources or from the user.
4. **Examples here are samples.** Every name, date, place or line used as an example in this skill is invented sample data. Do not carry it into the work.
5. **Improve the skill, not a memory of one project.** When a lesson would help any project, propose it to the user as a general rule with no project names in it.

## Why
Single-shot skills keep ONE scene consistent. Long stories break somewhere else: a detail established in chapter 2 (Character A's old delivery van) is re-invented in chapter 9 as a modern SUV; a wound from ch.5 vanishes in ch.7; Character B's uniform appears before the story gives it to her; one character shows up twice in a frame. The fix is a memory that (1) grows — every new recurring detail is registered and gets a reference image — and (2) is versioned — when the story changes a detail, a new version starts at that chapter and the old one stays valid for earlier chapters.

## Files (per project, next to the illustrations)
- `continuity/LEDGER.md` — the registry (format below). Single source of truth.
- `continuity/refs/<ENTITY_ID>__v<N>.png` — one reference image per entity version (prop sheet, vehicle turnaround, location master, costume sheet).
- `continuity/CHAPTER_STATE.md` — per chapter: who is present, where, what they carry/wear, what changed at the END of the chapter.
Characters' identity sheets stay in `characters/`; the ledger references them and adds only what changes (costume, wounds, age).

## Ledger format
```
## VAN_A  (vehicle)                first: ch03   owner: Character A
v1  ch03–ch05  old faded delivery van, single bench seat for 3 in the cab, closed cargo box, no back seat. ref: refs/VAN_A__v1.png
v2  ch06–      + dented left door, broken headlight (after the collision in ch06). ref: refs/VAN_A__v2.png
RULES: 3 people inside = shoulder to shoulder on the bench, nobody in a back seat. Whoever drives sits left.
```
Each entity: ID, type (character-state / vehicle / prop / costume / location / wound), first chapter, versions with chapter ranges, one-line visual spec (fixed wording reused verbatim in prompts), reference image, RULES (physical logic the model gets wrong).

## Process

### A. Building / growing (run once per chapter, in story order)
1. Read the chapter. List every element that is visual and could recur: vehicles, weapons, gadgets, jewellery, scars, costumes, rooms, signs-free locations, animals.
2. For each: already in ledger? → check whether the chapter CHANGES it (damage, handover, new clothes, injury, healing, age). Not in ledger and appears ≥2 times in the book (or is plot-important) → ADD with v1 starting this chapter.
3. Change detected → close current version at previous chapter, open v(N+1) from this chapter, write what changed and the cause.
4. Generate a reference image for every new entity/version BEFORE any scene uses it (prop/vehicle sheet: 3/4 front, side, rear, interior if relevant; neutral background; same art style as the book). Approve, save to `continuity/refs/`.
5. Update `CHAPTER_STATE.md`: present characters, location, what each wears/carries, end-of-chapter changes.

### B. Before every generation (checklist)
1. Determine the chapter → pull valid versions of every entity in the frame.
2. Attach: style refs → character sheets (+portrait) → entity refs (vehicle/prop/location) for the valid version. Name each image's role in the prompt.
3. Paste each entity's fixed spec line verbatim + its RULES.
4. State the exact head-count: "exactly N people: A, B, C — each appears once".
5. Age/costume/wound lines from the ledger for that chapter (e.g. "Character A's left hand bandaged" from ch05).
6. No-text clause.

### C. After every generation (QC against ledger)
Reject and regenerate if any: a character duplicated or missing; wrong version of a prop (modern car instead of the old van, uniform too early); a wound/scar missing or on the wrong side; impossible seating/physics vs RULES; age drift (adult shown as a child); text/subtitles; identity drift from the character sheet. Log rejects with the reason in `continuity/QC_LOG.md` — repeated reasons become new RULES.

### D. When the user corrects something
Their correction is a ledger edit first, an image fix second: update/add the entity or RULE, then regenerate every affected frame (search CHAPTER_STATE for chapters in that version's range).

## Examples

**Example 1: Register a recurring vehicle**
- Request: "Chapter 3 introduces Character A's old delivery van. Make sure it looks the same in every later chapter."
- What happens: The skill adds a VAN_A entry to continuity/LEDGER.md with its fixed spec line and RULES, and saves a reference image as continuity/refs/VAN_A__v1.png.
  CHAPTER_STATE.md records where the van is per chapter, and the pre-generation checklist attaches that reference to every later prompt.

**Example 2: A wound changes the look**
- Request: "In chapter 5 Character A hurts her left hand. Chapter 7 shows it healed, which is wrong."
- What happens: The skill treats the correction as a ledger edit first: it opens a new version of her entry from chapter 5 with the bandaged left hand.
  It then lists the affected chapters from CHAPTER_STATE.md, regenerates those frames and logs the reject reason in continuity/QC_LOG.md.
