# Tests

Run `npm run build` first, then `npm test`. Playwright serves the built site on port 4719. Install Chromium once with `npx playwright install chromium`.

| Suite | Coverage |
| --- | --- |
| [portfolio.spec.ts](portfolio.spec.ts) | Static project navigation, offline and mocked weather, clock popover, scene overrides, sun/moon dragging and keyboard controls, responsive layout. |
| [train.spec.ts](train.spec.ts) | Moving train in day and night and with JavaScript disabled. |
| [skyline.spec.ts](skyline.spec.ts) | Cloud drift, cat motion, crane slew and hoist, flight paths, mobile sun/moon clearance, art and slider alignment, drag hint position, pause and reduced motion. |
| [landmarks.spec.ts](landmarks.spec.ts) | Landmark spacing and scale, GMT/BST clock hands and preview controls, wheel movement, level cabins, pausing and reduced motion. |

Pin the London clock and mock or block the weather service in scene-dependent tests. Avoid relying on the time of day when the suite runs.

## Visual checks

`CAPTURE=1 npm test -- tests/portfolio.spec.ts -g 'layout fits'` saves review screenshots under `.impeccable/review/`. These are working captures. The [design references](../design-reference/README.md) describe the saved homepage states and how to refresh them.

Install WebKit with `npx playwright install webkit` and run `npm test -- --browser=webkit` for a second browser pass. Inspect desktop and mobile at normal size and zoom, in day and night. Scrub through dusk and look at moving overlaps, including cloud and leaf edges in front of the discs. Check both phases of the Shard beacon when changing lighting. Inspect the wheel spokes, cabin mounts and crane wire when changing SVG rendering.
