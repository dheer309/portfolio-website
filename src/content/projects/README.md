# Project entries

Add a Markdown entry in this folder. Its path without `.md` becomes the ID under `/projects/`. The Markdown body renders on the project’s detail page and the frontmatter supplies the list row and page metadata.

```md
---
title: Project name
description: One sentence about the project.
icon: folder
featured: 1
---

Describe the project here.
```

- `title` and `description` are required. `icon` accepts `folder`, `note` or `plant` and defaults to `folder`.
- `featured` is an optional positive integer. Lower ranks appear first. The homepage lists all ranked entries. The full index lists ranked entries first, then unranked entries, with ties ordered by title.
- The current entries are samples. Follow the [publishing checklist](../../../DEVELOPMENT.md#publishing-the-portfolio-content) when replacing them. If the number of entries changes, update the project counts asserted in [portfolio.spec.ts](../../../tests/portfolio.spec.ts).

See the [collection schema](../../content.config.ts) and [shared project list](../../components/Projects.astro).
