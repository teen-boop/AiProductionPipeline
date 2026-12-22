---
name: plate-worlds
description: >-
  Turns an idea (a studio, shop, brand, portfolio or venue) into a scroll-driven, 3D-feeling website built
  from generated photoreal plates instead of a 3D engine. Writes a world brief, plate prompts with pure chroma
  green screens, keys the screens with scripts/key_screens.py (percent rectangles, alpha mask, despill), fills
  them from a world.json and flies a camera through the plates on scroll. Use for a 3D or walk-through site, a
  studio or showroom as a website, or when a three.js scene looks like a toy. Triggers - plate world, 3D site
  from images, walk-through website, showroom site, screens in a generated room, scroll camera. Example - "a
  night coffee roastery site" gives 4 plates, keyed screens and a scrolling site.
---

# Plate Worlds

**An idea becomes a place you scroll through.** Not a 3D engine: a few generated photographs (plates) of one
place, each with green screens in it. The screens get real content, the scroll becomes the camera. It looks like
a film set, it costs a few free stills, and a second or third idea is only another world.json.

```
idea -> world brief -> plate prompts -> plates (green screens) -> key_screens.py -> world.json -> template -> check -> ship
```

## This project first (binding)

This skill arrives at every project knowing nothing about it. Before applying any default written below:

1. **Study this project.** Read its brief, its references folder and the results already approved in it. Say what you
   see in concrete terms (palette, light, materials, composition) before generating anything.
2. **Learn from this project's results.** After each approved result, add to this project's `LESSONS.md` what was asked,
   the prompt or setting that produced it and why it worked; after each rejection, what failed and the fix. Read
   `LESSONS.md` before the next task. For this project it overrides the defaults below.
3. **Stay inside this project.** Never open, copy or imitate material from another project: no images, fonts, prompts,
   names or folders from elsewhere. Content on the screens is this project's real work, or a marked placeholder.
4. **Examples here are samples.** The coffee roastery and record shop in `examples/` are invented sample worlds.
5. **Improve the skill, not a memory of one project.** A lesson that would help any world goes to
   `references/LESSONS.md` as a general rule with no project names in it.

## 1. World brief (one screen of text, before any image)

- **The idea in one line**: "a night coffee roastery where every screen shows a coffee from the menu".
- **Sets**: 3 to 5. Each set = one plate = one thing the visitor should see (a category of work, a product line,
  a contact desk). Name what goes on its screens.
- **Opener**: a top-down plate of the whole place (no screens) carries the title. It tells the visitor "this is a place".
- **Person**: if the owner or a figure appears, only **from behind** (back of head, shoulders). Generated faces never
  match a real person and get rejected. Real photos may guide hair and build only.
- **Look**: palette (one ground colour, one warm light, one accent taken from the plates), fonts (display + italic
  serif accent), mood in three words. The UI accent is never the chroma green.
- **Content per screen**: real images / videos / text cards from the project. Placeholders are marked as such.

Show the brief and wait for a yes before generating, unless the user asked to just do it.

## 2. Plates

Use `references/PLATE_PROMPTS.md`. The rules that matter most:

- **Symmetric one-point perspective**, centred on the vertical midline, the same lens (35 mm, eye height) for every set,
  the same light and palette, so the plates read as one place.
- **Screens are flat pure #00FF00**, straight edges, evenly lit, no glow on the room. Say the size and position in the
  prompt ("one 16:9 display, about one third of the frame width, centred on the back wall").
- **Occlusion is a feature**: put a person or an object partly in front of a screen (top of the head overlapping its
  bottom edge). The mask keeps them in front of the content and sells the depth.
- 16:9 for every plate; the template makes a phone version by cropping, so keep the screens near the centre.
- Generate free where possible (Lovart unlimited mode, Nano Banana Pro). Generate the whole set in parallel, look at a
  contact sheet, regenerate only the plates that fail. Paid generation only after the user's yes.
