# PRD: Visual Portfolio v2 (identity, live Sequencer, case studies)

## Introduction

The portfolio works but reads like a text-heavy dashboard and shares a "dark techy" look with a colleague's site. v2 gives it its own identity (colourful backgrounds, distinct type), makes the home page a **visual** tour where each card shows what a product does with minimal text, makes Sequencer look like a real campaign full of people, and adds a **detailed case-study view** per product that tells the story with STAR (Situation, Task, Action, Result) and step-by-step workflow graphics.

The page must also get lighter: no animation runs unless it is on screen.

## Goals

- A visitor recognises the site by its background and type within one second: not black, not white, not navy.
- Each home card is understood from the graphic alone; text on a card is at most a title, one short line and labels.
- The Sequencer graphic reads as "a campaign sending to people, replies coming back good or bad, one person became a deal" without any caption.
- The "what Sequencer replaces" story is told with real tool logos and a punchline, not a struck-through list.
- Every product has a case-study page with STAR structure and a step-by-step workflow graphic.
- Smooth on a mid-range laptop: no long tasks from animation, no repaint-heavy effects, zero animation work for anything off screen.

## User Stories

### US-001: Colourful, techy palettes
**Description:** As Musa, I want palettes whose *backgrounds* are colours (orange, green, yellow, blue and more) so the site has its own identity.

**Acceptance Criteria:**
- [ ] At least 8 new palettes whose `bg` is a real colour (e.g. safety orange, acid lime, signal yellow, electric blue, forest green, terracotta, lilac, mint), each still reading "techy" (ink-dark or paper-light surfaces, mono labels, grid).
- [ ] Every palette sets its own `success`/`error` colours (good/bad replies) that contrast with its background and surfaces (WCAG AA 3:1 for graphics, 4.5:1 for text).
- [ ] Existing palettes stay available; the new colourful ones are listed first and one of them is the default.
- [ ] Typecheck passes. Verify in browser on at least 3 palettes.

### US-002: Font pairs in the picker
**Description:** As Musa, I want to try several font pairings so I can pick the one that fits.

**Acceptance Criteria:**
- [ ] Picker has a "Type" section with 5–6 pairs (display + body + mono), e.g. Geist/Geist Mono, Space Grotesk/JetBrains Mono, Bricolage Grotesque/IBM Plex Mono, Sora/Space Mono, Unbounded+Inter/JetBrains Mono, Chakra Petch/IBM Plex Mono.
- [ ] Choice is saved with the theme and applied before first paint (no flash).
- [ ] Only the chosen pair's font files download (alternates are not preloaded).
- [ ] Headings use `--font-display`; body `--font-sans`; labels `--font-mono`.

### US-003: Animate only what is on screen
**Description:** As a visitor, I want the page to feel smooth and not drain my laptop.

**Acceptance Criteria:**
- [ ] Every looping animation (hero grid, marquee, pulse, steps, belts, Sequencer) is paused when its section is off screen or the tab is hidden.
- [ ] No animation of `box-shadow`, `filter`, `background-position` or layout properties; only `transform`/`opacity`.
- [ ] No `backdrop-filter` on the sticky nav.
- [ ] Pointer glow does not repaint cards on every move.
- [ ] Chrome Performance recording of a 10 s scroll shows no long tasks (>50 ms) caused by animation.

### US-004: Sequencer as a live campaign of people
**Description:** As a visitor, I want to see at a glance that Sequencer runs a campaign to real-feeling people and some of them convert.

**Acceptance Criteria:**
- [ ] Left: an ICP audience shown as **people tokens** (abstract avatar: head+shoulders glyph or initials disc, coloured by persona: e.g. VP Sales, RevOps, Founder), no photos.
- [ ] A visible **campaign** with a schedule (clock / day-strip showing send windows) and a worker that releases people in small batches (rate limit visible as a gauge or queue).
- [ ] Signals travel as clearly visible pulses along channel lanes (email, LinkedIn, AI call, dialer) to the person and **signals come back**: green = positive reply / accepted / booked, red = negative / unsubscribe, neutral = no answer.
- [ ] A person who replies positively moves to a **"Qualified → Meeting booked → Deal"** end zone with a success mark; a negative reply exits to "Stopped".
- [ ] Running counters: sent, replied, positive, meetings.
- [ ] No sentence-length text inside the graphic; labels are 1–2 words.
- [ ] Runs on transform/opacity only, ≤30 fps, paused off screen/hidden tab, static frame under reduced motion; works at 360 px wide.

### US-005: "Replaces your whole stack" with logos
**Description:** As a visitor, I want to instantly see that Sequencer does the job of the big tools.

