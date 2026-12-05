# Lessons (general, no project names)

- **Plates beat code-built 3D for "a real place".** A three.js scene made of primitives read as "a spaceship, not a
  studio" and nothing felt centred. Photoreal symmetric plates with a scroll camera read as a film set at once.
  Use code 3D (code-motion-catalog) for objects and UI, plates for places.
- **People only from behind.** Generated front faces never match the real person ("nowhere similar"). From behind,
  real photos still give hair and build, and the viewer accepts it.
- **Never let the chroma green into the design.** Green left on hair edges, floor reflections or used as the UI accent
  makes the whole page look cheap. Key with despill, fill keyed pixels dark neutral, take the accent from the plate's
  own warm light, and check every head and screen edge at full size.
- **Symmetry and one lens.** Centre every screen on the midline and use one lens and one light for every plate;
  mismatched plates feel like a slideshow, matched ones feel like one walk.
- **Masks need alpha.** A CSS mask-image uses the PNG's alpha; a gray-only PNG does nothing.
- **Wall glow is not a screen.** Light walls and lamp glows can pass the chroma test; list the components and keep
  only the real screens.
- **Phones crop the plate.** Keep screens near the centre and cap the plate width on portrait screens so the screen
  stays inside the viewport. A plate with no screens (the opener) is never capped.
- **Show a contact sheet before shipping.** The owner judges the look from the holds, not from a description.
