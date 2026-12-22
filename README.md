# AI Production Pipeline
### by One Two Film

A set of **Claude Code skills** for making AI-generated films, ads and promos:
from the brief and the research, through identity-locked references, frames and
video clips, to the edit, the finished files and the delivery package.

The skills are tool-agnostic. You can connect an image or video generator
through a **CLI**, an **API** or an **MCP connector**, or connect nothing and
generate by hand. In manual mode the pipeline still collects your references,
sorts them into folders and hands you every prompt with the exact references
to attach.

> No keys, accounts or personal data are included in this repository, and none are ever written by the skills. See [SECURITY.md](SECURITY.md).

---

## What's new

**Code animation kit** (`code-animation-kit`). Animations for any subject built in code, no generation credits:
jointed objects of any kind drawn as SVG skeletons and moved by pose tables (an arm and a desk lamp come as presets),
entrances for cards, text and drawn lines in a set order, count-up numbers, a three.js "one among many" scene where
you write the look-alikes and the hero from primitives (objects, people, houses, products), and a recorder that turns
any scene into MP4 frame by frame.

<img src="docs/scroll-pitch/anim-a-vs-b.jpg" width="100%" alt="A versus B: two jointed arms from the same preset, the left one hesitates, the right one picks the item">

<img src="docs/scroll-pitch/anim-one-wakes-many.jpg" width="100%" alt="One source wakes many: lines draw from a glowing core to an arm and two lamps, each turns on, numbers count up">

<img src="docs/scroll-pitch/anim-cards.jpg" width="100%" alt="Four cards entering in order: image, small line, big word, signature">

<img src="docs/scroll-pitch/anim-one-among-many.jpg" width="100%" alt="One among many in 3D: a room of grey objects and a crowd of figures, the camera rises to the one in colour">

**Pitch kit: from a client's problem to a scroll site and a PDF** (`pitch-strategy-story`, `scroll-pitch-site`, `site-to-pdf`).
Three skills that turn a creative strategy into something a client can scroll through. `pitch-strategy-story` writes the
story and every line: the slide arc from the problem to the launch film, the hook formula and hook cards, the "how every
clip is built" test script, personal stories and a legacy backstory that names the film. `scroll-pitch-site` builds the
site where scrolling plays the animations (a drop of the brand colour falls and floods the page, one line per scroll step,
the product builds the logo), with beat snaps so no key slide is skipped and a chapter rail, keys, Skip and an overview
for fast navigation; it ships a tested engine and a demo. `site-to-pdf` captures the site into a clean PDF with a
clickable link under every page.

<img src="docs/scroll-pitch/demo-stages.jpg" width="100%" alt="The demo site: grey headline, the drop falls, the page floods with colour, the new line, a one-line stage and the chapter overview">

<img src="docs/scroll-pitch/demo-pdf.jpg" width="100%" alt="The same demo captured into PDF pages with a link band under each page">

**Plate Worlds: any idea as a place you scroll through** (`plate-worlds`). Instead of building a room in a 3D engine,
generate three to five photoreal plates of one place with every screen painted chroma green. A script keys the
screens out (rectangles, an alpha mask so people stay in front, green spill removed), the screens get your real
work, and the scroll flies a camera through the plates. One template and one `world.json` per idea, so a studio,
a shop or a launch can be tried as several worlds side by side. Two runnable sample worlds are in
[`examples/plate-worlds`](examples/plate-worlds).

<img src="docs/plate-worlds/coffee-before-after.jpg" width="100%" alt="Left: generated bar plate with a green screen. Right: the live page with coffee content on the screen and the barista in front">

<img src="docs/plate-worlds/record-before-after.jpg" width="100%" alt="Record shop plate with two green portrait screens, and the live page with content in them">

<img src="docs/plate-worlds/record-mask-steps.jpg" width="100%" alt="Listening booth plate, its alpha mask, and the result with the head in front of the screen">

<img src="docs/plate-worlds/phones.jpg" width="100%" alt="Six phone checkpoints from the two sample worlds">

