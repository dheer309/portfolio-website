# Repository guide

Dheer Maheshwari’s portfolio is a static Astro site. The homepage pairs an animated London railway scene with a short introduction and featured projects. The other routes are the project index, project detail pages and a CV holding page.

## Find the change

| Task | Start here |
| --- | --- |
| Profile copy, email, GitHub, CV, project entries or routes | [Content and routes](DEVELOPMENT.md#content-and-routes) links each edit to its source. |
| Clock, weather, time preview or motion settings | [Controls and motion](DESIGN-HANDOFF.md#controls-and-motion) describes visitor behaviour. [Browser scripts](src/scripts/README.md) explains scene state and fallback. |
| Train, landmarks, crane, sky, weather effects, lights or artwork | [Scene layer map](DESIGN-HANDOFF.md#scene-layer-map) points to the owner of each layer. [Compositing](DESIGN-HANDOFF.md#compositing) covers masks, depth and WebKit. |
| Typography, colours, page layout or project rows | [Design system](DESIGN.md) defines the visual rules. [Design references](design-reference/README.md) shows the current build. |
| Setup, build, checks or deployment | [Development](DEVELOPMENT.md) covers the workflow. [Tests](tests/README.md) maps coverage and visual checks. |

## Working rules

- Keep the homepage introduction in open sky, the nearer roofs in front of the landmarks, and the viaduct aligned with the project section. Preserve the live clock, time preview, pause and reduced-motion behaviour.
- Use Node 24 and `npm ci`. After code changes, run `npm run check`, `npm run build` and `npm test`. For artwork and motion changes, check desktop and mobile in day and night, inspect overlap and blur in WebKit, and refresh affected [design references](design-reference/README.md#refreshing-the-references).
- Keep `src/pages/` for Astro routes. Put repository documentation outside it. Keep build output, test output and dependencies out of commits.
- Keep the sample project labels and `noindex` until the portfolio content is ready. See the [publishing checklist](DEVELOPMENT.md#publishing-the-portfolio-content).
