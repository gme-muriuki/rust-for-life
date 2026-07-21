# Rust Developer Portfolio Implementation Plan

**Design source:** `docs/superpowers/specs/2026-07-19-rust-developer-portfolio-design.md`  
**Status:** Ready for implementation  
**Owner:** James Muriuki (`gme-muriuki`)  
**Target:** Astro 7 static site, Tailwind CSS 4, Markdown/MDX content

## Goal

Build the approved portfolio as a host-independent static site that makes James's Rust writing, personal investigations, and upstream contributions easy to read, verify, and share. The implementation proceeds in deployable vertical slices and keeps core content usable without client JavaScript.

## Working agreements

- Implement one task at a time and keep the site buildable at every commit boundary.
- Use Node.js 24 already installed in the workspace; Astro 7 requires Node.js 22.12 or newer and an even-numbered release.
- On this Windows host, use `pnpm.cmd` because PowerShell script execution blocks `pnpm.ps1`.
- Install Astro locally. Do not depend on a global Astro installation.
- Use the latest compatible patch versions recorded in `pnpm-lock.yaml`; do not use floating CDN dependencies.
- Write unit tests before implementation for data transformations and failure behavior. Add browser tests alongside each user-visible slice.
- Do not invent biographical claims, project guarantees, contribution outcomes, or publication history. Keep unapproved copy as drafts excluded from production.
- Do not create analytics or hosting accounts, incur charges, or publish the site without James's explicit approval.
- Commit only the files named by the current task plus directly generated lockfile changes.

## Precondition: repair repository metadata

The workspace currently contains an empty, protected `.git` directory. `git init` fails because Git cannot write `.git/description`. Before Task 1:

1. Make the workspace `.git` path writable or replace it with a valid repository outside the restricted session.
2. Run `git init` if no repository exists.
3. Verify `git status --short --branch` succeeds.
4. Commit the approved design and this plan:

```powershell
git add -- .gitignore docs/superpowers/specs/2026-07-19-rust-developer-portfolio-design.md docs/superpowers/plans/2026-07-19-rust-developer-portfolio-implementation.md
git commit -m "docs: define Rust portfolio design and implementation plan"
```

This precondition affects version history only. It does not authorize deleting or replacing a real repository.

## Task 1: Scaffold the static Astro foundation

**Files**

- Create: `package.json`
- Create: `pnpm-lock.yaml`
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `src/env.d.ts`
- Create: `src/pages/index.astro`
- Create: `src/styles/global.css`
- Create: `public/robots.txt`
- Modify: `.gitignore`

**Steps**

1. Bootstrap a minimal Astro project in the existing directory without creating a nested project or a second Git repository:

   ```powershell
   pnpm.cmd init --init-type module
   pnpm.cmd add astro
   pnpm.cmd exec astro add tailwind --yes
   pnpm.cmd exec astro add mdx --yes
   pnpm.cmd exec astro add sitemap --yes
   ```

2. Confirm Tailwind 4 uses the official `@tailwindcss/vite` plugin produced by `astro add tailwind`, not the legacy `@astrojs/tailwind` integration.
3. Configure static output, trailing slashes, strict TypeScript, and a validated `SITE_URL` with `https://portfolio.local` as the test/development default.
4. Add scripts: `dev`, `build`, `preview`, `check`, `test`, `test:unit`, `test:e2e`, and `verify`.
5. Import `@import "tailwindcss";` in `src/styles/global.css` and load that stylesheet from the root page.
6. Add a minimal semantic page with a skip link, `<header>`, `<main>`, and `<footer>`.

**Verify**

```powershell
pnpm.cmd install
pnpm.cmd run check
pnpm.cmd run build
```

Expected: type checking succeeds and `dist/index.html`, robots, and sitemap output are generated without runtime JavaScript.

**Commit**

```powershell
git add -- package.json pnpm-lock.yaml astro.config.mjs tsconfig.json src public .gitignore
git commit -m "build: scaffold Astro portfolio"
```

## Task 2: Establish the automated test harness

**Files**

