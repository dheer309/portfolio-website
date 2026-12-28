# Dheer Maheshwari’s portfolio

A static Astro site with TypeScript, CSS and Markdown. The London skyline switches between day and night. Open the clock to check the weather, preview either scene or pause motion.

## Local development

Use Node 24 and npm. Run `npm ci` then `npm run dev`. Astro prints the local address.

| Command | Purpose |
| --- | --- |
| `npm run check` | Check Astro components and TypeScript |
| `npm run build` | Generate static pages and optimise the artwork in `dist/` |
| `npm run preview` | Serve the latest build |
| `npx playwright install chromium` | Install the test browser once |
| `npm test` | Run Playwright against the existing build on port 4719 |

GitHub Actions runs the checks on pushes and pull requests. The site is deployed to Vercel; this deployment is not connected to Git.

## Content

- Edit `src/site.ts` to replace the introduction, email and CV link. The GitHub link is real. The email uses a reserved example domain and the CV opens a holding page.
- Add a Markdown file under `src/content/projects/`. Its filename sets the URL. Each entry appears in the project index. Set `featured` to a positive number to include it on the homepage, in ascending order.
- Replace all sample projects before changing `placeholders` to false in `src/site.ts`. This removes the sample labels and allows search indexing.
- A blog can use a second collection in `src/content.config.ts` with a publication date and its own page template.

```md
---
title: Sidecar
description: A reading list that lives on your device.
icon: folder
featured: 1
---

Write the project description here.
```

Icon choices are `folder`, `note` and `plant`. The default is `folder`.

## London scene

The approved mockups live in `design-reference/`. The site uses separately generated artwork and a transparent train from `assets/plates/`. The adjacent text files record the built-in Imagegen prompts. Astro converts the images to WebP at build time. The CSS in `src/components/London.astro` aligns the train with each scene.

The browser requests central London conditions from [Open-Meteo](https://open-meteo.com/en/docs) every 15 minutes. No API key or visitor location is needed. Daylight controls the automatic scene. Precipitation can trigger rain or snow. When weather is unavailable the clock uses Europe/London time and daylight defaults to 07:00–19:00. The portfolio and all project pages work without JavaScript.

The package overrides keep the CSS selector dependencies of Astro’s SVG optimiser on patched versions. Review them when updating Astro or SVGO.