Also new since the last release:
- **Every skill description rewritten**: each `SKILL.md` now says what the skill does, when to use it and the phrases that trigger it, with one example in the description and two worked examples in a new `## Examples` section. The skill list below has a short example for every skill.
- **`reference-to-code-animation`**: Takes a motion reference apart frame by frame (scripts/intake.sh) and rebuilds it in three.js, e.g. a glossy day/night toggle recording becomes an interactive page.
- **`papercraft`** (third party, MIT): a pop-up book papercraft look in code.
- **`code-motion-catalog`**: Catalog and kit of three.js 3D motion styles with a renderer (kit/render.mjs), e.g. a Split-Flap ranking board for five coffee grinders rendered to MP4 with sound.
- **`seedance-edit-prompting`**: Writes timecode-block prompts for Seedance 2.5 edit with measured camera lock and a source leak check (scripts/camera_path.py, leak_check.py), e.g. swap a barista for a new character.
  source video survive, and a per-shot SOURCES line that maps every piece of the frame to exactly one reference.
- **`segment-reference-lock`**: Assigns references to every timecode block and writes a LOOK LOCK per block (scripts/segment_blocks.py), e.g. 8 blocks with 3 references stay consistent.

---

## What it does

Twelve stages, from the brief to the delivered file. Each stage has its own small skills; each skill does one job. Click a stage to jump to its skills.

<table>
<tr><td width="33%" valign="top"><a href="#01-setup"><img src="docs/anim/01_setup.svg" width="100%" alt="Project setup"></a><br><b>01 · Project setup</b><br><sub>One project folder, a brief with the deliverables, a backend that can generate (or manual mode).</sub></td><td width="33%" valign="top"><a href="#02-research"><img src="docs/anim/02_research.svg" width="100%" alt="Research"></a><br><b>02 · Research</b><br><sub>The audience's own words, real facts and the theme, before anything is written.</sub></td><td width="33%" valign="top"><a href="#03-story"><img src="docs/anim/03_story.svg" width="100%" alt="Story and script"></a><br><b>03 · Story and script</b><br><sub>A finished script, with every scene's places, people and props pulled out of it.</sub></td></tr>
<tr><td width="33%" valign="top"><a href="#04-references"><img src="docs/anim/04_references.svg" width="100%" alt="References and identity"></a><br><b>04 · References and identity</b><br><sub>Every reference sorted and given a job: look, face, room, prop. Characters locked before any shot.</sub></td><td width="33%" valign="top"><a href="#05-shots"><img src="docs/anim/05_shots.svg" width="100%" alt="Shot list and storyboard"></a><br><b>05 · Shot list and storyboard</b><br><sub>Every shot numbered, sized for a reason, with its references and its continuity state.</sub></td><td width="33%" valign="top"><a href="#06-stills"><img src="docs/anim/06_stills.svg" width="100%" alt="Still frames"></a><br><b>06 · Still frames</b><br><sub>Prompts in the locked style, frames generated in batches, every file logged with its prompt.</sub></td></tr>
<tr><td width="33%" valign="top"><a href="#07-qc"><img src="docs/anim/07_qc.svg" width="100%" alt="Frame QC"></a><br><b>07 · Frame QC</b><br><sub>Fresh eyes on every batch, faces checked, failures fixed or rejected.</sub></td><td width="33%" valign="top"><a href="#08-video"><img src="docs/anim/08_video.svg" width="100%" alt="Video prompts and clips"></a><br><b>08 · Video prompts and clips</b><br><sub>Approved frames animated: one standalone prompt per shot, clips that join without jumps.</sub></td><td width="33%" valign="top"><a href="#09-edit"><img src="docs/anim/09_edit.svg" width="100%" alt="Edit, sound and color"></a><br><b>09 · Edit, sound and color</b><br><sub>Material in editor bins, a cut on the timeline, dialogue, music and grade finished.</sub></td></tr>
<tr><td width="33%" valign="top"><a href="#10-finals"><img src="docs/anim/10_finals.svg" width="100%" alt="Finals and verification"></a><br><b>10 · Finals and verification</b><br><sub>The encoded file checked, finals sorted by category, title, aspect and language.</sub></td><td width="33%" valign="top"><a href="#11-delivery"><img src="docs/anim/11_delivery.svg" width="100%" alt="Delivery and archive"></a><br><b>11 · Delivery and archive</b><br><sub>Packages checked for the client or platform, then the project archived and the drive cleaned.</sub></td><td width="33%" valign="top"><a href="#12-promo"><img src="docs/anim/12_promo.svg" width="100%" alt="Promos, trailers and motion"></a><br><b>12 · Promos, trailers and motion</b><br><sub>A side track: films, trailers, posters, presentations and motion graphics made from the project.</sub></td></tr>
</table>