- Create: `vitest.config.ts`
- Create: `playwright.config.ts`
- Create: `tests/unit/smoke.test.ts`
- Create: `tests/e2e/home.spec.ts`
- Create: `tests/e2e/accessibility.ts`
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`

**Steps**

1. Install Vitest and configure it with Astro's `getViteConfig()` helper.
2. Install Playwright and `@axe-core/playwright`; configure Playwright to build and preview the production site on a fixed local port.
3. Write a unit smoke test that verifies the test environment.
4. Write a browser test that initially expects the home page to have James Muriuki's title, one `<main>`, a skip link, and no serious Axe violations.
5. Run the browser test and confirm it fails for the missing final metadata before adding that metadata in Task 3.

**Verify**

```powershell
pnpm.cmd run test:unit
pnpm.cmd run build
pnpm.cmd run test:e2e
```

Expected: the unit test passes; the deliberately forward-looking home assertion fails for the documented reason only.

**Commit**

Commit the harness after Task 3 turns the browser test green, so the branch is never left with an intentionally failing commit.

## Task 3: Build the design tokens, global shell, and home-page skeleton

**Files**

- Create: `src/layouts/BaseLayout.astro`
- Create: `src/components/global/SiteHeader.astro`
- Create: `src/components/global/SiteFooter.astro`
- Create: `src/components/brand/BorrowMark.astro`
- Create: `src/components/global/SkipLink.astro`
- Create: `src/styles/tokens.css`
- Create: `src/styles/prose.css`
- Create: `src/styles/motion.css`
- Create: `src/lib/site.ts`
- Modify: `src/styles/global.css`
- Modify: `src/pages/index.astro`
- Modify: `tests/e2e/home.spec.ts`

**Steps**

1. Define CSS-first Tailwind theme variables for parchment, charcoal, oxide, forest, cobalt, clay, spacing, type scale, content widths, borders, and shadows.
2. Add a temporary system-font stack matching the approved sans/mono direction. Do not add production font assets until the focused type proof is signed off.
3. Implement `BaseLayout` with canonical metadata, theme color, default Open Graph metadata, skip link, landmarks, header, and footer.
4. Implement the custom Borrow mark as inline SVG. Give the linked logo an accessible name and hide purely decorative SVG paths from assistive technology.
5. Implement responsive navigation with semantic links and visible keyboard focus. Avoid a client-side menu until narrow-screen testing proves one is necessary.
6. Build the home-page skeleton in the approved order: identity, current focus, featured writing, recent notes, selected project, contribution entry, and closing links. Use honest empty states rather than fabricated statistics.
7. Add restrained entrance and hover styles inside `prefers-reduced-motion: no-preference`; remove transforms and transitions in reduced-motion mode.
8. Turn the Task 2 home test green and add mobile and desktop assertions for landmarks and primary navigation.

**Verify**

```powershell
pnpm.cmd run check
pnpm.cmd run test:unit
pnpm.cmd run build
pnpm.cmd run test:e2e -- home.spec.ts
```

Expected: all tests pass, the page has no horizontal overflow at 360 px, and disabling JavaScript leaves navigation and all content usable.

**Commit**

```powershell
git add -- src tests package.json pnpm-lock.yaml vitest.config.ts playwright.config.ts
git commit -m "feat: establish portfolio shell and visual system"
```

## Task 4: Define and test the content model

**Files**

- Create: `src/content.config.ts`
- Create: `src/content/writing/.gitkeep`
- Create: `src/content/projects/projects.json`
- Create: `src/content/contributions/repositories.json`
- Create: `src/content/pages/about.md`
- Create: `src/content/pages/now.md`
- Create: `src/lib/content/types.ts`
- Create: `src/lib/content/queries.ts`
- Create: `src/lib/content/relationships.ts`
- Create: `tests/unit/content-schema.test.ts`
- Create: `tests/unit/content-queries.test.ts`
- Create: `tests/fixtures/content/**`

**Steps**

1. Write failing fixture tests for the design rules: a published item needs a description and date; a series item needs `seriesOrder`; production drafts are excluded; duplicate slugs and broken project references fail.
2. Configure `writing` and `pages` with `glob()` loaders and `projects` and `contributions` with `file()` loaders from `astro/loaders`; define all four collections in `src/content.config.ts`.
3. Model `writing.kind` as `field-note`, `project-journal`, or `design-essay`; model project maturity and status as the exact approved enums.
4. Keep editorial contribution summaries separate from synchronized PR metadata.
5. Implement pure query functions for published filtering, reverse-chronological sorting, featured selection, topic aggregation, series ordering, and project relationship resolution.
6. Add a build-time validation entry point that emits actionable file-and-field errors.

**Verify**

```powershell
pnpm.cmd run test:unit -- content
pnpm.cmd run check
pnpm.cmd run build
```

Expected: valid fixtures pass; each invalid fixture fails with the expected reason; no draft route appears in `dist`.

**Commit**

```powershell
git add -- src/content.config.ts src/content src/lib/content tests/unit tests/fixtures
git commit -m "feat: add validated portfolio content model"
```

## Task 5: Deliver one design essay end to end

**Files**

- Create: `src/layouts/ProseLayout.astro`
- Create: `src/components/writing/EssayHeader.astro`
- Create: `src/components/writing/TableOfContents.astro`
- Create: `src/components/writing/RevisionNote.astro`
- Create: `src/components/writing/SeriesNavigation.astro`
- Create: `src/components/writing/CodeBlockEnhancer.astro`
- Create: `src/pages/writing/[...slug].astro`
- Create: `src/content/writing/quwait-design-notes.mdx`
- Create: `tests/e2e/essay.spec.ts`
- Modify: `src/styles/prose.css`

**Steps**

1. Use the flagship `quwait` investigation for the first end-to-end essay and keep it as `draft` until James approves every technical and biographical claim.
2. Write browser tests for title/deck/date/type metadata, heading hierarchy, table-of-contents links, code overflow, series links when present, and page usability without JavaScript.
3. Generate static paths from published writing only.
4. Implement the shared reading layout with a comfortable measure, Rust syntax highlighting, optional TOC, revision note, unresolved questions, and related links.
5. Add code-copy enhancement as a small isolated script. A missing script must leave selectable code and accurate labels.
6. Validate narrow layouts, long identifiers, footnotes, blockquotes, tables, and multi-line Rust code.

**Verify**

```powershell
pnpm.cmd run test:unit
pnpm.cmd run build
pnpm.cmd run test:e2e -- essay.spec.ts
```

Expected: the fixture essay renders correctly, drafts do not generate routes, and all reading content remains available with JavaScript disabled.

**Commit**

```powershell
git add -- src/layouts src/components/writing src/pages/writing src/content/writing src/styles/prose.css tests/e2e/essay.spec.ts
git commit -m "feat: add long-form Rust reading experience"
```

## Task 6: Build the writing library, tags, and series

**Files**

- Create: `src/components/writing/WritingCard.astro`
- Create: `src/components/writing/WritingList.astro`
- Create: `src/components/writing/WritingFilters.astro`
- Create: `src/pages/writing/index.astro`
- Create: `src/pages/tags/[tag].astro`
- Create: `src/pages/series/[series].astro`
- Create: `src/content/writing/quwait-field-note-01.md`
- Create: `src/content/writing/quwait-journal-01.mdx`
- Create: `tests/e2e/writing-index.spec.ts`
- Modify: `src/pages/index.astro`

**Steps**

1. Write tests for type, topic, project, and series navigation, including a no-JavaScript path to every item.
2. Render design essays with the strongest visual weight, journals as connected sequences, and field notes as compact entries.
3. Implement filters as real links or form parameters first. Add client-side enhancement only if it preserves URLs, back-button behavior, focus, and the unenhanced results.
4. Generate deterministic tag and series routes from published content.
5. Populate the home-page writing sections from query functions rather than duplicate arrays.

**Verify**

```powershell
pnpm.cmd run test:unit -- content-queries
pnpm.cmd run build
pnpm.cmd run test:e2e -- writing-index.spec.ts
```

Expected: filtering and archives work with JavaScript disabled, unknown tags return the branded 404, and ordering is stable.

**Commit**

```powershell
git add -- src/components/writing src/pages/writing src/pages/tags src/pages/series src/content/writing src/pages/index.astro tests/e2e/writing-index.spec.ts
git commit -m "feat: add layered writing library"
```

## Task 7: Add the About and Now editorial pages

**Files**

- Create: `src/components/media/PortraitFrame.astro`
- Create: `src/pages/about.astro`
- Create: `src/pages/now.astro`
- Modify: `src/content/pages/about.md`
- Modify: `src/content/pages/now.md`
- Create: `tests/e2e/editorial-pages.spec.ts`

**Steps**

1. Write tests for the About page's editorial landmarks, portrait alternative text behavior, and the Now page's required `asOf` date.
2. Implement the approved magazine-style About composition with a large responsive image slot and no resume-style skill grid.
3. Implement the Now snapshot with current focus, active question, reading, change since last update, and related links.
4. Use an intentional illustrated/monogram fallback until James supplies approved portrait assets; do not publish a generic stock person.
5. Keep unapproved biography claims in draft content or clearly marked author-review notes excluded from the rendered page.

**Verify**

```powershell
pnpm.cmd run check
pnpm.cmd run build
pnpm.cmd run test:e2e -- editorial-pages.spec.ts
```

Expected: both routes render from collections, portrait layout does not shift after load, and the Now date is visible and machine-readable.

**Commit**

```powershell
git add -- src/components/media src/pages/about.astro src/pages/now.astro src/content/pages tests/e2e/editorial-pages.spec.ts
git commit -m "feat: add About and Now narratives"
```

## Task 8: Build personal projects as investigations

**Files**

- Create: `src/components/projects/ProjectInvestigation.astro`
- Create: `src/components/projects/MaturityLabel.astro`
- Create: `src/components/projects/ProjectSwitcher.astro`
- Create: `src/pages/projects/index.astro`
- Modify: `src/content/projects/projects.json`
- Create: `tests/unit/project-language.test.ts`
- Create: `tests/e2e/projects.spec.ts`
- Modify: `src/pages/index.astro`

**Steps**

1. Write tests mapping each maturity enum to truthful visible language; verify that no enum generates unsupported production guarantees.
2. Add reviewed entries for `quwait`, `syncfoundry`, `crusty`, `arcnet`, and `Blackspire` with question, built artifact, evidence, open questions, repository, and status.
3. Implement the investigation layout and Personal/Open source local switcher.
4. Link projects to related writing and source repositories. Do not create `/projects/[slug]/` routes in this release.
5. Populate the home-page selected-project section from the featured project query.

**Verify**

```powershell
pnpm.cmd run test:unit -- project-language
pnpm.cmd run build
pnpm.cmd run test:e2e -- projects.spec.ts
```

Expected: every visible claim comes from reviewed content, maturity has text in addition to color, and all repository links are direct.

**Commit**

```powershell
git add -- src/components/projects src/pages/projects src/content/projects src/pages/index.astro tests
git commit -m "feat: present projects as technical investigations"
```

## Task 9: Implement deterministic GitHub contribution synchronization

**Files**

- Create: `scripts/sync-github.ts`
- Create: `src/lib/github/client.ts`
- Create: `src/lib/github/normalize.ts`
- Create: `src/lib/github/cache.ts`
- Create: `src/data/github/pull-requests.json`
- Create: `tests/unit/github-normalize.test.ts`
- Create: `tests/unit/github-fallback.test.ts`
- Create: `tests/fixtures/github/*.json`
- Modify: `package.json`
- Modify: `.gitignore`

**Steps**

1. Write fixture tests for Merged, Open, and Closed mapping, including a closed-unmerged PR and incomplete API timestamps.
2. Write failure tests for: successful refresh; API failure with valid cache; API failure with no cache; malformed API response; and editorial fields remaining untouched.
3. Implement a native-fetch GitHub client with optional `GITHUB_TOKEN`, explicit user agent, timeout, bounded concurrency, and actionable rate-limit errors.
4. Normalize only factual PR fields and write stable, sorted JSON. Do not rewrite the file when normalized content is unchanged except for a genuinely newer verification timestamp.
5. Continue with a warning when a valid cache exists; fail when a configured PR has neither API data nor valid cache.
6. Keep tokens server-side and ensure the cache contains no credentials or response headers.
7. Add `sync:github` and `sync:github:check` scripts. CI uses check/fallback behavior; an explicit refresh command updates the checked-in cache.

**Verify**

```powershell
pnpm.cmd run test:unit -- github
pnpm.cmd run sync:github:check
pnpm.cmd run build
```

Expected: all failure branches are deterministic, the build works offline with valid cache, and no runtime browser request reaches GitHub.

**Commit**

```powershell
git add -- scripts/sync-github.ts src/lib/github src/data/github tests package.json pnpm-lock.yaml .gitignore
git commit -m "feat: add resilient GitHub contribution sync"
```

## Task 10: Build the open-source contribution screen

**Files**

- Create: `src/components/contributions/ContributionRepository.astro`
- Create: `src/components/contributions/PullRequestRow.astro`
- Create: `src/components/contributions/StatusBadge.astro`
- Create: `src/pages/projects/open-source.astro`
- Create: `tests/unit/status-badge.test.ts`
- Create: `tests/e2e/open-source.spec.ts`
- Modify: `src/pages/index.astro`

**Steps**

1. Write tests asserting exact label/icon/color-token mappings for Merged, Open, and Closed.
2. Write browser tests for repository order, direct PR links, verification date, native disclosure behavior, keyboard focus, reduced motion, and no-JavaScript expansion.
3. Implement the approved repository-led timeline for symposium, a-mir-formality, skill-tree, battery-pack, and recommendations.
4. Use native `<details>` for longer contribution histories. The summary must announce what expands and remain keyboard-operable.
5. Add tactile but restrained hover/focus states; keep merged green, open cobalt, and closed clay, always with text and icon.
6. Populate the home contribution preview from the same normalized data.

**Verify**

```powershell
pnpm.cmd run test:unit -- status-badge
pnpm.cmd run build
pnpm.cmd run test:e2e -- open-source.spec.ts
```

Expected: status is truthful and accessible, cached verification is visible, and the page matches the accepted interaction baseline at mobile and desktop widths.

**Commit**

```powershell
git add -- src/components/contributions src/pages/projects/open-source.astro src/pages/index.astro tests
git commit -m "feat: add verifiable open-source contribution record"
```

## Task 11: Add feeds, canonical metadata, and search discovery

**Files**

- Create: `src/components/global/SeoHead.astro`
- Create: `src/pages/rss.xml.ts`
- Create: `src/pages/404.astro`
- Create: `src/lib/seo.ts`
- Create: `tests/unit/seo.test.ts`
- Create: `tests/integration/rss.test.ts`
- Create: `tests/integration/dist-links.test.ts`
- Modify: `src/layouts/BaseLayout.astro`
- Modify: `astro.config.mjs`
- Modify: `public/robots.txt`

**Steps**

1. Write tests for canonical URL resolution, title templates, default social metadata, RSS ordering, XML validity, sitemap presence, and internal links.
2. Centralize SEO metadata in `SeoHead`; individual pages pass validated overrides.
3. Generate the full public writing RSS feed with stable GUIDs and absolute URLs.
4. Configure the official sitemap integration and robots link using the real deployment site URL supplied through validated configuration.
5. Build a useful branded 404 with links to Writing, Projects, Now, and Home.
6. Add a post-build link validator that fails on broken internal links and reports external failures separately to avoid flaky builds.

**Verify**

```powershell
pnpm.cmd run test:unit -- seo
pnpm.cmd run build
pnpm.cmd run test:integration
```

Expected: every public route has one canonical URL, valid description metadata, RSS discovery, and no broken internal links.

**Commit**

```powershell
git add -- src/components/global/SeoHead.astro src/pages/rss.xml.ts src/pages/404.astro src/lib/seo.ts src/layouts/BaseLayout.astro astro.config.mjs public tests package.json pnpm-lock.yaml
git commit -m "feat: add portfolio discovery metadata and feeds"
```

## Task 12: Generate social cards and an editorial share kit

**Files**

- Create: `src/pages/og/[...slug].png.ts`
- Create: `src/lib/social/card.ts`
- Create: `src/lib/social/share-kit.ts`
- Create: `scripts/generate-share-kit.ts`
- Create: `public/social/default.png`
- Create: `tests/unit/share-kit.test.ts`
- Create: `tests/integration/social-card.test.ts`
- Modify: `src/components/global/SeoHead.astro`
- Modify: `package.json`

**Steps**

1. Write tests for deterministic filenames, escaped titles, sensible line wrapping, fallback metadata, and required share-kit fields.
2. Generate per-page social images at build time using a static SVG/text layout rendered to PNG. Reuse the Borrow mark, approved palette, and type direction.
3. Provide a branded default card when a page-specific card fails, while making CI report the affected page.
4. Generate ignored editorial artifacts under `dist/share-kit/` containing canonical URL, one-sentence thesis, short social copy, longer discussion introduction, campaign-tagged links, and channel checklist.
5. Keep all publishing manual; the generator writes files only and has no social credentials.

**Verify**

```powershell
pnpm.cmd run test:unit -- share-kit
pnpm.cmd run build
pnpm.cmd run test:integration -- social-card
```

Expected: every published writing item has an image and share-kit entry; no external post or account action occurs.

**Commit**

```powershell
git add -- src/pages/og src/lib/social scripts/generate-share-kit.ts public/social tests package.json pnpm-lock.yaml
git commit -m "feat: generate social cards and editorial share kits"
```

## Task 13: Add replaceable privacy-friendly analytics

**Files**

- Create: `src/components/analytics/Analytics.astro`
- Create: `src/lib/analytics/events.ts`
- Create: `src/scripts/analytics.ts`
- Create: `tests/unit/analytics-events.test.ts`
- Create: `tests/e2e/analytics.spec.ts`
- Create: `.env.example`
- Modify: `src/layouts/BaseLayout.astro`

**Steps**

1. Write tests that allow only approved event names and strip arbitrary payload fields, prompt/code text, precise location, and persistent identifiers.
2. Implement an adapter configured by environment variables; components call a small local event API rather than a vendor global.
3. Track only anonymous page views, referrer/campaign source, outbound repository/PR clicks, copy-link, and share actions.
4. Disable analytics when configuration is absent, during local development, and for Do Not Track when the chosen provider supports that policy.
5. Before connecting a vendor, present James with current price/privacy options. Obtain approval before account creation or paid service use.
6. Confirm the chosen deployment and jurisdiction configuration before claiming that a consent banner is unnecessary.

**Verify**

```powershell
pnpm.cmd run test:unit -- analytics
pnpm.cmd run build
pnpm.cmd run test:e2e -- analytics.spec.ts
```

Expected: no analytics request occurs without configuration; configured events contain only the allowlisted fields; site behavior is unchanged when analytics is blocked.

**Commit**

```powershell
git add -- src/components/analytics src/lib/analytics src/scripts/analytics.ts src/layouts/BaseLayout.astro tests .env.example
git commit -m "feat: add privacy-preserving analytics adapter"
```

## Task 14: Complete typography and portrait asset sign-off

**Files**

- Create: `src/pages/dev/[proof].astro` (development-only static path)
- Create: `src/styles/fonts.css`
- Create: `public/fonts/**`
- Create: `src/assets/portraits/**`
- Modify: `src/styles/global.css`
- Modify: `src/pages/about.astro`
- Modify: `src/pages/index.astro`
- Create: `tests/e2e/style-proof.spec.ts`

**Steps**

1. Build a focused type proof showing home display copy, long-form prose, Rust code, metadata, PR states, numerals, italics, and narrow-screen behavior.
2. Compare a maximum of three open-licensed, self-hostable combinations matching the approved Bahnschrift/Aptos/Cascadia-style direction.
3. Have James choose one combination. Record font names, licenses, sources, and subset ranges in `public/fonts/README.md`.
4. Self-host WOFF2 subsets, use `font-display: swap`, preload only the critical face, and test fallback metrics for layout shift.
5. Add James's approved home and About portraits with responsive Astro image handling, correct dimensions, focal position, and reviewed alternative text.
6. Implement `getStaticPaths()` so `/dev/style-proof/` exists only when `import.meta.env.DEV` is true and returns no static paths during production builds. Assert that `dist/dev/style-proof/index.html` does not exist.

**Verify**

```powershell
pnpm.cmd run build
pnpm.cmd run test:e2e -- style-proof.spec.ts
```

Expected: no font license ambiguity, no significant text reflow, responsive images are dimensioned, and James signs off the actual assets.

**Commit**

```powershell
git add -- src/pages/dev src/styles src/assets/portraits public/fonts src/pages/about.astro src/pages/index.astro tests/e2e/style-proof.spec.ts
git commit -m "feat: finalize portfolio typography and portraits"
```

## Task 15: Enforce accessibility, interaction, visual, and performance gates

**Files**

- Create: `tests/e2e/accessibility.spec.ts`
- Create: `tests/e2e/keyboard.spec.ts`
- Create: `tests/e2e/reduced-motion.spec.ts`
- Create: `tests/visual/core-routes.spec.ts`
- Create: `lighthouserc.json`
- Create: `scripts/check-dist.ts`
- Modify: `package.json`
- Modify: `playwright.config.ts`

**Steps**

1. Cover Home, About, Writing, one essay, Now, Projects, Open source, and 404 with Axe scans.
2. Add keyboard-only tests for skip link, navigation, filters, TOC, code copy, PR links, and `<details>` controls.
3. Verify reduced motion removes nonessential entrance, scroll, and hover movement.
4. Add stable visual snapshots at 360×800, 768×1024, 1280×900, and 1600×1000. Mask dates or other intentionally changing data.
5. Add Lighthouse CI budgets matching LCP ≤2.5 s, INP ≤200 ms, and CLS ≤0.1 where lab equivalents are available; separately record field targets in launch documentation.
6. Add a distribution check for duplicate IDs, missing image dimensions/alt decisions, invalid landmarks, unexpected client bundles, and missing fallback social cards.
7. Run manual screen-reader and real-device checks; record results in `docs/launch/accessibility-review.md`.

**Verify**

```powershell
pnpm.cmd run verify
```

Expected: type, unit, integration, browser, accessibility, visual, link, feed, and performance gates all pass against the production build.

**Commit**

```powershell
git add -- tests lighthouserc.json scripts/check-dist.ts package.json pnpm-lock.yaml playwright.config.ts docs/launch/accessibility-review.md
git commit -m "test: enforce portfolio quality contract"
```

## Task 16: Add continuous integration and prepare deployment

**Files**

- Create: `.github/workflows/verify.yml`
- Create: `docs/launch/deployment.md`
- Create: `docs/launch/content-checklist.md`
- Create: `docs/launch/distribution-checklist.md`
- Create: `public/favicon.svg`
- Create: `public/site.webmanifest`
- Modify: `astro.config.mjs`
- Modify: `src/lib/site.ts`
- Modify: `public/robots.txt`

**Steps**

1. Add CI with pinned major actions, pnpm cache, `pnpm install --frozen-lockfile`, production build, unit/integration/browser tests, and artifact upload.
2. Exercise GitHub sync's cached fallback in CI without exposing a token to pull-request builds.
3. Compare static hosts on preview deployments, custom domain, redirects, privacy analytics compatibility, and cost. Ask James to approve the provider before adding provider-specific files or creating an account.
4. Configure the approved production origin, canonical URLs, robots sitemap link, favicon, and web manifest.
5. Complete an editorial audit: names, biography, project claims, PR states, links, dates, portrait rights, font licenses, social previews, and draft exclusion.
6. Run a deployment preview and repeat keyboard, screen-reader smoke, narrow-phone, and wide-desktop checks.
7. Publish only after James signs off the preview. After launch, submit appropriate strong Rust work manually according to the approved channel policy.

**Verify**

```powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd run verify
git status --short
```

Expected: a clean install passes every gate, the static artifact contains no secrets or draft content, and the preview is portable between static hosts.

**Commit**

```powershell
git add -- .github docs/launch public/favicon.svg public/site.webmanifest astro.config.mjs src/lib/site.ts public/robots.txt
git commit -m "ci: prepare verified static portfolio deployment"
```

## Final release gate

Do not call the first release complete until all of the following are true:

- The approved core routes exist and match the accepted visual direction.
- At least one reviewed item demonstrates each writing type, or unavailable types are hidden rather than populated with filler.
- Project and contribution claims have been checked against their repositories.
- GitHub refresh and offline-cache builds both pass.
- RSS, sitemap, canonical metadata, social cards, and share kits are generated.
- The no-JavaScript, keyboard, reduced-motion, accessibility, responsive, visual, and performance checks pass.
- James has signed off the final home statement, About copy, typefaces, portrait assets, analytics provider, deployment preview, and public launch.

## Official implementation references

- [Astro installation](https://docs.astro.build/en/install-and-setup/)
- [Astro Tailwind 4 setup](https://docs.astro.build/en/guides/styling/#tailwind)
- [Astro testing guidance](https://docs.astro.build/en/guides/testing/)
- [Astro sitemap integration](https://docs.astro.build/en/guides/integrations-guide/sitemap/)
