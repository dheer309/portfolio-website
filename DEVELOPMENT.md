# Development

The portfolio builds static HTML from Astro, TypeScript, CSS and Markdown. The homepage loads browser JavaScript for the London scene and weather. Project pages and navigation work from the generated HTML. See the [scene handoff](DESIGN-HANDOFF.md) for the interactive layers.

## Run locally

Use Node 24, as pinned by [.nvmrc](.nvmrc).

```sh
npm ci
npm run dev
```

Open the local address that Astro prints. To serve the production build, run `npm run build` followed by `npm run preview`. Preview reads `dist/`, so rebuild after a source change.

## Content and routes

| Change | Edit here |
| --- | --- |
| Name, introduction, GitHub, email and CV link | [site.ts](src/site.ts) supplies the shared profile details. |
| Homepage `/` | [index.astro](src/pages/index.astro) arranges the clock, intro, scene and selected projects. [Projects.astro](src/components/Projects.astro) renders the featured rows. |
| Project entries and featured order | Add or edit [project Markdown](src/content/projects/README.md). The entry’s path determines its URL. Give it a positive integer `featured` rank to include it on the homepage. |
| Project index `/projects/` | [Projects index](src/pages/projects/index.astro) provides the page. [Projects.astro](src/components/Projects.astro) renders the list on both routes. |
| Project detail `/projects/<id>/` | [Detail template](src/pages/projects/%5Bid%5D.astro) renders the Markdown, title and icon. [Collection schema](src/content.config.ts) defines the entry format. |
| CV `/cv/` | [CV page](src/pages/cv.astro) provides the holding copy. Update the `cv` value in [site.ts](src/site.ts) if the CV will live elsewhere. |
| Browser title, description, fonts, favicon and robots metadata | [Page.astro](src/layouts/Page.astro) wraps every route. Individual pages can supply their own metadata. |

## Publishing the portfolio content

1. Replace the sample project entries and the example email. Publish the CV or point its link to the final location.
2. Check the Featured list, All projects links and CV navigation at desktop and mobile widths.
3. When the content is ready, set `site.placeholders` to `false` in [site.ts](src/site.ts). This removes the sample project labels and the site-wide `noindex` tag.

## Verify and deploy

Run the checks below after code changes. Playwright runs the built site on port 4719. See [Tests](tests/README.md) for WebKit and visual checks.

```sh
npm run check
npm run build
npx playwright install chromium
npm test
```

[GitHub Actions](.github/workflows/check.yml) runs the same checks on pushes and pull requests. A push to `main` triggers the Vercel production build for [dheerm.vercel.app](https://dheerm.vercel.app/). Check the Vercel status on the commit to confirm the deploy finished.
