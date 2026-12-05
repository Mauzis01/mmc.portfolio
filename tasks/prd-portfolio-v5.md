# PRD: Portfolio v5 (energy everywhere, a card deck, an olive-mint theme)

## Introduction

v4 landed the Stack reel-in and the Workbench. Musa's feedback:
- The Stack needs more contrast between picked and unpicked tools, and real brand colours.
- The Workbench takes too much space; it should be a small, composed deck of three company cards in a trading-card ("Pokémon card") style.
- Newsletter and Netrion should feel more in motion.
- LinkedIn and GitHub should show as logos with names.
- He wants a new theme: Olive Garden's calm with Midnight Mint's energy, and darker cards.
- **The biggest concern:** phones must get the same kick and energy as desktop. No graphic may downgrade to a static grid on mobile.

## Goals
- Every animated section has a designed mobile version (360–430 px) with motion equal in energy to desktop.
- The Experience section fits roughly one screen on desktop.
- All motion stays transform/opacity only and pauses off screen (existing `[data-offscreen]` rule).

## User Stories

### US-301: Stack, sharper reel-in (components/stack/)
- [ ] Unpicked tools zoom out (~0.8) and drift **faster** (about 2× the current speed).
- [ ] Picked tools grow (~1.3) and stop drifting. Held tools are still: no drift, or at most a 1–2 px breathe.
- [ ] Hover zoom is clearly bigger (~1.25 on idle tools, ~1.4 on held ones).
- [ ] Logos show their **original brand colours** (simple-icons `hex` per icon; lettermarks get a sensible colour). Keep contrast on dark and light palettes, e.g. a light chip behind dark logos.
- [ ] **Mobile:** a designed version, not a plain grid. For example, the arc becomes a horizontal swipeable arc or ring of slabs at the top, the cloud drifts below, and picking reels tools up into a row under the arc with lasers. The 1400 px fallback is replaced by layouts that keep the effect at every width.

### US-302: Experience as a three-card deck (components/experience/)
- [ ] Three cards (graph8, Qlu.ai, Vyro.ai) laid out as a fanned deck, small and composed, similar in footprint to a tabbed section.
- [ ] Trading-card structure:
  - Name bar: company and dates.
  - Art window: logo or brand mark on a brand gradient.
  - Type line: industry.
  - Role line(s).
  - 3–4 "moves": each a very short recap of what Musa did, in CV style, under 12 words, with a number when there is one.
  - Footer: location or remote.
- [ ] Each card's colours come from that company's design system. Research graph8.com, qlu.ai and imagine.art (Vyro's product); note the hex values in the PR.
- [ ] Each card has a **different** hover effect, e.g. a holo foil sweep (a translated gradient layer, not `background-position`), a pointer 3D tilt (transform), and lift-and-fan-out.
- [ ] Mechanical engineering stays small: one line or a mini title block under the deck. The Workbench's 22 cards are removed.
- [ ] Mobile: the deck becomes a swipeable stack or carousel with the same hover effects mapped to tap or scroll.

### US-303: More motion in Newsletter and Netrion (components/newsletter, netrion, live)
- [ ] More things moving at once: more concurrent sends and events, shorter idle gaps, visible flow along lines.
- [ ] Same rules: Web Animations or CSS, transform/opacity, ≤30 fps tick, paused off screen and in hidden tabs, still frame under reduced motion.
- [ ] Mobile versions of Sequencer, Newsletter and Netrion keep the same density of motion: no static or simplified frames on phones.

### US-304: Olive-mint theme and darker cards (components/theme/)
- [ ] New palette "Olive Mint", the new default.
  - Base: the darkest Olive Garden look (deep olive desk).
  - Accents: Midnight Mint's energy (mint `#45e3c8`-like primary, plus one cool secondary).
  - Cards: noticeably darker than today's cream (`#fffdf2`); a muted olive-paper or dark olive-ink, the designer's call.
- [ ] `palettes.check.mjs` passes for it at every shade.

### US-305: Social links as logos
- [ ] Contact section: LinkedIn and GitHub as logo plus name, linking to `LINKEDIN_URL` and `GITHUB_URL` (https://github.com/Mauzis01). SVG, theme-coloured or brand-coloured.

## Non-Goals
- No new runtime dependencies, no canvas or WebGL.
- No content rewrites beyond the Experience card moves.

## Open Questions
- GitHub URL assumed to be https://github.com/Mauzis01 (from the repo remote).
