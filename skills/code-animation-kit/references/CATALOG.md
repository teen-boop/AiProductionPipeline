# Code animation catalog

Recipes by what the beat must say. All subjects, words and numbers here are invented samples; replace them with the project's own.

## A versus B
**Says:** the old way stops, the new way works.
**Build:** two identical subjects side by side on the same loop length; only B carries the accent. A tries and fails (searches, hesitates, gives up), B does the task in one clean move. A short caption under each enters after the first loop starts; one line under both closes the slide.
**Subjects:** two arms (one picks), two lamps (one finds the page), two doors (one opens for the person), two keys (one fits), two plants (one grows).

## One source wakes many
**Says:** one thing (a platform, an idea, a team, a product) powers many different things.
**Build:** a pulsing accent core on top; lines (`data-draw`) reach each subject one after another, 1 s apart; each subject turns from grey to colour (CSS filter transition with the same delays) and starts its own loop (different lengths so the scene never repeats exactly). Two or three real numbers count up after the last one wakes.

## Cards in order (hooks, stories, cases, team)
**Says:** here are N examples of one idea.
**Build:** each card is `data-card`; inside, the image panel slides in from its side (`left`/`right`, alternate) or wipes, then the small line `up`, the big word `scale`, the signature line `up`. Cards stagger by 0.25-0.3 s in reading order, items inside by 0.12-0.15 s. The big word carries the accent.

## Count-up proof
**Says:** the number is the proof. `data-to`, `data-fmt` ("#K+", "#%", "1 in #"), `data-d` delay so it starts after the motion it proves. 1.6 s ease-out.

## One among many (3D)
**Says:** the market looks the same; one stands out.
**Build:** `crowd.js` in a pinned scroll stage (or `frame(u, t)` driven by time for a clip). Write `build` for the look-alikes and `hero` for the one, in the subject's shape: people (column + sphere), bottles (cylinders), houses (box + cone), chairs, trees, products. First line fades out early ("A [place] full of [things]."), "You see one." lands at the top view.

## Jointed subject loops (pose tables)
- **Pick and place:** wait, reach, close, item switches to the hand, carry, release, return.
- **Look around and settle:** head turns left, right, then settles on the target; light or eye turns on at the start.
- **Nod / bow / greet:** small repeated rotation on the top part, base still.
- **Open / close:** one part rotates 0 -> 100 degrees and back with a hold at the end.
Rules: the base never moves; only one part leads at a time; hold the important pose for 10-20% of the loop.
