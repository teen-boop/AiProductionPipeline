# Reference breakdown template

Fill one block per piece (a split-screen showcase usually has 4). Write what you SEE, with numbers where you can
(sizes as ratios, times in seconds or frames at the source fps). Copy into `00_BRIEF/REFERENCE_ANALYSIS.md`.

```
## <n>. <working name>
Source: <post URL or file>, <quadrant / time range>, <duration, resolution, fps, audio yes/no>

SHAPE        outline and proportion (e.g. pill 2.25:1), depth (recess cut into the surface / bezel standing on it /
             flat), edge radius, thickness of rims
MATERIAL     the hero material (glass, ferrofluid, ceramic, frosted glass, fabric...), roughness, clearcoat,
             what reflects in it, colour per state
LIGHT        key direction, contact shadow, rim / underglow colour, emissive parts, what changes at the state flip
OBJECT       the thing that moves (knob, blob, tile, bubble, garment, camera): size vs track, rest pose
MOTION       hover: ...  press: ... (sink / squash, frames)  travel: ... (s, ease, overshoot)  release: ...
             secondary: stretch with speed, roll, tail, wobble, settle
STATE CHANGE what flips and when (inside scene, page background, labels), transition type (dissolve, wave, morph,
             crossfade through a middle state), starts at which point of the travel
EXTRAS       particles, droplets, stars, toasts, counters, blur of the rest
UI / TYPE    labels, font style, letter spacing, colours per state, layout around the object
SOUND        what is heard (or "none in the file": design one: press tick, travel whoosh, arrival thock/glass)
```

## What makes it look good
5-8 concrete points (not adjectives). Examples of the right level:
- the track is a real recess: inner shadow on the top wall, a lit lip on the bottom wall
- the knob stretches along its velocity and leaves droplets, then grows spikes at rest
- the whole page changes light with the state, not only the widget
- one hero material per piece, studio reflections, lots of empty background

## Timing
press -> travel -> arrival -> settle, in seconds; when the background flip starts.

## Build mapping
| Detail | Trick (BUILD_TRICKS.md) | Notes |
|---|---|---|
