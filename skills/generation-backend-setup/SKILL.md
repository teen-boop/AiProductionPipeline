---
name: generation-backend-setup
description: >-
  First step before any image or video generation in a film project. Asks which backend the user can connect (a
  command-line tool, an HTTP API, an MCP connector in Claude, or nothing), connects it safely with keys kept in
  environment variables or the OS keychain, tests it with the smallest possible call, sets the parallel-job
  limit and records only variable names in pipeline.config.json. With nothing to connect it switches to MANUAL
  MODE: sorts references with scripts/organize_refs.py and hands over a prompt list and a manual pack. Use at
  project start or when generation fails for lack of a backend. Triggers - connect a tool, set up the API, no
  API, generate by hand. Example - 'I only have a CLI' gives a tested connection and pipeline.config.json.
user-invocable: true
---

# Generation Backend Setup

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief or script, every file in its references folder (images, video frames, saved prompts and their notes) and the results already approved in it. Say what you see in concrete terms before generating or writing anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked, the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project, brand or earlier job: no images, fonts, prompts, names or folders from elsewhere. What is missing comes from this project's own sources or from the user.
4. **Examples here are samples.** Every name, date, place or line used as an example in this skill is invented sample data. Do not carry it into the work.
5. **Improve the skill, not a memory of one project.** When a lesson would help any project, propose it to the user as a general rule with no project names in it.

The pipeline works with **any** backend, or with none. This skill decides which,
connects it safely, and makes sure the rest of the pipeline knows the answer.

## Step 1 — Ask (one short question, never assume)

Ask the user, in their language:

> How will we generate images and video for this project?
> 1. **CLI** — a command-line tool installed on this computer (a vendor's agent CLI, ComfyUI CLI, etc.)
> 2. **API** — an HTTP API with a key (image/video model providers)
> 3. **Connector** — a generation tool already connected to Claude (MCP)
> 4. **None / by hand** — I will paste prompts into a web app myself

Also ask:
- **cost:** free, subscription or paid credits;
- **parallel jobs:** how many may run at once;
- **video:** whether video goes through the same backend or is always pasted by hand.

If MCP tools for image or video generation are already visible in this session, mention them as option 3.

Then **recommend for this project**, in one or two lines, before the user answers: what this project needs (stills only, video, exact real faces or products, pure motion graphics), what is free versus paid, and which option fits. The answer is recorded per project in `pipeline.config.json`; a previous project's choice is never carried over. Video that costs credits is generated only after the user approves the clip list and its cost.

## Step 2a — CLI / API / Connector

1. **Credentials — non-negotiable rules:**
   - Keys live ONLY in environment variables (e.g. set in the user's shell profile) or the OS keychain. The user sets them themselves; Claude never asks them to paste a key into the chat.
   - Never write a key into any project file, config, prompt pack, log, commit or chat message. Never `echo` / `print` / `cat` a key. Pass keys to tools through the environment only.
   - If a key appears in output by accident, stop, tell the user to rotate it, and do not repeat it.
   - Add the backend's local state files (if any) to the project's `.gitignore`.
2. **Find the entry point:**
   - for a CLI: its path and `--help`;
   - for an API: the base URL and the model or endpoint names the user wants;
   - for a connector: the tool names.
   Read the docs from the vendor's official source if needed.
3. **Test with the smallest possible call.** Use a status, model list or account check. If only a real generation will prove the connection, ask first and say what it costs.
4. **Know the failure modes before going live:**
   - concurrency limit;
   - rate limit;
   - typical latency;
   - whether tasks can be cancelled;
   - whether results must be downloaded by a thread or job id.
   Plan to:
   - retry rate limits with a wait, never a tight loop;
   - never re-submit a job whose remote task is still running — poll it and adopt its result;
   - never exceed the user's parallel limit.
5. **Record the setup** in `<project>/pipeline.config.json` (template: `assets/pipeline.config.example.json`):
   - backend type, name, command or endpoint, model preferences;
   - the **names** of the env vars it needs;
   - `max_parallel`, `cost`.
   Never write values into it.

## Step 2b — Manual mode (nothing to connect)

Manual mode is a full route, not a dead end:

1. **Ask for references.** Characters (several angles or ages if the character ages), locations, props and vehicles, style or mood frames, and any images to recreate. The user can drop them into one inbox folder (e.g. `<project>/references/_inbox`).
2. **Look at every image** (open each one), then propose a role for each:
   - category: Characters / Locations / Props / Style / Recreate;
   - the name of the person, place or thing;
   - a short label (e.g. `front_bust`).
   The user confirms or corrects. Never guess silently who the main character is.
3. **Sort them** with `scripts/organize_refs.py`:
   ```bash
   python3 scripts/organize_refs.py --scan  --src <project>/references/_inbox
   python3 scripts/organize_refs.py --src <project>/references/_inbox --dest <project>/references --map mapping.json
   ```
   This copies (or `--move`s) the files into `references/<Category>/<name>/NN_<label>.<ext>` and writes `references/INDEX.md` + `references/index.json`. Every later prompt points at these paths.
4. **Give the prompt list.** For every shot of the scene or storyboard, write:
   - the prompt — follow the prompt blocks of `manual-image-pack` / `cinematic-prompt-writer`: REFERENCES → SCENE → CHARACTER LOCK → domain locks → LOOK + OPTICS → FORMAT;
   - the exact references to attach, in order, as paths from `references/INDEX.md`.

   Deliver it as `PROMPTS.md`, and, unless the user only wants the list, as a manual pack via `manual-image-pack` (one folder per frame with PROMPT.txt and the reference images already copied in). Video prompts are given as copy-paste text in the same way.
5. Write `pipeline.config.json` with `"type": "manual"`, so later steps do not try to call a backend.

## Step 3 — Hand off

Tell the user in two or three lines:
- what is connected, or that manual mode is on;
- where the config and references are;
- what comes next.

Then return to `ai-visual-production-director` (or `visual-story-pipeline`) for the next phase. Re-run this skill whenever the user gets a new tool or key, or a backend stops working. Generation can switch between backend and manual at any time; the manual pack and intake keep the project consistent either way.

## Examples

**Example 1: Connect a CLI**
- Request: "I have an image CLI installed, set up generation for the lighthouse film"
- What happens: Asks which backend you can connect, reads the key from an environment variable, runs one tiny test call and writes pipeline.config.json with the variable name and the job limit. No key is ever written to a file.

**Example 2: No backend at all**
- Request: "I have no API, I will generate by hand"
- What happens: Switches to MANUAL MODE, sorts your references with scripts/organize_refs.py into a clean folder structure and hands over the prompt list and a manual pack with one folder per frame.