Stages 2 and 12 are optional. The `visual-story-1` … `visual-story-8` skills are an alternative fixed, linear track through the same stages.

**Highlights**
- **Identity lock:** the same face at every age or stage of a character, from reference sheets.
- **Continuity ledgers:** camera, weather, props and wardrobe stay consistent from shot to shot.
- **Cinematic look:** a period-cinema prompt style (anamorphic, shallow depth of field, motivated light) that avoids the glossy "AI poster" look.
- **"Change to" chaining:** close-ups and next moments are re-framed from a master frame. Only frames made this way are used as first + last video pairs.
- **Manual generation pack** (`manual-image-pack`): one folder per frame with `PROMPT.txt`, the reference images already copied in and numbered, and an `INFO.txt`. When you drop `RESULT_1.png` into the folder, the skill checks it, crops thin black bars, files it into the project and updates the storyboard and the video prompts.
- **Keyframe chains:** micro-stories and time-of-day transitions as K1 → K2 → K3 stills, each generated from the previous one, so a video model can play them as first + last frame pairs. Physical realism and forward-moving time are checked.
- **Small, single-purpose QC skills:** contact-sheet QC with scripts, a catalogue of failure → fix lines, a head-only identity fix, and worker/rate-limit discipline. Each one does one job, so the pipeline stays stable.
- **Motion-graphics add-on:** Remotion code route plus video route, for charts and explainers.
- **Plate Worlds:** an idea becomes a website you walk through: generated photo plates, real work on their screens, the scroll as the camera.

---

## Install

