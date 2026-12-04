# Portfolio site gotchas

- Static export only (`output: "export"`): no API routes, middleware, ISR or `next/image` optimisation. Anything dynamic must run client-side. This is what keeps Vercel cost at ~0.
- Motion must stay compositor-only (transform/opacity). Lag came from nav backdrop-filter, a box-shadow pulse, a masked pointer-following card glow and always-on loops; don't reintroduce any of them.
- `Ambient.tsx` sets `data-offscreen` on `main > header, main > section`; globals.css pauses every animation inside. New pages must keep `<main>` → `<section>` structure and render `<Ambient />` to get this.
- A sibling with `will-change: transform` (e.g. `.hero-grid`) paints above non-positioned content; give the content `position: relative`.
- Scroll reveals are CSS `animation-timeline: view()` behind `@supports`; never hide content until JS runs (crawlers/screenshots saw a blank page).
- Sequencer sim (`components/sequencer/simulation.ts`): settle `toChannel` arrivals before `toWorker` in the same frame, or the daily limit can be breached by one.
- `next dev` rewrites `AGENTS.md` (Next's own agent rules); commit it, don't fight it.
- Real Graph8 facts: Sequencer sends via Gmail/SMTP, SES is newsletter-only; LinkedIn platform has no "follow" action. Keep copy accurate to this.
- Colours are theme-driven: palettes in `components/theme/palettes.ts` → CSS vars on <html> (server default + pre-paint localStorage script). Never hard-code colours. Page colours are `--x`, card colours `--card-x`; globals.css swaps them inside `.card`/`.on-surface`, so anything painted with `--surface` must carry one of those classes. Storage key is `portfolio-theme-v2`; font pairs are saved with the theme (only the default pair preloads). Hide the picker via `SHOW_THEME_PICKER` in `app/content.ts`.
- Belts (`components/belt/`): the active pill's CSS fill animation *is* the timer (advances on animationend), so pausing = pausing the animation. Don't add setInterval timers.
- Netrion Labs public site is https://netrionlabs.com; yoto.ai and yori.ai have no usable public page, so don't link them.
- Sequencer graphic (`components/sequencer/`) moves people/signals with the Web Animations API (one handoff per move, no per-frame DOM writes); `simulation.check.mjs` (run with node) asserts daily limits never breach. Limits are shrunk to 5/4/3/4 on purpose so a day visibly fills.
- Case studies: all content in `app/case-studies.ts` (`CASE_STUDIES`, STAR shape, `todo` never rendered); `/work/[slug]` exports as `work/<slug>.html` (no trailingSlash; Vercel serves it fine). Panel slugs must match.
- Plan/spec lives in `tasks/prd-visual-portfolio-v2.md`.
