# Plate Worlds examples

Two invented sample worlds built with the [`plate-worlds`](../../skills/plate-worlds/SKILL.md) skill from the same
template. Each world is three generated photographs (plates) with chroma-green screens, keyed with
`key_screens.py`, plus three generated content stills and one `world.json`.

| World | Plates | What it shows |
|---|---|---|
| `coffee-roastery/` | top-down opener, hall, bar | a person in front of a screen (alpha mask), image and text items on one screen |
| `record-shop/` | top-down opener, shop, listening booth | two portrait screens, a tiny far-away screen, a seated person in front of a screen |

## Run

```bash
cd examples/plate-worlds
python3 -m http.server 8121
# open http://localhost:8121/                                  (night roastery)
# open http://localhost:8121/?world=record-shop/world.json     (record shop)
```

Scroll: every plate arrives with a push-in, holds with a slow drift while its card is up, and pushes out toward
the next set. Click a screen or a chip to open the item.

![Before and after: the bar plate](../../docs/plate-worlds/coffee-before-after.jpg)
![Plate, alpha mask, result](../../docs/plate-worlds/record-mask-steps.jpg)
![Phone checkpoints](../../docs/plate-worlds/phones.jpg)

All names, places and images here are generated sample data.
