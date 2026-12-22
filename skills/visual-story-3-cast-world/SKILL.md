---
name: visual-story-3-cast-world
description: >-
  Step 3 of 8 of the visual-story pipeline: a planning pass before any reference sheet. Goes character by
  character (people and animals) for goal, arc, costume and locations, then lists every location and recurring
  prop, and writes a cast and world bible. Use after the script is final and before generating references.
  Triggers - cast and world, character goals, costume options, list locations and props, cast bible, who needs
  a reference. Example - "Plan the cast for the baker story" gives a written bible: baker, her cat, 3
  locations, the loaf and map props, each with a goal and costume.
---

# Visual story — Step 3: Cast & world development

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief or script, every file in its references folder (images, video frames, saved prompts and their notes) and the results already approved in it. Say what you see in concrete terms before generating or writing anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked, the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project, brand or earlier job: no images, fonts, prompts, names or folders from elsewhere. What is missing comes from this project's own sources or from the user.
4. **Examples here are samples.** Every name, date, place or line used as an example in this skill is invented sample data. Do not carry it into the work.
5. **Improve the skill, not a memory of one project.** When a lesson would help any project, propose it to the user as a general rule with no project names in it.

The planning/analysis layer between the finished script and generating any images. **Nothing is
generated here** — this is where you decide, per character and per location/prop, what will later be
built. Skipping it is why casts drift into looks that have no story reason and why locations get
invented differently each scene. Produce a written **cast & world bible**; step 4 (`references`)
generates sheets from it.

## Where the cast list comes from

The number of characters is **driven by how many real references exist** — the supplied
`01_References/Characters/` folders (each real face photo / persona folder) is the cast. Don't invent
more people than there are references, and don't leave a supplied reference unused: every reference
folder becomes a character with a defined role. **Characters can be animals, not only people** — a
dog, a goat, a cat gets the same treatment (goal, behavior, which scenes, reference).

## Per-character pass (do every character, one at a time)

For each character (person or animal), work out and write down:

1. **Role tier** — main / secondary / other. (Leads carry the arc; secondaries have a clear function;
   others are defined but lighter.)
2. **Goal / tasks** — what they want and what they concretely DO in the story. Every character needs a
   reason to be on screen. For an animal: its behavior and what it drives (the goat the farmer milks, the
   dog that waits).
3. **Arc** (leads and key secondaries) — how they change from first to last appearance. Others may
   have no arc, just a consistent function — that's fine, state it.
4. **Costume option(s)** — discuss and choose the look, tied to the persona. If the story needs two
   looks (a work uniform + a "true self"), define both and WHERE each appears. Costume is chosen to
   serve the character's function, never bolted on decoratively.
5. **Locations they appear in** — list the scenes/locations for this character, so the
   location/costume/prop needs are traceable.
6. **Fitting references** — go through the supplied reference material and note which images/persona
   references fit this character (real face photo is mandatory ground truth; persona/mood images
   guide the look). Flag if a character has no usable reference yet (blocked until one is supplied).

Rule carried from the whole pipeline: **reassigning or reworking a character's persona means reworking
their narrative function too, in the same pass** — a new look without a new reason is not a finished
character.

## World pass — locations and props

After the cast, enumerate the world:

- **Locations** — every distinct place the script visits. For each: a short description
  (architecture, palette, light, era) and which characters/scenes use it. These become location
  sheets in step 4.
- **Props** — every recurring object that appears in more than one scene or is set up to reappear (a
  lantern, a suitcase, a tool, a vehicle, an animal's collar). For each: what it is and which
  scenes it recurs in. These become prop sheets in step 4.
- When it's unclear whether a background detail will recur, **ask the user** which details are worth
  locking down rather than guessing.

## Output — the cast & world bible (written)

A single document with three sections:
1. **CAST** — one entry per character (role tier / goal-tasks / arc / costume(s) / locations /
   fitting references), people and animals.
2. **LOCATIONS** — one entry per place (description / which scenes).
3. **PROPS** — one entry per recurring object (description / which scenes).

Plus the seed of the **NOTES FOR ART DEPARTMENT** (Tone / Time / Palette / Texture / Theme) — the
global art direction the whole bible obeys, later pasted into the Production Design Guide and the
STYLE LOCK block.

## When done

Every reference folder has a defined character (goal, arc, costume, locations, fitting refs); every
location and prop is enumerated; the art-direction notes exist. **Next: `visual-story-4-references` —
generate the Production Design Guide sheets from this bible.**

## Examples

**Example 1: Cast from references**
- Request: "I supplied two character folders and a dog. Plan the cast."
- What happens: The skill makes each reference folder a character (the cast count follows the real references), then for each one sets role tier, goal and arc, costume options, scenes and locations, and which supplied references fit.
  The dog gets the same treatment as the people.

**Example 2: World pass**
- Request: "Now list the locations and props the story needs."
- What happens: The skill walks the numbered scenes and enumerates every location and every recurring prop.
  It writes them into the cast and world bible that step 4 builds sheets from.