- **QC each plate** before keying: green is pure and rectangular, no letters or logos anywhere, no warped lines,
  people from behind only, the plates match each other in light and lens.

## 3. Key the screens

```bash
python3 scripts/key_screens.py gen/set1.png set1 site/plates            # all green screens
python3 scripts/key_screens.py gen/set2.png set2 site/plates --keep 0,1  # only some components (others are spill)
python3 scripts/key_screens.py gen/hall.png hall site/plates --despill-all  # green reflections on floors / glass too
```

It prints each screen's rectangle in percent of the plate and writes `NAME.jpg`, `NAME-m.jpg` (phone) and
`NAME-mask.png` (gray+alpha; colour type 4, a gray-only PNG does nothing as a CSS mask). Keyed pixels become dark
neutral, and the green spill around every screen (hair edges, the wall, the table) is pulled back to neutral.
`--despill-all` also treats reflections far from the screens; skip it when the place has real greens (plants, tiles).

Check the keyed plate at full size around every screen and every head: no green rim, no green cast left anywhere.
If a light wall or a glow was detected as a screen, list the components and pass `--keep`.

## 4. world.json + template

Copy `template/index.html` next to the plates and write `world.json` (see `template/world.example.json`):

- `theme` (CSS variables: bg, acc, ink, display, serif), `fontsUrl`, `brand`, `cta`.
- `content`: named lists of items `{t, s, img}` (+ `youtube` id or `href`). An item without `img` renders as a text card.
- `shots` in scroll order: `plate` (path without extension), `mask` (true when someone stands in front of a screen),
  `screens` (the rectangles from step 3 + `list`, `tall` for 9:16 content, `dim` for a far-away screen),
  `aim` (where in the previous plate this set lives, so the push-out flies toward it), `nav` label, `card`
  (`kicker`, `title` with `*accent words*`, `text`, `chips` = a content list shown as buttons under the screen).

Timing is automatic: every shot gets an equal share of the scroll (arrive 1.22 -> 1.0 with blur, hold with a 1.06 drift
and a small pointer parallax, leave by pushing past 1.3 toward the next set's `aim`). Cards appear only inside the hold.
One `?world=other.json` URL parameter loads another idea with the same template: that is how several ideas are compared.

## 5. Check (desktop and phone, the whole scroll)

Serve the folder locally and look at every set at its hold on desktop (1440x900) and phone (375x812):
- the screen is inside the viewport on the phone (`phoneFit` per shot narrows the plate if not);
- content sits exactly inside the screen, people stay in front of it;
- no green anywhere, no text over a face, cards readable over the plate;
- no console errors, plates preloaded for the first shot, nothing over ~400 KB per phone plate.
Send the user one contact sheet of the holds before publishing. Never publish or push without their yes.

## 6. Hand over

Paths, how to run (`python3 -m http.server` in the folder), the contact sheet, what is placeholder, and the next idea
to try as another world.json.

## Files

- `scripts/key_screens.py` - finds chroma screens, writes plate / phone plate / alpha mask, prints rectangles.
- `template/index.html` - the engine (Lenis smooth scroll, one rAF loop, no build step).
- `template/world.example.json` - a complete sample world.
- `references/PLATE_PROMPTS.md` - prompt recipe for opener, overview and set plates.
- `references/LESSONS.md` - general lessons (why plates and not a code-built 3D scene, faces, green, symmetry).

## Examples

**Example 1: Roastery site**
- Request: "Make a scroll site for a night coffee roastery where each screen shows one coffee."
- What happens: Writes the world brief and waits for a yes, then prompts an opener plus one plate per set with green screens. key_screens.py outputs the keyed plate, phone plate and mask, and world.json plus template/index.html become a site checked on desktop and phone.

**Example 2: Second idea, same template**
- Request: "Try a record shop version of the same site."
- What happens: Reuses template/index.html and writes a new plate set and world.json. Both ideas load through the ?world= parameter so they can be compared side by side, and a contact sheet of the holds goes to the user before anything is published.
