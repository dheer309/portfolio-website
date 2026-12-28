# Tests

Run `npm run build` first, then `npm test`. Playwright serves the built site on port 4719. Install its browser once with `npx playwright install chromium`. Set `CAPTURE=1` to save screenshots under `.impeccable/review/`.

- `portfolio.spec.ts` exercises project navigation, weather, scene controls, offline behaviour and responsive layouts.
- `train.spec.ts` checks train movement by day and night and without JavaScript.
- `skyline.spec.ts` samples the animation timelines for cloud drift, cat movement and flight paths. It checks pausing and reduced motion across the whole scene.
