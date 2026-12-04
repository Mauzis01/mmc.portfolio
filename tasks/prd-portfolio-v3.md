# PRD: Portfolio v3 (story graphics, detail modal, reimagined experience & stack)

## Introduction

v2 landed the identity and the Sequencer graphic. v3 brings every Graph8 product up to the same visual standard, moves the detailed views into a full-screen modal, makes Sequencer tell one person's story while many run at once, and reimagines how experience and stack are shown so nothing resembles a tabbed "company → bullets" layout.

## Goals

- Newsletter and Netrion Labs each have a live graphic a visitor understands without reading.
- "See how it works" opens a full-screen modal (deep-linkable, closable with Esc/back), not a new page.
- Sequencer shows many people in flight **at the same time**, follows **one person's story** start to finish, shows every person's progress, and includes WhatsApp and SMS.
- Experience and Stack are presented in a new, visual way, with a headline per project.
- Text stays minimal, except Sequencer gets one more sentence of copy than now.

## User Stories

### US-101: Sequencer v3: simultaneous campaign with one story
**Acceptance Criteria:**
- [ ] 6 channels: Email, LinkedIn, WhatsApp, SMS, AI call, Dialer (theme vars `--whatsapp`, `--sms`).
- [ ] Several people are on different channels at the same moment; nothing waits for one person to finish.
- [ ] One highlighted person (illustrative name + role) has a visible journey track, e.g. Day 1 Email → Day 3 LinkedIn accepted → Day 5 WhatsApp → Replied 👍 → Meeting → Deal; the track replays with a new person each loop.
- [ ] Every person token shows progress through their plan (step dots or ring).
- [ ] Inactive parts stay readable (no element below ~0.7 opacity); focus is shown by emphasis, not by fading the rest away.
- [ ] Layout feels composed: aligned grid, consistent spacing, clear left→right (desktop) / top→bottom (phone) reading order.
- [ ] Panel copy: one-sentence pitch (≤ 20 words) and belt captions ≤ 12 words.
- [ ] "Replaces" logos: 2–3 famous tools per group, each with its name under the icon.

### US-102: Newsletter graphic
- [ ] Shows: write an issue in the editor (live preview, phone/desktop toggle) → schedule → one send fans out to many subscribers at once → opens/clicks light up; bounces and unsubscribes go to suppression (applies on every channel); double opt-in on the way in.
- [ ] Same performance rules as Sequencer; 1–2 word labels.

### US-103: Netrion Labs graphic (minimal)
- [ ] Story: many LinkedIn / Sales Navigator seats → Netrion (one place) → plugged into other systems via **API keys, OAuth, webhooks, MCP**; actions go out (connect, message, InMail, like), events come back (accepted, replied) as webhooks.
- [ ] Two uses visible: power users work Sales Nav from Netrion's inbox; other platforms (Sequencer, a CRM, an AI agent via MCP) integrate it.
- [ ] Minimal: fewer moving parts than Sequencer.
- [ ] Public wording: "bring LinkedIn into any system", never "loophole".

### US-104: Full-screen detail modal
- [ ] "See how it works" opens a full-viewport modal over the home page; URL hash `#work/<slug>` deep-links and the back button closes it.
- [ ] `role="dialog"`, `aria-modal`, labelled; focus moves in and is trapped; Esc and a close button close it; focus returns to the trigger; page behind is `inert` and does not scroll.
- [ ] Modal content is lazy-loaded (not in the home page's initial JS).
- [ ] Content structure stays STAR (hero graphic → numbers → Situation → Task → Action steps with graphics → Decisions → Result → Built with → next product).
- [ ] Sequencer and Newsletter fully written with step graphics; the other four use the template with real facts.
- [ ] `/work/[slug]` pages are removed.

### US-105: Reimagined experience
- [ ] Not tabs-per-company with bullets. A new visual form (e.g. a career "git graph"/metro line where each role is a branch and each project is a stop with a headline).
- [ ] Every project has a one-line headline (e.g. "Sequencer: one plan for every channel").
- [ ] Shows the growth arc: Mechanical engineer → QA → Full-stack → Founding engineer → Graph8.
- [ ] Uses the curated content in this repo's brief; excludes LDS, NETRONiX, GIK Consulting Group.

### US-106: Reimagined stack
- [ ] Tools are tied to the products they built (e.g. hover/tap a product to light its tools, or tap a tool to see where it shipped), not a flat chip list.

## Non-Goals
- No backend, CMS or new runtime dependencies.
- Final palette/font choice is still Musa's.

## Technical Considerations
- Static export; modal state lives in the URL hash.
- All motion transform/opacity only, paused off screen and while the modal covers the page.

## Open Questions
- Graph8 title: resume says Full-Stack Engineer, one doc says Founding Engineer. Which?
- Stealth startup (Jan–May 2025, private AI knowledge base) overlaps Graph8's Mar 2025 start. Include, and with what dates?
- Netrion MCP: shipped or planned?
