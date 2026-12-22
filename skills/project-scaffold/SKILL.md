---
name: project-scaffold
description: >-
  Creates the one standard folder tree every AI video project starts with: 00_BRIEF, 01_REFERENCES (EXTERNAL,
  INTERNAL with LOCKED and CANDIDATES, PERSONAL), 02_PROMPTS, 03_GENERATED, 04_EDIT, 05_FINAL_OUTPUTS,
  06_DELIVERY, 07_POSTING, 99_ARCHIVE, plus PROJECT.json, README.md and a BRIEF.md template. Only creates
  missing folders, never moves or deletes. --check audits an existing project for missing folders, loose media
  and non-English names. Use at the start of a new project or when an old one is a mess. Includes
  scripts/scaffold.py. Triggers - new project, set up the folders, project structure, standard layout, audit
  my project folders. Example - "new 30 second bike repair spot, 16x9 and 9x16, EN" gives the full tree and
  PROJECT.json.
user-invocable: true
---

# Project Scaffold

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief or script, every file in its references folder (images, video frames, saved prompts and their notes) and the results already approved in it. Say what you see in concrete terms before generating or writing anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked, the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project, brand or earlier job: no images, fonts, prompts, names or folders from elsewhere. What is missing comes from this project's own sources or from the user.
4. **Examples here are samples.** Every name, date, place or line used as an example in this skill is invented sample data. Do not carry it into the work.
5. **Improve the skill, not a memory of one project.** When a lesson would help any project, propose it to the user as a general rule with no project names in it.

Every file skill in this bundle reads and writes inside the same tree. Make it first; everything else plugs in.

## The tree

```
<Project>/
  PROJECT.json        name, type, aspects, languages, paths used by the other skills
  README.md           what goes where (generated once, then the user's)
  00_BRIEF/BRIEF.md   goal, audience, deliverables (title x aspect x language), platforms, deadline, banned, budget
  01_REFERENCES/
    EXTERNAL/          found material we do not own: look/mood only, never shipped     (reference-library-organizer)
    INTERNAL/{CHARACTERS,LOCATIONS,PROPS,STYLE}/{LOCKED,CANDIDATES}
    PROMPTS/           reference prompts with "why it works" notes
    PERSONAL/          real people's photos/voice: private, indexed in place, never copied out
  02_PROMPTS/          prompts per shot or series
  03_GENERATED/{IMAGES,VIDEO,AUDIO,_rejected}  + GENERATION_LOG.jsonl                   (generation-log)
  04_EDIT/             editor bins and timelines                                         (edit-media-bins)
  05_FINAL_OUTPUTS/    Category/NN-Title/aspect/[LANG]                                   (final-outputs-organizer)
  06_DELIVERY/         YYYY-MM-DD_<target>/ packages                                     (delivery-package)
  07_POSTING/          captions, post texts, thumbnails, published links
  99_ARCHIVE/          superseded and delivered material                                 (versions-and-archive)
```

## Workflow

1. Ask once, in one message, only what is missing: where the project lives (drive/folder), its name, and, if the user knows,
   type, aspects and languages. On every new project, always ask whether it is a new project and where the
   folder goes.
2. Create:
   ```
   python3 scripts/scaffold.py --root "<parent folder>" --name "<Project_Name>" --type promo --aspects 16x9,9x16 --langs EN,RU
   ```
   Running it again on an existing project only adds missing folders and updates PROJECT.json fields that were passed.
3. Fill `00_BRIEF/BRIEF.md` from the conversation, especially the deliverables matrix (title x aspect x language): it is
   what `final-outputs-organizer` and `delivery-package` check against.
4. Existing messy project: `python3 scripts/scaffold.py --check "<project>"`, show the report, then propose moving content with
   the matching skill (references → reference-library-organizer, generations → generation-log + edit-media-bins, renders →
   final-outputs-organizer). Moving existing files happens only after the user's yes.

## Rules

- English only for every folder, file name and code (`S01`, `S03a`, `take01`, `16x9`, `EN`). `--check` lists names that are
  not plain ASCII; PERSONAL is excluded from that scan.
- The scaffold never moves or deletes anything. It does not touch folders it did not create.
- Two-digit prefixes keep the stages in production order in any file browser. Do not renumber them per project.

## Examples

**Example 1: Start a new project**
- Request: "New project: a 30 second spot for a bike repair shop, 16x9 and 9x16, English."
- What happens: Asks once where the folder goes, then runs scripts/scaffold.py with --name, --type promo, --aspects 16x9,9x16 and --langs EN. It creates the tree, PROJECT.json and README.md, then fills 00_BRIEF/BRIEF.md with the deliverables matrix.

**Example 2: Audit a messy folder**
- Request: "Check this old project folder, loose files everywhere."
- What happens: Runs scaffold.py --check and reports missing folders, loose media in the root, non-English names and folders outside the tree. It proposes moves with the matching skills and moves nothing until the user agrees.
