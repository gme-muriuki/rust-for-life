# Deployment

Vercel is the approved first host for this portfolio. The application remains a standard static Astro build and does not use the Vercel adapter, serverless functions, Vercel Analytics, or provider-specific image processing.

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

### Required before public launch

- `SITE_URL`: the final HTTPS production origin with a trailing slash. This controls canonical links, RSS, sitemaps, robots metadata, Open Graph images, and share-kit URLs.

### Optional analytics

Analytics remains disabled unless all three values are configured:

- `PUBLIC_ANALYTICS_PROVIDER`
- `PUBLIC_ANALYTICS_SCRIPT_URL`
- `PUBLIC_ANALYTICS_SITE_ID`

Do not add these values until the provider and consent position are approved.

## Contribution data

Deployments use the reviewed, checked-in GitHub cache. No GitHub credential is required by Vercel. Refresh PR metadata locally with `pnpm run sync:github`, review the factual changes, and commit the cache before deployment.

## Launch sequence

1. Push `main` and connect the GitHub repository to Vercel.
2. Create a protected preview deployment with analytics disabled.
3. Set `SITE_URL` to the assigned production origin and redeploy.
4. Run the automated checks against the deployed URL.
5. Complete keyboard, screen-reader, responsive, portrait, typography, and editorial review.
6. Promote publicly only after James approves the preview.
