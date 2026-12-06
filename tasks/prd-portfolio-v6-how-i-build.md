# PRD: v6 — How I build first, then What I've built

## Introduction

Today the page goes Hero → graph8 → Qlu.ai → imagine.art → How I build → Stack → Experience → Contact. The work is grouped by
company, and the process ("How I build") is buried in section 04 next to two domain cards (graph8 "Go-to-market & sales",
Qlu.ai "Recruitment").

Musa wants the page to lead with **how he builds**, then show **what he built** as products with their own names, with no
company names. Companies and their industries stay in one place only: the Experience trading cards.

New order:

| # | Section | id |
|---|---|---|
| — | Hero (unchanged) | — |
| 01 | How I build | `#how` |
| 02 | What I've built | `#work` |
| 03 | Stack (now pins to the screen) | `#stack` |
| 04 | Experience (industries added) | `#experience` |
| 05 | Contact | `#contact` |

## Goals

- The first thing after the hero is the build process, shown as a flow: Listen → Imagine → Slice → Ship → Observe → Scale.
- "What I've built" shows products by product name. No company name, no company URL, anywhere in that section.
- "Other things I've built" is a pinned carousel: the page's normal down-scroll slides the cards sideways, then the page carries on.
- The Stack section pins to the screen for a short stretch of scroll.
- **Nothing ever scrolls the page on its own.** No JS scrolling, no timers moving scroll position, no scroll snapping of the page.
- Same motion energy on phones as on desktop (Musa's bar for mobile).

## User Stories

### US-601: How I build is section 01 and reads as a flow
**Description:** As a visitor, I want to see how Musa builds straight after the hero, so I understand his approach before his work.

**Acceptance Criteria:**
- [ ] Section `#how` sits directly after the hero, label `01 / How I build`.
- [ ] Six steps from `BUILD_STEPS` shown as a connected flow (a path or line joining the steps, with motion along it), not as six equal boxes.
- [ ] Each step has a name, a short line, and one concrete example from Musa's real work (e.g. Listen: "Sales reps juggling six tools for one prospect").
- [ ] The domain cards (graph8 "Go-to-market & sales", Qlu.ai "Recruitment") are removed from this section; `DOMAINS` is deleted from `app/content.ts`.
- [ ] Motion is transform/opacity only and pauses off screen (existing `[data-offscreen]` rule).
- [ ] Phone version (360–430px) is designed, not a squashed desktop layout: e.g. the flow runs top to bottom.
- [ ] Typecheck and lint pass. Verify in browser (e2e-tester).

### US-602: What I've built, product names only
**Description:** As a visitor, I want to see the products Musa built by their own names, so the section is about him and not his employers.

**Acceptance Criteria:**
- [ ] One section `#work`, label `02 / What I've built`, replacing the three company chapters.
- [ ] Heading is about Musa, not graph8. Default: "Products I took from an idea to thousands of users." (final copy: designer's call).
- [ ] Big cards, in order: Sequencer, Newsletter, Netrion Labs. Everything inside them stays as it is except:
  - Eyebrow shows only the product name, highlighted: `Sequencer`, `Newsletter`, `Netrion Labs` (no "graph8 ·", no "netrionlabs.com").
  - Title stays the product's punchline, e.g. Sequencer: "One plan, every channel, thousands of people".
- [ ] "graph8" does not appear in any big card's visible copy (check highlights: "organizations on graph8" → "organizations").
- [ ] Typecheck and lint pass. Verify in browser.

### US-603: Other things I've built, a pinned carousel
**Description:** As a visitor, I want the smaller projects in a sideways carousel that moves as I scroll, so I see them all without a long page.

**Acceptance Criteria:**
- [ ] Sub-heading inside `#work`: "Other things I've built" (copy: designer's call).
- [ ] Cards, no company names:
  - **AI executive search** — "Describe the person. Get a ranked shortlist." (today's QluSearchPanel)
  - **Yori** — "Any LinkedIn profile, summed up in one click." (today's YoriPanel)
  - **Enterprise AI platform** — "Consumer GenAI, made ready to sell to enterprises." (today's ImaginePanel)
- [ ] Cards keep their mini animations (belt + animated stage), in a compact layout smaller than the big cards.
- [ ] Each card: feature name, punchline, one-line explanation, its animation, and "See how it works" opening the existing case study.
- [ ] The carousel block is one viewport tall and one viewport wide. While it is on screen it **pins** (`position: sticky`), and the page's normal vertical scroll moves the card track from right to left. When the last card is fully in view, the pin releases and the page scrolls on.
- [ ] The track's movement is a CSS scroll-driven animation (`animation-timeline: view()`), so it follows the user's own scroll and Lenis. No JS sets scroll position.
- [ ] Browsers without scroll-driven animations: no pin; the track becomes a native horizontal scroller (swipe / shift-scroll).
- [ ] Keyboard: tabbing to a card's link brings that card into view.
- [ ] `prefers-reduced-motion`: no pin; plain horizontal scroller.
- [ ] Phones: the same pinned sideways movement, one card per screen width.
- [ ] Verify in browser: scrolling stops → the page does not move by itself (no auto-scroll, no snap).

### US-604: Stack pins to the screen
**Description:** As a visitor, I want the Stack to hold still for a moment so I can pick a product before it scrolls away.

**Acceptance Criteria:**
- [ ] `#stack` pins (`position: sticky; top: 0`) for about half a screen of scroll, then releases.
- [ ] StackReel's lasers and dock still line up while pinned (it measures with `getBoundingClientRect`; re-check during and after the pin).
- [ ] No pin on reduced motion, or where the stack layout is taller than the screen.
- [ ] Verify in browser at desktop and phone width.

### US-605: Industries on the Experience cards
**Description:** As a visitor, I want to see which industry each company is in, now that the domain cards are gone.

**Acceptance Criteria:**
- [ ] `CAREER[].industry`: graph8 → "Go-to-market & sales", Qlu.ai → "Recruitment", imagine.art → "Generative AI".
- [ ] No other change to the cards.

### US-606: Links, labels and numbering follow the new order
**Acceptance Criteria:**
- [ ] Nav: How I build · Work · Stack · Experience.
- [ ] Skip link and hero scroll cue point to `#how`.
- [ ] Section labels renumbered 01–05.
- [ ] Case-study hashes (`#work/<slug>`) still open their modals; the new `#work` section id must not open a modal by itself.

## Functional Requirements

- FR-1: `app/page.tsx` renders: hero, `#how`, `#work`, `#stack`, `#experience`, `#contact`, all as `main > section` (Ambient needs it).
- FR-2: `PanelFrame` gets the product name as the eyebrow; the `company` prop is replaced by `name`.
- FR-3: `PanelFrame` gets a compact variant for carousel cards (smaller type, stacked layout, no highlights row).
- FR-4: The carousel pin is CSS only: a tall wrapper (height = 100svh + track overflow), a sticky 100svh inner, and the track translated by a `view()` timeline. JS may only measure the track width into a CSS variable.
- FR-5: No code calls `scrollTo`, `scrollBy`, `scrollIntoView` on the page, or Lenis `scrollTo`, except as a reaction to keyboard focus (FR-6).
- FR-6: When a carousel card's link takes keyboard focus, the page scrolls to the point where that card is in view.
- FR-7: Delete what goes: `DOMAINS`, `Chips`, the `.mini-grid`/`.steps` CSS, `ChapterHeading` if unused.

## Non-Goals

- No hero changes. The hero marquee still names "Qlu.ai search" and "Imagine SDKs" (follow-up if Musa wants it).
- No changes to case-study modal content (it still names companies).
- No new dependencies (no GSAP/ScrollTrigger); CSS scroll-driven animations plus the existing Lenis.
- No page-level scroll snapping.

## Design Considerations

- Reuse: `PanelFrame`, belts (`useBelt`, the active pill's CSS fill is the timer), `.reveal`, theme tokens only (no hard-coded colours).
- The flow in #how is the hero moment of the page after the hero: designer owns its look.
- Big cards keep today's look; the change is copy and the eyebrow.

## Technical Considerations

- Static export; no runtime server.
- Belts inside the carousel keep running only while their card is on screen (existing pause rules).
- Sticky breaks if an ancestor has `overflow: hidden`/`auto`; check `main` and `section`.
- Lenis smooths window scroll, so `view()` timelines follow it with no extra code.
- Firefox has no scroll-driven animations by default → falls back to the horizontal scroller (US-603).

## Success Metrics

- Within one screen of scrolling past the hero, a visitor sees all six build steps.
- Zero company names in `#how` and `#work`.
- No page movement when the user isn't scrolling (checked by e2e: record scrollY for 3s idle at each pinned section).

## Open Questions

- Should the imagine.art work be one carousel card or four (SDKs, Payments dashboard, Tracing, Feature flags)? Default: one card, its belt already walks the four.
- Final heading copy for #how and #work.
