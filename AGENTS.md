# Repository guide

This is Dheer Maheshwari's static Astro portfolio. Preserve the approved layout and interactions; see `DESIGN.md`, `DESIGN-HANDOFF.md`, `PRODUCT.md` and `design-reference/` before changing the design.

- `src/pages/` defines routes; `src/layouts/`, `src/components/`, `src/styles/` and `src/scripts/` provide their shared implementation.
- `src/site.ts` holds profile links and the placeholder switch. `src/content/projects/` holds project entries, with schema and loader in `src/content.config.ts`. README files are excluded from that collection.
- `assets/plates/` contains source artwork processed by Astro; `public/` contains files served unchanged. `tests/` contains Playwright coverage. Folder READMEs provide details.
- Use Node 24 (`.nvmrc`). Install with `npm ci`; run `npm run check`, `npm run build`, and `npm test` after code changes. Playwright tests use the built site; install Chromium with `npx playwright install chromium` if necessary.
- Routes are file-based: do not add Markdown documentation to `src/pages/`, where Astro would interpret it as a page. `src/pages/index.astro` is the homepage, `cv.astro` is the CV holding page, and `projects/` contains the list and dynamic detail template.
- Do not commit generated `dist/`, `.astro/`, test results, or dependencies. Keep sample labels and `noindex` until the placeholder content is replaced.
