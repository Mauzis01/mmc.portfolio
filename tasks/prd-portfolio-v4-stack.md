# PRD: Stack "reel-in" orbit (and Experience rethink)

## Introduction

The Stack section (`components/stack/StackMap`) reads plain: a product list beside tool chips. Musa wants it to feel like an instrument. On the left there is a curved line with the products sitting on it as slabs. On the right, every tool floats slowly in space as a logo and a name. Picking a product fires a "laser" from its slab to each tool it was built with and **reels those tools in**. They come forward and grow; the rest drift back, smaller and out of focus.

Experience gets a separate rethink. The designer pitches concepts first and Musa picks (see US-205).

## Goals

- The section is understood without reading: pick a product, see its tools pulled out of the cloud.
- Every tool, NestJS, Celery and Temporal included, is visible and named in the floating cloud. Nothing hides in an "also use" footnote.
- SVG logos only (no PNG). Motion stays compositor-only (transform and opacity) and pauses off screen.

## User Stories

### US-201: The product arc (left)
- [ ] A large curved line hugs the left side of the section, like a quarter or half circle whose centre sits off-screen to the left.
- [ ] The product slabs sit along the curve, each rotated or offset to follow it: Sequencer, Newsletter, Netrion Labs, Qlu search, Yori, Imagine SDKs, Payments dashboard, Private assistant (from `STACK_PRODUCTS`).
- [ ] **Hover/focus:** a clear "pick" animation. The slab slides outward from the line, the arc segment under it lights up, and a small grip or tick shows it is being picked. Uses transform and opacity only.
- [ ] Slabs are `<button aria-pressed>`, reachable by keyboard; arrow keys move along the arc.

### US-202: The floating tool cloud (right)
- [ ] The cloud is centred around 70–75% of the section width. Each tool is an SVG logo plus its name.
- [ ] Each tool drifts on its own very slow CSS loop (`translate` only, 20–40 s, a different delay and path per tool, small amplitude). There is no JS per frame.
- [ ] Every tool in `STACK_LAYERS` appears, at equal prominence when nothing is picked. The layer may tint the tool subtly; it is never a heading.
- [ ] Logos: simple-icons SVGs (CC0) saved in `public/logos/stack/`, painted in theme colour (CSS `mask-image` with a theme background, or inline `currentColor`). Tools with no icon (FAISS, Unipile, CleverTap, LLM APIs, Agentic workflows, BullMQ, etc.) get a clean lettermark SVG in the same style. No PNGs.

### US-203: Reel-in on select
- [ ] Clicking or tapping a slab selects that product; clicking it again (or Esc) releases it.
- [ ] A laser line shoots from the slab to each tool the product uses. Each line is an element drawn by `scaleX` from 0 to 1 with a small stagger, then the tools travel toward a focus cluster near the arc and scale up (~1.15–1.25).
- [ ] Tools the product doesn't use step back: scale ~0.85, lower opacity (still ≥ 0.45 and readable on hover). "Out of focus" is done with opacity and scale; if blur is used it is static (toggled once), never animated.
- [ ] Switching products re-aims the lasers: the old tools drift back as the new ones come in.
- [ ] Positions are measured once per select or resize, not every frame.
- [ ] A live region announces "Sequencer: built with TypeScript, Python, …".

### US-204: Truthful data
- [ ] `STACK_PRODUCTS` gains only what the resume docs support. Qlu search: Next.js, SCSS. Yori: Redux / RTK, SCSS, Node / Express, PostgreSQL.
- [ ] NestJS, Celery and Temporal stay unlinked (no product proven) but float in the cloud at full size.

### US-205: Experience rethink (concepts first, no code)
- [ ] product-designer pitches 2–3 concepts as word pictures plus ASCII sketches.
- [ ] Mechanical engineering is present but small (an origin note, not a stop of equal weight).
- [ ] Consumer GenAI is not played up. Vyro stays as a job, low-key.
- [ ] Musa picks one; it is built in a later round.

## Non-Goals
- Mobile layout polish (later round). On narrow screens it must not break: the arc becomes a horizontal row and the cloud a wrapped grid.
- No animation libraries, canvas or WebGL.

## Technical Considerations
- Static export. Tool drift lives in CSS keyframes and is paused by the existing `[data-offscreen]` rule.
- Under reduced motion there is no drift, and select is an instant highlight with static lines.
- Replaces `StackMap` and its CSS; remove what goes unused.
- Logos are nominative use: small, unaltered shapes.

## Open Questions
- Which products used NestJS, Celery and Temporal (if any)? Linking them would make them reel in too.
