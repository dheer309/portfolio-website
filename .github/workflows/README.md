# Workflows

The [check workflow](check.yml) uses the Node version in [.nvmrc](../../.nvmrc), installs dependencies, checks Astro and TypeScript, builds, then runs Playwright in Chromium. It runs on pushes and pull requests. See [Development](../../DEVELOPMENT.md#verify-and-deploy) for local checks and the separate Vercel release path.
