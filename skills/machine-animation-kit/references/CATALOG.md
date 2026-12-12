# Machine scenes catalog

All samples are invented. Times are in seconds of the loop.

## A versus B ("needs training" vs "learns")
**Use when:** the claim is that the product's brain handles what others can't (new items, no setup).
**Build:** two identical arms side by side, same 7 s loop, same item on the floor; only B has accent fingertips.
- A: 0-0.7 rest, 0.7-1.5 reach over the item, 1.5-4.4 small searching moves (shoulder -7 / -2 / -7), never closes, 4.4-6.4 gives up and returns.
- B: 0-0.7 rest, 0.7-2.1 reach down, 2.45 fingers close and the item switches into the hand, 2.5-3.9 lift and carry, 5.7-6.2 release, 6.7 back to rest.
Captions under each: two short words (the problem / the claim) + one plain line. A centred line under both closes it ("Without the brain, it's just another arm.").

## One brain wakes the machines
**Use when:** one product (a model, a platform) runs many different machines.
**Build:** a pulsing accent core at the top; cables drawn with `pathLength="1"` and `stroke-dashoffset 1 -> 0`, 0.8 s each, 1 s apart; each machine sits at 35% opacity grey and wakes (0.5 s) when its cable arrives, then loops its own task (different lengths: 6 s, 6 s, 4 s) so the scene never repeats exactly. Two or three real numbers count up underneath after the last machine wakes.

## A hall full of machines, you see one
**Use when:** the market looks the same and the client is the one that stands out.
**Build:** `machine-hall.js` in a pinned scroll stage (`scroll-pitch-site`), about 4 screens long. Line-drawn grey crowd of machine types, floor-level start, the camera rises into a top view; the hero arm in the centre has accent fingertips and a soft glow. Text: first line fades out by 26% of the scroll, "You see one." fades in from 84%. Keep a rendered still under the canvas for slow devices.

## Counters
**Use when:** a number is the proof. `data-to`, `data-fmt` ("#M+", "1 in #", "#%"), `data-d` delay; 1.6 s ease-out. Start after the motion it proves, never before.

## Card reveals (deck slides)
**Use when:** a slide holds hook cards or story cards. Each card: image panel slides in from its side (0.6 s), then the small line, the big accent word (scale 1.08 -> 1), the "by X" line, each 0.15 s apart. Stagger cards by 0.25 s in reading order. The PDF shows the final state.
