# James Muriuki — Rust portfolio

A static portfolio and publishing system for James Muriuki's Rust work, design reasoning, projects, and verified open-source contributions.

Live site: [rust-for-life.vercel.app](https://rust-for-life.vercel.app)

## Stack

- Astro with static output
- Tailwind CSS 4 and focused authored CSS
- Markdown and MDX content collections
- Vitest, Playwright, and Axe accessibility checks
- pnpm 10 on Node.js 22

## Local development

```powershell
corepack enable
pnpm install --frozen-lockfile
pnpm run dev
```

Astro runs the development server in background mode. Manage it with:

```powershell
pnpm exec astro dev status
pnpm exec astro dev logs
pnpm exec astro dev stop
```

## Verification

```powershell
pnpm run check
pnpm run test:unit
pnpm run build
pnpm run test:integration
pnpm run test:e2e
pnpm run check:links
```

The production build is written to `dist/`. Draft writing is excluded unless `CONTENT_PREVIEW_DRAFTS=true` is set explicitly for a local test build.

GitHub Actions runs the same checks for pushes and pull requests. The browser suite covers keyboard use, reduced-motion preferences, no-JavaScript behavior, responsive layouts, and serious or critical Axe accessibility violations. Entrance motion is transform-only so text retains full contrast throughout every animation frame.

Playwright owns a fresh draft-enabled production preview on port `4322`; keep that port free while `pnpm run test:e2e` is running. This prevents a stale local preview from hiding or excluding draft fixtures.

## Content and contribution data

- Authored pages and writing live under `src/content/`.
- Project and contribution context is validated at build time.
- GitHub pull-request metadata is checked into `src/data/github/pull-requests.json` so deployments remain deterministic and work without credentials.

Refresh the contribution cache intentionally, review the diff, and commit it:

```powershell
pnpm run sync:github
```

## Environment

Copy `.env.example` to `.env` for local overrides. `SITE_URL` controls canonical URLs, RSS, sitemaps, robots metadata, and generated social assets. Analytics stays disabled unless every provider variable is configured.

## Deployment

The production site is deployed on Vercel, with the GitHub repository connected for automatic deployments. The application remains host-independent and does not require the Vercel adapter. See [docs/deployment.md](docs/deployment.md) for the deployment contract and launch checklist.
