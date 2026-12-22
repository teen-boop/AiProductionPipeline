---
name: site-to-pdf
description: >-
  Turns a scroll-animated website (a pitch site, scroll deck or landing page with pinned scenes) into a clean
  16:9 presentation PDF. scripts/capture.mjs captures every normal section whole and every pinned stage as
  frames, you pick the frames that tell the story, and scripts/assemble.py builds the pages with a footer band
  carrying a clickable link and a small credit, splitting tall sections at an empty row so no headline is cut.
  Also does PDF-only edits (remove a page, erase a line, add a small element). Use for a PDF version of a site
  or to rebuild it after site changes. Triggers - pdf version, make a pdf of the site, rebuild the pdf, cut
  headlines in the pdf, link on every page. Example - "PDF of my bakery pitch site" gives a pages.txt and
  out.pdf.
---

# Site to PDF

## This project first (binding)
1. **Study this project.** Open the live site and the deck; the PDF follows the chosen site version page by page.
2. **Learn from this project's results** in its `LESSONS.md` (pages the user removed, what each page must show).
3. **Stay inside this project.** Nothing from another client's PDF.
4. **Examples here are samples.**
5. **Improve the skill, not a memory of one project.**

## Scripts
- `scripts/capture.mjs <url> <outDir> [--w 1600 --h 900 --step 360 --wait-lead 11000 --hide ".rail,.skip,.ov"]` - needs `playwright-core` and Chrome. ESM resolves packages next to the script, so copy it into a work folder that has `playwright-core` installed (`npm i playwright-core`) and run it there. Output: `eNN.png` (section NN whole) and `pNN_KK.png` (pinned stage NN, frame KK every 360 px of scroll, plus its last frame).
- `scripts/assemble.py pages.txt out.pdf [--link URL] [--credit "created by Name"] [--split-tall] [--w --h]` - needs Pillow and PyMuPDF. `pages.txt` lists the chosen images in order.

## Workflow
1. **Capture** the live (or local) site. Navigation UI is hidden; reveals are forced on; one-shot animations (`[data-lead]`, e.g. a logo built letter by letter) are run first and waited for.
2. **Choose frames.** Make a contact sheet of `outDir`, then write `pages.txt` by hand in story order: every `eNN`, and from each stage only the frames where a beat is complete (headline fully in, not mid-fade, not two lines overlapping). File-name order is NOT story order.
3. **Assemble** with `--split-tall`: a section taller than 1.25 pages is split at its emptiest row; shorter ones are fitted and centred on their own background colour.
4. **Check every page** at full size: no cut headline, no half-faded text, no stray strip of a neighbouring section at a page edge, the stats and colours match the current site (the PDF is not auto-synced: rebuild it after every site change).
5. **Footer:** link and credit go on a thin dark band UNDER the slide, never over it (on photos and coloured pages an overlay is unreadable and collides with content). The link points to the pitch page itself unless the user says otherwise; check it opens.

## PDF-only edits
Edit the page images, then re-assemble; keep the original image (`NN_orig.png`) before the first edit.
- **Remove pages:** drop them from `pages.txt`.
- **Erase a line or an artifact:** fill its box with the page background sampled next to it.
- **Add a small element** (e.g. a small accent drop under a product tip): draw it supersampled (4x, then downscale) with the brand gradient and a soft glow on a canvas much larger than the blur radius (a small canvas clips the glow into a visible rectangle). Place it where it belongs physically (under the tip it falls from).
- **Replace one page** after a site fix: recapture only that section (`one section` = run capture and take just its file) and swap it in.
Say clearly which pages changed and that the site was not touched.

## Rules
- Page numbers in replies refer to the final PDF order.
- Keep the PDF next to the site version it shows (`.../site_versions/<Client>_<version>.pdf`) and older PDFs as `_vN`.
- No long dashes, no small labels added in the PDF that the site does not have.

## Examples

**Example 1: PDF of a pitch site**
- Request: "Make a PDF of my bakery pitch site with a link on every page."
- What happens: Runs capture.mjs on the site, makes a contact sheet and writes pages.txt in story order, then runs assemble.py with --link and --split-tall. Every page is checked at full size for cut headlines and half-faded text.

**Example 2: Remove a page**
- Request: "Remove page 7 and fix the cut headline on page 3."
- What happens: Drops the page from pages.txt, recaptures only the section behind page 3 and swaps it in, then re-assembles. It reports which pages changed and that the site itself was not touched.