**Acceptance Criteria:**
- [ ] Real tool icons (from `public/logos/`): Smartlead, Instantly, lemlist, HeyReach, Expandi, Orum, Aircall, Outreach, Salesloft, Apollo, HubSpot, Salesforce, Pipedrive, Clay, Gong.
- [ ] Grouped by job (Email, LinkedIn, Calls, Sequencing, CRM/data) and visually **converging into one Sequencer mark**; no strike-through.
- [ ] One punchline, e.g. "Their whole stack. One plan." Optional short sub-line.
- [ ] Logos are lazy-loaded, sized, with `alt` names; the block is under 40 KB total.

### US-006: Minimal-text cards
**Description:** As a visitor, I want each card to show what the product does, not explain it.

**Acceptance Criteria:**
- [ ] Each panel: title, one line (≤ 12 words), graphic, 2–3 numbers, belt pills, a "See how it works →" link to its case study.
- [ ] Belt captions are ≤ 8 words or removed; the graphic carries the meaning.
- [ ] Long bullet lists and paragraphs move to the case-study pages.

### US-007: Case-study page template (STAR)
**Description:** As a hiring manager, I want a structured deep dive per product so I can judge the problem, my role and the result.

**Acceptance Criteria:**
- [ ] Static route `/work/[slug]` (generated at build, works with `output: "export"`).
- [ ] Sections in this order:
  1. **Hero:** product name, one-liner, role, dates, company, external link, large version of the home graphic.
  2. **At a glance:** 3–4 numbers.
  3. **Situation:** who the customer was and the pain, with a small visual (e.g. the tool stack they juggled).
  4. **Task:** what I owned + constraints as chips (scale, limits, compliance, deadline).
  5. **Action:** a step-by-step workflow. A sticky graphic on one side changes as the reader scrolls through numbered steps on the other side (mobile: graphic above each step). Each step = short title + ≤ 2 lines.
  6. **Decisions:** 2–4 trade-off cards ("Chose X over Y because Z").
  7. **Result:** before → after numbers and outcomes.
  8. **Built with:** stack chips.
  9. **Next product** link and back to home.
- [ ] All case-study content lives in one data file; adding a product = adding one entry.
- [ ] Sequencer case study filled in fully; others can start with the template and real data from `app/content.ts`.

### US-008: Sequencer workflow steps (case study Action section)
**Description:** As a reader, I want Sequencer's flow broken into steps with a graphic each.

**Acceptance Criteria:**
- [ ] Steps: 1 Define the ICP (filters → list of people) · 2 Build the plan (email → LinkedIn → call, with waits) · 3 Schedule (send windows, time zones) · 4 Worker releases people within each inbox/seat daily limit · 5 Send on each channel (Gmail/SMTP inboxes, LinkedIn via Netrion, AI voice, dialer task) · 6 Signals come back (opened, accepted, replied, call outcome) · 7 Classify reply (positive / negative) and stop the plan · 8 Qualified → meeting → deal in CRM.
- [ ] Each step has its own small graphic highlighting that part of the system.

## Functional Requirements

- FR-1: Palettes are data in `components/theme/palettes.ts`; each may override status colours.
- FR-2: The theme picker saves `{palette, primary, secondary, fontPair}` and the pre-paint script applies it.
- FR-3: One shared on-screen mechanism (IntersectionObserver setting a data attribute) pauses CSS animations in off-screen sections; JS loops check the same signal.
- FR-4: The Sequencer simulation stays pure (`simulation.ts`); people, replies and conversions are part of its state, randomness passed in.
- FR-5: Case studies are statically generated from a `CASE_STUDIES` data array via `generateStaticParams`.
- FR-6: Home panels link to `/work/<slug>`.

## Non-Goals

- No CMS, no MDX pipeline, no analytics.
- No photos of real people in graphics; Musa's own photos come later.
- No Three.js or animation libraries.
- No final palette/font decision in this PRD; Musa picks from the picker.

## Design Considerations

- Identity: coloured background + ink cards (think lab equipment / terminal on a coloured desk) rather than glassy dark UI.
- Reuse `PanelFrame`, `useBelt`, `SequencerViz` focus states, theme vars. Never hard-code colours.
- Case-study Action stepper reuses the same visual language as the home graphic.

## Technical Considerations

- Static export (`output: "export"`): no server code, ~0 Vercel cost.
- Fonts via `next/font/google` with `preload: false` for non-default pairs.
- Logos are third-party trademarks used to name competitors (nominative use); keep them small and unaltered.
- Performance budget: home JS stays near current (~180 KB gz incl. runtime); logos ≤ 40 KB; no new runtime deps.

## Success Metrics

- Lighthouse performance ≥ 95 on desktop, ≥ 85 on mobile.
- A first-time viewer can describe Sequencer's flow from the graphic alone.
- Musa picks a palette + font pair without asking for more options.

## Open Questions

- Final palette, primary/secondary and font pair (Musa decides after trying the picker).
- Real numbers for the Sequencer funnel (replies %, meetings) or keep them illustrative and labelled.
- Which case studies get full content first after Sequencer (suggest Netrion and Qlu search).
- Graph8 link on Newsletter panel: keep or drop.
