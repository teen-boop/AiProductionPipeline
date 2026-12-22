---
name: pitch-strategy-story
description: >-
  Builds the story and every line of a creative-strategy pitch for a client (deck, scroll site and its PDF):
  the slide-by-slide arc from the client's problem to a launch film, hook cards in one formula, content
  formats, a "how every clip is built" test script and text rules that keep each headline an idea for the
  client. Writes 02_STRATEGY/PITCH_STORY.md. Use when asked for a pitch, creative strategy, pitch deck or
  page, hooks for a pitch, or to rework a deck's structure or headlines. Triggers - pitch deck, creative
  strategy, pitch the strategy, hooks for the pitch, content concept, campaign story, launch film idea.
  Example - "pitch for a smart-oven maker" gives an 18-chapter arc with hook cards.
---

# Pitch strategy story

Stage: research -> **pitch story and texts** -> visuals (stills on the image pipeline) -> deck / scroll site (`scroll-pitch-site`) -> PDF (`site-to-pdf`).

## This project first (binding)
1. **Study this project.** Read the client brief, the research folder and the client's own site words before writing a line. Say in concrete terms what the brief asks for (deliverables, audiences, mandatories, words they must never be called).
2. **Learn from this project's results** in its `LESSONS.md`: every rejected line and every approved one, with why.
3. **Stay inside this project.** No names, images, fonts, numbers or lines from another client or pitch.
4. **Examples here are samples.** Every brand, number and line below is invented.
5. **Improve the skill, not a memory of one project:** general lessons go here without client names.

## Who we pitch to
Decide first and write it at the top of the story file: are we pitching the strategy **to the client** (their team sees how we would make them stand out), or making material **for the client's audience** (investors, buyers)? A pitch to the client may say "today you look like everyone"; material for their audience never does.

## The arc (default, cut what the brief doesn't need)
Each block is a chapter of the deck and the site. One idea per slide.

| # | Chapter | What it does | Sample headline (invented) |
|---|---|---|---|
| 1 | Problem | Giant one word, then what the client solves and what has to be solved now | PROBLEM. |
| 2 | Nightmares | The hook formula rotating through client types (B&W, one word changes) | How Brightloop solved the biggest nightmare of every bakery: NIGHT SHIFTS. |
| 3 | Audience | Giant word + 3 portraits, each with 3-4 plain pains; one block per audience the brief names | AUDIENCE. |
| 4 | Why the client | What only they can do, in their own site words; numbers only with a public source | Other ovens need a baker. Brightloop ovens learn. |
| 5 | How do we get noticed? | The turn from strategy to visuals | How do we get noticed? |
| 6 | Everyone looks the same | A wall of competitor homepages, desaturated | Every company makes the same thing: a demo video. |
| 7 | But the client is unique | Grey image, ONE accent element appears (a drop, a dot, a colour part of their product) | But Brightloop is unique. |
| 8 | Switch on | The accent floods the page; a human and the product meet | It's time to make ovens cool! |
| 9 | Logo / line | The brand mark built by the product itself | Now everyone sees Brightloop. |
| 10 | Agenda | The 3-4 stages of the plan, short | Videos from the footage you already have. Hooks. Personal stories. Launch film. |
| 11 | Formats | 4-5 formats with length and job; channels only where the brief names them | Five formats. One brain in every frame. |
| 12 | How every clip is built | One test script as a 6-beat table (hook, problem, who solved it, what the product does, proof, call to action) | How every clip is built. |
| 13 | Footage you already have | Recut the client's archive under one new message | Every video you already have. One new message. |
| 14 | Hook cards | 6-8 cards in the formula, each on a real case, with a picture | (formula, see below) |
| 15 | Visual | Fonts + palette + the accent rule | Visual. Design is the main thing. |
| 16 | Personal stories | People whose day the product changed, one line each | Now the job fits him. |
| 17 | Honest questions | Real people ask the founders one unscripted question each | Ask the people who build the ovens. |
| 18 | Legacy -> launch film | A backstory from the client's own culture leads to the film's name | Introducing MAESTRO. |
| 19 | Your task | The one line the whole strategy serves | One brain. Any oven. Your task. |

## Story devices that worked
- **Monochrome first, one accent later.** Everything before "but the client is unique" is black and white. The accent colour appears once, small (a drop), then takes over. Never use the accent before that beat.
- **Their product makes the turn.** The colour, the logo and the hands scene come from a physical detail of the client's product (a coloured part, a material). Find that detail in their photos first.
- **Legacy backstory.** "[Their country/field] gave the world [great names]. Their legacy made the world around them better. Now it's time for [client]." -> the launch film's name comes from that world (a conductor, a builder, a navigator). Check every name and date.
- **Personal stories.** Real roles, everyday pain, one physical change: back pain gone, employee of the month, a wheelchair user whose station now fits him. Headline is the change in 4-6 words.
- **Honest questions.** Workers, kids, people from the street ask the founders one question each, unscripted, vertical 60-120 s.

## Hooks
**Formula (default):** `How [Client] solved the biggest nightmare of every [client type]: [PROBLEM].` On a card: small serif line "The biggest [type] nightmare is solved:" / giant PROBLEM in the accent / "by [Client] [product]." + one real case line under it.
Other families, use when they fit: "What if a [product] [could do the impossible thing it already does]?"; "[Customer] from [X] to [Y] with [Client]." (only with public numbers).
- Every hook says who, the situation and what they get, in the audience's own words (use `ad-research-glossary` / `ad-copy-director` when the project has an ad library).
- Real cases only: client and customer names from public sources, numbers with a link in the story file. Vendor claims are marked "confirm before public ads".

## Text rules (binding)
- **Every headline is an idea for the client.** Never our process ("we will research", "phase 1"), never a slogan with no subject.
- **No small labels.** No eyebrow tags, no "one nightmare · one client", no category chips, unless the user asks. The slide number is the only small type.
- **Never attack what the client makes.** Don't write "not demos" if they make demos; start from their own site words.
- **No invented numbers**, no invented customers, nothing non-public (funding rounds, unannounced deals) in any external tool.
- **No long dashes** in any visible text.
- Slides are numbered 01..N bottom right; the user refers to them by number. After every change: renumber, re-export the PDF, redeploy the site.

## Output
`02_STRATEGY/PITCH_STORY.md`: who we pitch to, the arc table with final headlines and body lines, hook cards with sources, the test script table, open facts to confirm. Then hand the story to the deck/site build. Keep the previous version on every major change (`index_vN.html`, `_vN.pdf`).

## Check before showing
Read it as the client: does slide 1 name their real problem in their words? Does any line attack what they make? Is any number without a source? Is there a small label anywhere? Is the accent used before the turn?

## Examples

**Example 1: Pitch for a smart-oven maker**
- Request: "We pitch a smart-oven company. Write the pitch story and hooks from their site and brief."
- What happens: Settles who we pitch to, then fills the arc table (problem, nightmares, why the client, how do we get noticed, formats, test script, hook cards) in the client's own site words. Saves 02_STRATEGY/PITCH_STORY.md with sources and open facts to confirm.

**Example 2: Rework headlines**
- Request: "Slide 6 and 9 headlines feel like our process notes. Fix them."
- What happens: Rewrites each headline as an idea for the client, removes small labels and any line attacking what the client makes, and flags numbers without a public source. Keeps the previous version and tells you to renumber slides and re-export the PDF.
