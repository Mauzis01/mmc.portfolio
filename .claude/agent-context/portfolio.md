# Portfolio site gotchas

- Static export only (`output: "export"`): no API routes, middleware, ISR or `next/image` optimisation. Anything dynamic must run client-side. This is what keeps Vercel cost at ~0.
- Motion must stay compositor-only (transform/opacity). The reviewer flagged background-position, filter and CSS-var-on-<html> animations as full repaints; don't reintroduce them.
- A sibling with `will-change: transform` (e.g. `.hero-grid`) paints above non-positioned content; give the content `position: relative`.
- Scroll reveals are CSS `animation-timeline: view()` behind `@supports`; never hide content until JS runs (crawlers/screenshots saw a blank page).
- Sequencer sim (`components/sequencer/simulation.ts`): settle `toChannel` arrivals before `toWorker` in the same frame, or the daily limit can be breached by one.
- `next dev` rewrites `AGENTS.md` (Next's own agent rules); commit it, don't fight it.
- Real Graph8 facts: Sequencer sends via Gmail/SMTP, SES is newsletter-only; LinkedIn platform has no "follow" action. Keep copy accurate to this.
