---
name: generation-log
description: >-
  Keeps one append-only log of every generated file (image, video, audio, 3D) in
  03_GENERATED/GENERATION_LOG.jsonl: id, file, content hash, tool, model, full prompt, references, params, cost,
  shot code, parent take and status. Files are matched by content, so a renamed copy still finds its prompt.
  Commands: add, find, status, recipe, report and missing, all in scripts/genlog.py. Use right after every
  downloaded generation, when asked what prompt made a file, to repeat a take, to see spend by model, or when
  cleaning up. Triggers - what prompt made this, repeat this take, how much did we spend, which model worked
  best, generation log. Example - 'which prompt made this clip?' returns the record G0007 with prompt,
  references and model.
user-invocable: true
---

# Generation Log

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief or script, every file in its references folder (images, video frames, saved prompts and their notes) and the results already approved in it. Say what you see in concrete terms before generating or writing anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked, the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project, brand or earlier job: no images, fonts, prompts, names or folders from elsewhere. What is missing comes from this project's own sources or from the user.
4. **Examples here are samples.** Every name, date, place or line used as an example in this skill is invented sample data. Do not carry it into the work.
5. **Improve the skill, not a memory of one project.** When a lesson would help any project, propose it to the user as a general rule with no project names in it.

A generated take without its prompt, model and references cannot be repeated or fixed. The log is the memory of the
project: one line per output file, written the moment the file lands on disk.

## Record

```json
{"id": "G0007", "time": "2026-11-09T11:42:10", "file": "/…/03_GENERATED/VIDEO/S03_take02.mp4", "hash": "8266790:ab12…",
 "w": 1920, "h": 1080, "duration": 10.0, "tool": "higgsfield", "model": "seedance_2_0",
 "prompt": "<the full prompt exactly as sent>", "prompt_file": "/…/02_PROMPTS/S03.md",
 "refs": ["R020", "R031"], "params": {"duration": 10, "resolution": "1080p", "seed": 1234},
 "cost": 40, "unit": "credits", "shot": "S03", "job_id": "…", "parent": "G0004", "status": "candidate", "note": ""}
```

- `refs`: pass ids or file paths; paths that are in REFERENCES_INDEX.csv are turned into their ids.
- `parent`: the take this one was built on ("change to" chains, edits, extensions, upscales).
- `cost`: the price the tool reported or confirmed, with its unit (`credits`, `usd`, `free`). Never invent one; leave it out
  if unknown.
- Status changes are appended as new lines; nothing in the log is ever rewritten or deleted.

## Workflow

1. **After every generation**, in the same step that downloads the result:
   ```
   python3 scripts/genlog.py add --project P --file "<out1>" [--file "<out2>"] --tool lovart --model nano_banana_2 \
     --prompt-file "<project>/02_PROMPTS/S03.md" --refs R020,R012 --cost 0 --unit free --shot S03 --params '{"aspect":"16:9"}'
   ```
   A batch from one prompt = one `add` with several `--file`. Download into `03_GENERATED/{IMAGES,VIDEO,AUDIO}`.
   A prompt is mandatory; the script refuses without one.
2. **When the user approves or rejects**: `genlog.py status --project P --id G0007 approved` (or `rejected`). Rejected takes
   go to `03_GENERATED/_rejected/` only with the user's yes; every organizer skips that folder.
3. **"What made this?"**: `genlog.py find --project P "<any copy of the file>"`.
4. **"Do it again / fix shot 3"**: `genlog.py recipe --project P --shot S03` lists approved takes first, with prompt,
   model, refs and params. Re-generate from that, then log the new take with `--parent`.
5. **Spend and quality**: `genlog.py report --project P --by model` (or `tool`, `day`, `shot`). Use it to answer "how much
   did we spend" and "which model gets approved most", and before asking the user to confirm the next paid batch.
6. **Backfill** an old project: `genlog.py missing --project P --path "<folder>"`, then add records for what can still be
   reconstructed (prompts files, tool history). Mark unknown fields as unknown in `--note`, never guess a prompt.

## Rules

- English only in tool, model, shot, params and notes. The prompt is stored exactly as sent, in whatever language it was.
- Never log a cost that was not confirmed; every paid batch still needs the user's yes on the exact price first.
- The log lives with the project and is never published (it contains prompts and private reference paths).

## Related skills

`project-scaffold` (creates 03_GENERATED), `reference-library-organizer` (ref ids; logged files count as INTERNAL),
`edit-media-bins` (copies takes; find still works on the copies), `versions-and-archive` (uses status to clean up),
`generation-queue-runner` (can call `add` after each job).

## Examples

**Example 1: Log and find a take**
- Request: "Log the new bike repair clip and later tell me what prompt made a renamed copy"
- What happens: After the download, genlog.py add stores the file with prompt, model, references and cost as G0007. Later genlog.py find matches the renamed copy by content hash and prints the record.

**Example 2: Spend report**
- Request: "How much did we spend per model this week?"
- What happens: Runs genlog.py report --by model, which lists takes, approval rate and spend for each model, and genlog.py missing can backfill files that have no record.