You need [Claude Code](https://docs.claude.com/en/docs/claude-code/overview). The bundled helper scripts need Python 3 with Pillow (`pip install pillow`).

**macOS / Linux / Git Bash / WSL**
```bash
git clone https://github.com/teen-boop/AiProductionPipeline.git
cd AiProductionPipeline
./install.sh                     # global: ~/.claude/skills
./install.sh /path/to/project    # or only for one project
```

**Windows PowerShell**
```powershell
git clone https://github.com/teen-boop/AiProductionPipeline.git
cd AiProductionPipeline
.\install.ps1                              # global: %USERPROFILE%\.claude\skills
.\install.ps1 -Dest "C:\path\to\project"   # or only for one project
# if blocked: powershell -ExecutionPolicy Bypass -File .\install.ps1
```

The installer copies every folder in `skills/` and should report **97 skill(s) installed**. Restart Claude Code (or start a new session) afterwards.

To check that every skill is complete (front matter, referenced files, scripts compile): `python3 tools/validate_skills.py`.

---

## Quick start

In a new project folder, tell Claude Code what you want, for example:

> Start a new film project. Here is my script. Use the AI Production Pipeline.

The director skill (`ai-visual-production-director`) takes it from there:

1. **Backend.** `generation-backend-setup` asks whether you have a CLI, an API or a connector.
   - Connected: keys stay in environment variables, the connection is tested, and the choice is saved in `pipeline.config.json` (variable *names* only).
   - Nothing to connect: manual mode.
2. **References.** Drop your character, location and prop images into `references/_inbox`. Claude looks at each one, proposes a role, and sorts them into `references/<Category>/<name>/` with an `INDEX.md`.
3. **Shots and prompts.** The script becomes a shot list. Every shot gets a still prompt with its exact references, and every frame gets a video prompt with small, motivated camera moves and a colour lock.
4. **Manual mode.** You get a `MANUAL_GEN/` folder:
   1. open a frame folder;
   2. copy `PROMPT.txt`;
   3. attach `ref_1`, `ref_2`… in order;
   4. generate in your app;
   5. save `RESULT_1.png` back into the same folder.

   Then say *"collect the frames"*.

---

## Skills

97 skills in 12 stages. Skills with a `scripts/` file do the mechanical work in code; the rest are instructions Claude follows.

<a id="01-setup"></a>
### 01 · Project setup

One project folder, a brief with the deliverables, a backend that can generate (or manual mode).

- **`ai-visual-production-director`**: Orchestrator that routes a story or ad brief through the whole skill bundle in order (scripts/pipeline_status.py), e.g. a 30 second spot for a ceramic coffee grinder.
- **`generation-backend-setup`**: Asks which generation backend you can connect (CLI, API, MCP or none), connects it with keys kept out of files, or falls back to manual mode, e.g. a CLI is tested and saved to pipeline.config.json.
- **`project-scaffold`**: Creates the standard project folder tree plus PROJECT.json and a brief template, or audits an old one (scripts/scaffold.py), e.g. a new bike-shop spot in 16x9 and 9x16.
- **`preproduction-setup-check`**: Audits a project before generation (scripts/setup_check.py): hero cards, locations, time of day, references, e.g. reports scene 2 has no location card.
- **`visual-story-pipeline`**: Runs a story from idea to locked, continuous AI images or video, e.g. a baker story gets setup questions, script, sheets, a test batch and production.
- **`visual-story-1-setup`**: Step 1 of 8: inventories the references folder, assigns roles, locks the aspect ratio and builds the project tree, e.g. two character photos and a dog become main, secondary and animal.

<a id="02-research"></a>
### 02 · Research

The audience's own words, real facts and the theme, before anything is written.

- **`ad-research-glossary`**: Researches a brand or topic for ads and writes AD_GLOSSARY.md: audience words, pain map, keywords, proof bank and do-not-say list, e.g. a glossary for a mobile plumbing service.
- **`theme-research-module`**: Builds a swappable theme folder (brief, reality bank, twist bank, reference board, fact check), e.g. a 1960s harbor town with one impossible thing per place.
- **`period-fact-check`**: Checks a shot's historical facts against a real source before prompting and turns them into ACCURACY lines, e.g. a steam ferry at dawn in 1912.

<a id="03-story"></a>
### 03 · Story and script

A finished script, with every scene's places, people and props pulled out of it.

- **`visual-story-2-script`**: Step 2 of 8: turns an idea or draft into a structured script in numbered scenes, e.g. a baker who finds a map in a loaf goes through questionnaire, outline and final story.
- **`ai-book-writer`**: Scene engine for fiction (scripts/prose_lint.py): Story Circle cards, therefore/but joints, prose audit and chapter structure, e.g. a scene card for a lighthouse keeper who finds a radio.
- **`ad-copy-director`**: Writes hooks, headlines, captions and title lines only from words found in the brand's Ad Glossary (scripts/lookup.py), e.g. 5 traced hooks for a bike repair shop.
- **`ad-script-writer`**: Writes a 6 to 30 second ad as a traced beat sheet plus production handoff (scripts/check_script.py), e.g. a 15 second spot for a bike repair shop.
- **`script-extractor`**: Breaks a screenplay or story into per-scene locations, characters, props, actions and wardrobe with a cross-reference index, e.g. a 12 page lighthouse script.
- **`story-bible-builder`**: Interviews you about your story world and builds one installable canon SKILL.md, e.g. a lighthouse mystery bible with Mara's voice lock and the island rules.
- **`story-continuity-ledger`**: Keeps a versioned continuity ledger for long illustrated stories, e.g. a delivery van locked in chapter 3 and a bandaged hand that applies from chapter 5 onward.
- **`visual-story-3-cast-world`**: Step 3 of 8: plans each character, location and prop before any images, e.g. the baker, her cat, the bakery, a loaf and a map each get a goal and look.

<a id="04-references"></a>
### 04 · References and identity

Every reference sorted and given a job: look, face, room, prop. Characters locked before any shot.

- **`reference-library-organizer`**: Sorts references into EXTERNAL, INTERNAL, PROMPTS and PERSONAL with ids and role lines (scripts/refs.py), e.g. a moodboard folder becomes REFERENCES_INDEX.csv.
- **`reference-map-builder`**: Builds one REFERENCE_MAP.md with a role per reference (look, camera, edit, type, season) and a contact sheet (scripts/ref_map_sheet.py), e.g. for an autumn grinder ad.
- **`reference-style-builder`**: Distils a measured style card (scripts/palette.py) and builds the reference set in order, e.g. a warm amber noir look for a lighthouse short.
- **`character-identity-lock-setup`**: Builds locked age-by-age reference sheets and bust portraits from real photos so a character's face never drifts, e.g. Mara at 25 and 60 from two photos.
- **`detail-reference-intake`**: Catalogs new screenshots from the working detailed references folder into the locked reference index, e.g. a still of a blue enamel mug becomes a named entry in LOCKED-REFERENCES.md.
- **`location-room-map`**: Turns one wall photo into a full room with floor plan, four wall references and ROOM_MAP.md, e.g. a window wall photo becomes a room where reverse shots show the right wall.
- **`location-state-dials`**: Defines per-location state dials and named presets (wetness, light, wear), e.g. a bakery after a flood reuses the same words in every prompt.
- **`style-lock-guard`**: Locks a look to reference frames and lints prompts against it with scripts/style_lock.py, e.g. a prompt saying "desaturated, no golden hour" is blocked when the key frames are warm.
- **`reference-roles-leak-check`**: Gives each reference image one job plus a do-not line and leak-checks the result, e.g. face from image 1, light only from image 2.
- **`visual-story-4-references`**: Step 4 of 8: builds locked character, location and prop sheets and a Production Design Guide, e.g. the baker, the bakery and the treasure map each get an approved sheet.

<a id="05-shots"></a>
### 05 · Shot list and storyboard

Every shot numbered, sized for a reason, with its references and its continuity state.

- **`storyboard-narrative-breakdown`**: Splits a prose camera narrative into numbered mini-scenes with bridging details and prompts, e.g. chimney smoke in one shot becomes train smoke in the next.
- **`storyboard-shot-selection`**: Chooses each storyboard shot type from its narrative job, e.g. a close-up for the goodbye reaction and an establishing shot only for the new location.
- **`storyboard-reference-assembly`**: Lists and checks every locked reference a storyboard panel needs before generation, e.g. the study wall, lamp, bookshelf and laptop for "she opens the laptop".
- **`storyboard-camera-continuity-ledger`**: Records camera moves and cut types per shot in a ledger and checks prompts for the bridging detail, e.g. a steam match-cut flagged because shot 4's prompt never mentions steam.
- **`storyboard-continuity-tracker`**: Checks that each storyboard shot starts where the previous one ended, e.g. a dog lying by a chair in shot 3 and drinking across the room in shot 4 gets flagged.
- **`scene-continuity-lock`**: Builds a scene state sheet and verbatim CONTINUITY blocks so seats, props and light do not drift, e.g. six kitchen-table shots stay consistent.
- **`keyframe-chain-builder`**: Builds K1, K2, K3 keyframe chains by generating each frame from the previous one, e.g. a harbor going from sunset to night with identical place and lens.
- **`storyboard-insert-ops`**: Applies declarative insert ops (replace, after, rebuild_beat, *_late) to a storyboard, e.g. a close-up added with after_late so a rebuilt beat does not swallow it.
- **`visual-story-5-exposition`**: Step 5 of 8: makes a wide establishing shot per location as its master reference, e.g. a bakery interior shot that every later bakery scene attaches.
- **`visual-story-8-storyboard`**: Step 8 of 8: makes the production storyboard, e.g. scene 3 becomes a shot list, numbered panels with a motion layer and a Seedance prompt.

<a id="06-stills"></a>
### 06 · Still frames

Prompts in the locked style, frames generated in batches, every file logged with its prompt.

- **`cinematic-prompt-writer`**: Writes three copy-paste image prompts (wide, medium, close-up) in a locked cinematic style, e.g. a lighthouse keeper on the stairs at dusk.
- **`generation-queue-runner`**: Rules for running batch image generation with a worker pool: limits, back-off, cost approval, chained waves, e.g. a 40 frame batch is quoted, tested with one job, then run by 2 or 3 workers.
- **`generation-log`**: Keeps one append-only log of every generated file with prompt, model, references and cost, e.g. find the prompt behind a renamed clip (scripts/genlog.py).
- **`manual-image-pack`**: Prepares one folder per frame with prompt and numbered references for hand generation, then collects the results, e.g. 8 pier frames out and back (scripts/build_pack.py, intake.py).
- **`press-clipping-engine`**: Turns a screenshot into a press-clipping Nano Banana prompt using reference archetypes, e.g. a product review restyled as a tabloid page.
- **`loveart-video-animation`**: Builds consistent image sequences in Love Art with locked faces and locations, e.g. a close-up of a character adapted from an approved wide shot.
- **`loveart-project-director`**: Routes a Love Art animation project through setup, reference locking, storyboard, panels and video prompts in order, e.g. 'what is next?' names the next skill.
- **`visual-story-6-production`**: Step 6 of 8: produces scene stills with a STYLE LOCK and locked references, e.g. a master shot of the bakery then coverage stills using Change to prompts.

<a id="07-qc"></a>
### 07 · Frame QC

Fresh eyes on every batch, faces checked, failures fixed or rejected.

- **`independent-frame-critic`**: Runs a fresh reviewer on a batch of stills, scores eight categories, ranks the top fixes and gives keep, fix or reject per frame, e.g. critique 10 frames (scripts/critic_log.py).
- **`frame-qc-contact-sheet`**: Builds contact sheets, pair sheets and face crops for a generated batch and writes one rejection line per bad frame, e.g. QC 12 kitchen frames in one sheet (scripts/contact_sheet.py).
- **`identity-fix-pass`**: Replaces only the head of a good frame with the locked identity, verifies with face crops and puts it back in its slot, e.g. fix frame 14 where Mara's hairline is wrong.
- **`generation-failure-fixes`**: A lookup of known image-model failures with the exact prompt fix for each, e.g. a duplicated van in a cab shot gets a ready-to-paste fix line.
- **`frame-crop-guard`**: Finds bad crops (cut faces, lost subjects) in HyperFrames, Remotion or HTML layouts before rendering, e.g. flags a tile that cuts a face and gives the object-position fix (scripts/crop_check.py).
- **`visual-story-7-platform-qc`**: Step 7 of 8: confirms model, mode and cost before generating and QCs every image, e.g. a paid-mode question is asked before any credits are spent.

<a id="08-video"></a>
### 08 · Video prompts and clips

Approved frames animated: one standalone prompt per shot, clips that join without jumps.

- **`cinema-director-v3`**: Writes locked 16-slot Seedance and Higgsfield video prompts with references and timed action, e.g. an 8 second garage walk for Seedance 2.5.
- **`seedance-prompt-writer`**: Writes standalone Seedance 2.0/2.5 prompts on a locked 16-slot spine with reference @tags kept above the prompt, e.g. a 10 second lamp-lighting shot.
- **`seedance-edit-prompting`**: Writes timecode-block prompts for Seedance 2.5 edit with measured camera lock and a source leak check (scripts/camera_path.py, leak_check.py), e.g. swap a barista for a new character.
- **`video-cut-timecodes`**: Detects cuts and action timing in a source video with scripts/cut_timecodes.py, e.g. a 16 second clip becomes 9 frame-accurate blocks with frame sheets.
- **`segment-reference-lock`**: Assigns references to every timecode block and writes a LOOK LOCK per block (scripts/segment_blocks.py), e.g. 8 blocks with 3 references stay consistent.
- **`video-clip-continuity-chain`**: Writes video prompts that restate the inherited state from the previous clip, e.g. clip B opens with the glass on the table and the drawer already open.
- **`seedance-shotlist-tracker`**: Packages finished Seedance prompts into one interactive HTML checklist with copy buttons, e.g. a 9-clip scene tracker that remembers progress.
- **`animation-handoff-folder`**: Maintains one flat ANIMATION folder of final frames in story order plus a single 0000_PROMPTS.txt, e.g. 12 approved frames synced with their prompts.
- **`animation-prompts-page`**: Builds a browsable page of all animation prompts with pictures, copy buttons and done ticks (scripts/prompts_page.py), e.g. one page for a 12 frame ANIMATION folder.
- **`animation-effects-catalog`**: Shot-by-shot prompt builder and catalog of tricks for cinematic AI video, e.g. camera, contact and negative-block picks for a tiny knight walking across a table.

<a id="09-edit"></a>
### 09 · Edit, sound and color

Material in editor bins, a cut on the timeline, dialogue, music and grade finished.

- **`edit-media-bins`**: Copies generated clips, frames, audio and graphics into an editor-ready bin tree grouped by shot (scripts/edit_bins.py), e.g. 60 hash-named clips sorted into 12 shot bins.
- **`nle-timeline-assembly`**: Turns a shot list into a validated cutplan.json and builds it in Resolve or Premiere, or exports an EDL, e.g. 12 shots become a new timeline (scripts/cutplan_to_edl.py).
- **`davinci-series-assembly`**: Lays a series of finished clips onto a new DaVinci Resolve timeline with markers and a verified result (scripts/series_manifest.py), e.g. Part 1 to Part 4 of a product tour.
- **`ad-reference-edit-library`**: Studies a folder of reference videos into an edit library (scripts/edit_library.py): shots, transitions, rhythm and tags, e.g. all whip pans from 10 sneaker ads in LIBRARY.html.
- **`reference-rough-cut`**: Builds an animatic from real reference footage before generating (scripts/rough_cut.py), e.g. a 15 second reel with a Resolve timeline and one generation slot per shot.
- **`dialogue-cut`**: Picks the best reading of each script line across takes (scripts/take_select.py) into a candidate cut with flags, e.g. 3 takes of a 12-line narration.
- **`dialogue-audio-finish`**: Measures and fixes dialogue edges, levels and loudness (scripts/edge_qa.py), e.g. a clipped last word on line 3 gets a corrected out point plus room tone.
- **`music-beat-grid`**: Measures a track's real beat grid and lays a frame-exact cut sheet on it, e.g. a 15 second teaser cut on the drop (scripts/beat_grid.py).
- **`retention-packaging-plan`**: Plans captions, cards, punch-ins and CTAs for a talking-head video as a cue sheet anchored to words, e.g. an 8 minute bike repair talk with a stronger first 30 seconds.
- **`video-color-grade`**: Grades clips with local code and bakes each look into a .cube LUT, e.g. scripts/render_looks.py gives teal and orange to six clips, same length and audio.
- **`text-behind-subject`**: Places title text behind a person with a matte and three layer composite, e.g. THE LAST TRAIN sitting between a woman and the platform wall.
- **`seamless-motion-loops`**: Builds seamless code-made looping backgrounds in brand colors and renders them with a seam check (scripts/render-loop.mjs), e.g. a 12 second teal loop under a title card.

<a id="10-finals"></a>
### 10 · Finals and verification

The encoded file checked, finals sorted by category, title, aspect and language.

- **`render-cut-verification`**: Verifies the encoded video file at every cut, with loudness and stream checks (scripts/cut_strips.py), e.g. final.mp4 gets cut strips and a VERIFY.md.
- **`media-path-verify`**: Verifies that every media path really exists on the real drive, finds remounted drives and phantom volumes, e.g. check a cut plan before export (scripts/verify_media.py).
- **`final-outputs-organizer`**: Gathers every finished video into FINAL_OUTPUTS/<Category>/<NN>-<Title>/<aspect>/<LANG>, dry run first; e.g. sort a bike shop promo batch by aspect ratio and language (scripts/organize_finals.py).

<a id="11-delivery"></a>
### 11 · Delivery and archive

Packages checked for the client or platform, then the project archived and the drive cleaned.

- **`delivery-package`**: Checks finished videos against a client or platform's rules and builds a named package with captions, thumbnails and checksums (scripts/deliver.py), e.g. a teaser for Reels.
- **`versions-and-archive`**: Keeps final paths stable and archives old versions with scripts/versions.py, e.g. a re-rendered promo.mp4 replaces the old one, which moves to _previous.

<a id="12-promo"></a>
### 12 · Promos, trailers and motion

A side track: films, trailers, posters, presentations and motion graphics made from the project.

- **`cinematic-promo-film`**: Gated workflow for 15 to 90 second cinematic promo films from AI imagery, e.g. a 30 second launch film for a ceramic coffee grinder with a product fidelity lock.
- **`otf-project-trailer`**: Cuts a cinematic trailer or teaser from a project's own approved frames and clips on a measured music grid, e.g. a 15 second teaser for episode 3 of a lighthouse mystery.
- **`otf-presentations`**: Turns a project into a short cinematic presentation or teaser with HyperFrames after understanding the context, e.g. a 30 second teaser for a bike repair app (scripts/otf_context.py).
- **`cinematic-poster-designer`**: Designs film posters from a liked-references library: text-free key art, then title and credits set in code (scripts/compose_poster.py), e.g. a one-sheet for a night ferry short.
- **`cinematic-motion-graphics`**: Film-look motion graphics (scripts/spec_lint.py, route_overlay.py): route maps, date stamps, lower thirds, e.g. an animated voyage map for a period documentary.
- **`motion-graphics-director`**: Chooses CODE (Remotion) or VIDEO route per shot and sequences the motion skills, e.g. a bar chart goes to code and a collage intro to video models.
- **`motion-style-core`**: Builds and locks a per-project style pack (fonts, palette roles, surface, edge, motion rules), e.g. a blueprint look for a bike frame film in STYLE-PACK.md.
- **`motion-design-references`**: Sorts a motion project's references into STYLE and ASSET, builds the folder taxonomy and INDEX.md, e.g. 12 screenshots become a locked reference set.
- **`motion-remotion-build`**: The Remotion route for charts and explainers with exact numbers, prop controls and flicker-free renders, e.g. a monthly price bar chart.
- **`motion-video-route`**: Produces collage and explainer clips with video models from a locked style sheet, e.g. a paper collage push-in via image then video.
- **`code-motion-catalog`**: Catalog and kit of three.js 3D motion styles with a renderer (kit/render.mjs), e.g. a Split-Flap ranking board for five coffee grinders rendered to MP4 with sound.
- **`papercraft`** (third party, MIT, from [xikhar/papercraft](https://github.com/xikhar/papercraft)): A handcrafted pop-up book papercraft look in code for any subject: printed cardstock pieces that fold up on hinges, soft world-coloured shadows, a tilt-shift macro lens, calm hinge motion and paper sounds; three.js or Canvas/SVG/CSS, any format (16:9, 9:16, square, 4K), no image generation needed. `scripts/capture.py`
- **`code-animation-kit`**: Code-built animations with no credits (kit/rig.js, reveal.js, crowd.js, record.mjs): pose rigs, reveals, count-ups, crowd scenes, MP4 export, e.g. a lamp that lights up and counts to 4,200.
- **`pitch-strategy-story`**: Writes the full story of a client pitch: arc, hook cards, formats and test script, e.g. an 18-slide pitch for a smart-oven maker saved as PITCH_STORY.md.
- **`scroll-pitch-site`**: Turns a deck into a scroll-driven pitch site with pinned stages, snaps and chapter navigation (kit/engine.js), e.g. a 20 slide bakery deck.
- **`site-to-pdf`**: Captures a scroll site and assembles a 16:9 PDF with a link footer (scripts/capture.mjs, assemble.py), e.g. a bakery pitch site as a clean PDF.
- **`plate-worlds`**: Builds a scroll-driven 3D-feeling site from generated plates with keyed green screens (scripts/key_screens.py), e.g. a night coffee roastery you scroll through.
- **`reference-to-code-animation`**: Takes a motion reference apart frame by frame (scripts/intake.sh) and rebuilds it in three.js, e.g. a glossy day/night toggle recording becomes an interactive page.
- **`animation-project-manager`**: Plans which animation fits each beat of a video and writes ANIMATION_PLAN.md, e.g. a 60 second pitch for a smart thermostat mixing 3D chapters and fast blocks.

---

## Repository layout

```
skills/          one folder per skill (SKILL.md + references/ scripts/ assets/)
docs/            pipeline overview, the prompt style template, anim/ stage animations, plate-worlds/ images
examples/        example jobs and sections files for manual-image-pack; plate-worlds/ two runnable sample worlds
tools/           make_readme_anims.py : regenerates docs/anim/*.svg
                 check_clean.sh : scans the repo for keys, personal paths and non-English text
                 validate_skills.py : checks every skill (front matter, referenced files, scripts compile)
install.sh       installer for macOS / Linux / Git Bash / WSL
install.ps1      installer for Windows PowerShell
```

## Contributing

Pull requests are welcome. Before you commit, run `tools/check_clean.sh` and `python3 tools/validate_skills.py`. Both must report no findings. Never commit keys, tokens, account IDs, personal names, e-mail addresses or absolute paths from your machine.

## License

MIT, see [LICENSE](LICENSE).

The take scoring, edge measurements and board mechanics in `dialogue-cut`, `dialogue-audio-finish` and `motion-graphics-director/references/BOARD-RECIPES.md` were studied in [YouTube-AI-Video-Editing-System](https://github.com/sirioberati/YouTube-AI-Video-Editing-System) by Sirio Berati (MIT) and rewritten for this pipeline.
