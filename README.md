# musachughtai

Personal portfolio. Next.js 16, statically exported (`output: "export"`), so Vercel serves plain files from its CDN with no serverless cost.

```bash
npm install
npm run dev        # local dev
npm run build      # static site in ./out
npm run typecheck
```

- No animation libraries: SVG + CSS, plus one `requestAnimationFrame` loop for the Sequencer diagram (paused offscreen, still frame for reduced motion).
- Content lives in `app/content.ts`.
