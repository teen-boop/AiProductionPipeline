---
name: visual-story-7-platform-qc
description: >-
  Step 7 of 8 of the visual-story pipeline: platform mechanics for Lovart and Krea (auth, free or paid mode,
  limits, polling, aspect ratio), the budget and mode confirmation before the first generation, and QC of
  every delivered image. Use before the first generation on any platform and while generating, and before
  delivery. Triggers - which platform mode, free or paid, budget check, QC delivered images, identity fix,
  platform limits. Example - "Start generating on the free mode" gives a confirmation of model, mode and cost,
  then a visual check of every delivered image.
---

# Visual story — Step 5: Platform operation + QC

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief or script, every file in its references folder (images, video frames, saved prompts and their notes) and the results already approved in it. Say what you see in concrete terms before generating or writing anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked, the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project, brand or earlier job: no images, fonts, prompts, names or folders from elsewhere. What is missing comes from this project's own sources or from the user.
4. **Examples here are samples.** Every name, date, place or line used as an example in this skill is invented sample data. Do not carry it into the work.
5. **Improve the skill, not a memory of one project.** When a lesson would help any project, propose it to the user as a general rule with no project names in it.

**Step 5 of 5.** Before this: `visual-story-6-production`. This is the final step, but its platform
notes are needed *throughout* steps 3–4 whenever you actually submit a generation — read
`references/platforms.md` before your first submission on any platform this project, not just at the
end.

## Budget / mode — ask before the first generation on any platform

In one pass, confirm with the user:
1. **Which model** to generate with (if the platform offers a choice).
2. **Which mode** — free/unlimited (queued, no credit spend) or paid/fast (costs credits) — never
   assume, never default silently.
3. **What it will cost**, to the extent the platform exposes it — or say plainly when cost isn't
   knowable from the CLI/API and point to the platform dashboard. Don't guess a number.

Re-verify mode after any credential change mid-project — mode does not carry across a key rotation.
Ask before spending paid credits unless the user already said "use your judgment" for this project.

## Platform mechanics — read before submitting

`references/platforms.md` has the full operational detail for **Lovart** (CLI, upload/attach flow,
`set-mode --unlimited`, client-timeout-then-poll-by-thread-id pattern, concurrency cap, congestion
handling, aspect ratio via prompt text) and **Krea** (presigned upload URLs, `nano-banana-pro`
identity-lock, dedicated `aspect_ratio` field). Two hard-won specifics worth surfacing here:
- **Lovart client timeouts are normal** — a returned `"final_status":"timeout"` means the client
  gave up, not the job. Extract the `thread_id` and poll `result --thread-id` until done. Stuck jobs
  can also occupy the concurrency limit and block new ones.
- **Video models (e.g. Seedance on Krea) block uploads of real human faces** for compliance — so
  video identity must come from text description, not an attached face photo (unlike still-image
  generation on Lovart/Krea, which does use the face photo). Seedance does support lip-synced
  dialogue, not just ambience.

## QC every delivered image — actually look, every time

Before calling anything done, scrutinize every region/panel — blur/ghosting, warped anatomy,
duplicated features, text/logo errors, mismatched lighting, wrong background bleeding in from an
attached reference. Matters most for multi-panel sheets and multi-reference generations. Full
checklist, the continuity-check list for coverage sequences, character-sheet QC, and the two
identity-fix techniques (minor patch-in-place vs. full clean-slate regeneration) are in
`references/qc-and-fixes.md`.

## Small single-purpose helpers

- `frame-qc-contact-sheet` — batch QC on sheets (contact, pair, face crops) and the letterbox-bar trimmer.
- `generation-failure-fixes` — symptom → cause → fix line for the recurring model failures.
- `identity-fix-pass` — the head-only identity edit and its verification.
- `generation-queue-runner` — worker limits, rate-limit back-off, cost confirmations.

## When done

Scenes generated, QC'd, delivered. The pipeline is complete — loop back to `visual-story-4-references`
for any new character/location/prop a later scene introduces, or `visual-story-2-script` for a new
episode.

## Examples

**Example 1: Before the first generation**
- Request: "Start generating the scene stills."
- What happens: The skill asks in one pass which model, free or paid mode, and the cost where the platform exposes it, without assuming a default.
  It reads references/platforms.md for limits and polling before the first submission.

**Example 2: QC a delivery**
- Request: "The batch is back. Is it good?"
- What happens: The skill opens and inspects every delivered image for identity drift, defects and missing props.
  Bad ones go through the identity fix pass, and only checked images are delivered.
