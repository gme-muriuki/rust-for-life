# Deployment

Vercel is the approved first host for this portfolio. The application remains a standard static Astro build and does not use the Vercel adapter, serverless functions, Vercel Analytics, or provider-specific image processing.

## Current deployment

- Production URL: `https://rust-for-life.vercel.app`
- Vercel project: `rust-for-life/rust-for-life`
- GitHub integration: connected to `gme-muriuki/rust-for-life`
- Canonical metadata, Open Graph URLs, robots, sitemap, and RSS: remotely verified
- Analytics: disabled

## Git contract

- Upstream repository: `https://github.com/gme-muriuki/rust-for-life.git`
- Production branch: `main`
- Working branches: `codex/*`
- Pull requests receive Vercel preview deployments after the repository is connected.

## Build contract

| Setting | Value |
| --- | --- |
| Framework preset | Astro |
| Node.js | `22.x` |
| Package manager | `pnpm@10.34.5` |
| Install command | `pnpm install --frozen-lockfile` |
| Build command | `pnpm run build` |
| Output directory | `dist` |

No `vercel.json` file is required. Vercel should use its Astro framework preset and the repository's package metadata. Enable `ENABLE_EXPERIMENTAL_COREPACK=1` in Vercel so the exact pnpm version in `package.json` is used.

## Environment variables

### Configured deployment variables

- `SITE_URL`: set to `https://rust-for-life.vercel.app` in Production, Preview, and Development. This controls canonical links, RSS, sitemaps, robots metadata, Open Graph images, and share-kit URLs.
- `ENABLE_EXPERIMENTAL_COREPACK`: set to `1` in Production, Preview, and Development so Vercel uses `pnpm@10.34.5`.

### Optional analytics

Analytics remains disabled unless all three values are configured:

- `PUBLIC_ANALYTICS_PROVIDER`
- `PUBLIC_ANALYTICS_SCRIPT_URL`
- `PUBLIC_ANALYTICS_SITE_ID`

Do not add these values until the provider and consent position are approved.

## Contribution data

Deployments use the reviewed, checked-in GitHub cache. No GitHub credential is required by Vercel. Refresh PR metadata locally with `pnpm run sync:github`, review the factual changes, and commit the cache before deployment.

## Launch sequence

1. Push the working branch and review its GitHub Actions and Vercel preview checks.
2. Keep analytics disabled until the provider and consent position are approved.
3. Run the automated checks against the deployed URL.
4. Complete keyboard, screen-reader, responsive, portrait, typography, and editorial review.
5. Promote publicly only after James approves the preview.
