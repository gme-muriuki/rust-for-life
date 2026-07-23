# Rust Developer Portfolio Design Specification

**Status:** Signed off for implementation planning  
**Date:** 2026-07-19  
**Owner:** James Muriuki (`gme-muriuki`)  
**Product:** A durable personal portfolio and publishing system for a growing Rust developer

## 1. Objective

Build a professional, long-lived portfolio that establishes James Muriuki as a thoughtful Rust developer and contributor. The site must make three kinds of work legible together:

1. Technical writing and design reasoning.
2. Personal projects and the questions they investigate.
3. Verifiable upstream open-source contributions.

The portfolio is not a conventional resume site or a gallery of technology logos. It is a curated workshop: a place where code, design discussions, experiments, and changes in understanding remain connected.

The primary audience is Rust contributors and maintainers. Secondary audiences are engineering peers, potential collaborators, conference organizers, and employers seeking evidence of systems thinking.

Success is defined primarily as deeper ecosystem participation: readers engaging with design ideas, maintainers recognizing useful upstream work, and opportunities to collaborate inside the Rust ecosystem. Raw traffic is supporting evidence, not the product goal.

## 2. Product principles

### 2.1 Thought process is a first-class artifact

The site should show why a design exists, alternatives considered, constraints discovered, and what remains unresolved. Finished code is evidence; reasoning is the durable contribution.

### 2.2 Honest maturity

The site distinguishes explorations, complete studies, maintained tools, and production-ready systems. It does not imply guarantees that a project has not earned.

### 2.3 Layered publishing

The writing system supports three depths:

- **Field notes:** short observations, debugging discoveries, implementation fragments, and questions.
- **Project journals:** linked sequences that preserve a project's changing design and evidence.
- **Design essays:** durable arguments with context, goals, constraints, alternatives, trade-offs, and open questions.

### 2.4 Sustainable cadence

The target cadence is two field notes per month and one substantial design essay every six to eight weeks. The information architecture must reward steady, modest publishing rather than demanding constant long-form output.

### 2.5 Static, portable, and progressively enhanced

The public site is static HTML, CSS, images, and small isolated scripts. Core reading, navigation, and contribution history remain usable without JavaScript. Content remains Markdown or MDX so it can be migrated independently of the generator.

### 2.6 Curated distribution

The site prepares material for distribution but never posts automatically. James chooses the channel and timing so promotion remains relevant and respectful.

## 3. Identity and visual direction

### 3.1 Identity

- Display name: **James Muriuki**
- GitHub identity: **gme-muriuki**
- Primary descriptor: Rust developer working across systems, developer tooling, concurrency, language tooling, and design reasoning.
- The home page retains a space for a round portrait; the About page supports a larger editorial portrait.

### 3.2 Borrow mark

The identity mark is a custom “Borrow mark”: an open circular orbit around a simple stem/loop form with a small oxide accent. It references Rust concepts subtly without copying the official Rust gear or presenting an unofficial ecosystem badge.

The mark must remain legible at favicon, navigation, social-card, and print sizes. The logo is accompanied by the full name in primary navigation; it is not expected to carry the identity alone.

### 3.3 Visual language

The approved direction combines:

- Warm parchment and off-white surfaces.
- Oxide/copper accents.
- Dark charcoal text.
- Forest green for merged pull requests.
- Cobalt blue for open pull requests.
- Muted clay for closed pull requests.
- Subtle paper grain and low-contrast orbital geometry.
- Modern, assertive sans-serif display typography and crisp monospace metadata.

Status is never communicated by color alone; every state has text and an icon.

The production typefaces must be open-licensed, self-hosted, and subset. The accepted typographic direction is a condensed technical sans for display, a highly readable modern sans for body text, and a mono face for metadata/code. Before finalizing font files, implementation will present a focused type proof matching the accepted Bahnschrift/Aptos/Cascadia-style direction. This proof is a font-asset validation, not a reopening of the layout.

### 3.4 Interaction personality

The approved interaction direction is **quiet confidence with small tactile touches**:

- A restrained staggered page entrance.
- Subtle repository reveals while scrolling.
- Precise PR-row hover and keyboard-focus feedback.
- Tactile tags and repository links.
- Native expandable contribution history.
- No cursor effects, dramatic parallax, or attention-seeking animation.
- Complete `prefers-reduced-motion` behavior.

## 4. Information architecture

### 4.1 Primary routes

| Route | Purpose |
| --- | --- |
| `/` | Home: identity, current direction, selected writing, project evidence, and contribution entry point |
| `/about/` | Magazine-style personal profile with a larger portrait and technical trajectory |
| `/writing/` | Filterable writing library across notes, journals, and essays |
| `/writing/[slug]/` | Long-form reading screen for all writing types |
| `/now/` | Current focus, active questions, reading, and near-term direction |
| `/projects/` | Personal projects organized as investigations |
| `/projects/open-source/` | Repository-led upstream contribution record |
| `/tags/[tag]/` | Topic archive generated from writing taxonomies |
| `/series/[series]/` | Ordered project journal or essay series |
| `/rss.xml` | Complete public writing feed |
| Sitemap output | Search-engine sitemap generated at build time; the exact filename follows the chosen Astro integration |
| `/404.html` | Branded, useful not-found page |

Personal project case-study routes are deliberately deferred from the first implementation slice. Until that screen is designed, project entries link to relevant writing and source repositories. The route shape `/projects/[slug]/` is reserved so it can be added without restructuring existing content.

### 4.2 Global navigation

Primary navigation contains:

- Writing
- Projects
- Now
- About

GitHub, RSS, and theme/utility links live in the footer or compact utility area rather than competing with the primary navigation.

The Projects section exposes two sibling lenses: **Personal projects** and **Open source**. They have distinct URLs and share a small local switcher.

## 5. Screen designs

### 5.1 Home

The home page opens with James's name, Borrow mark, portrait space, and a concise systems-oriented statement beginning from the approved “I build Rust systems…” direction. The final sentence will be refined during content editing, not hard-coded as a permanent slogan before James signs it off.

The rest of the page acts as a curated front door:

1. Current focus and open question.
2. One featured design essay.
3. Recent field notes and project-journal entries.
4. A selected personal project presented as an investigation.
5. A compact upstream contribution record.
6. Links to About, Now, complete writing, projects, GitHub, and RSS.

The page avoids dashboard statistics and generic skill grids.

### 5.2 About

The About page uses the approved magazine-profile composition: a large image, strong introductory statement, and editorial sections rather than a resume timeline.

Content covers:

- The path into Rust and systems work.
- What James is learning and building now.
- How he approaches technical questions and design discussions.
- The values behind his writing and open-source work.
- A concise set of current technical interests without pretending the specialization is final.

External links and resume/contact details remain secondary to the narrative.

### 5.3 Writing index

The writing library groups all work without hiding its depth:

- Design essays receive the most visual weight.
- Project journals are clearly connected to their project and series.
- Field notes remain compact and easy to scan.

Filters cover type, topic, project, and series. All content remains reachable without client-side filtering; JavaScript may enhance filtering but does not create the only navigable state.

Each card or row includes type, title, date, concise deck, topic labels, and optional project/series relation. Reading time is displayed only when it adds value and is generated rather than manually maintained.

### 5.4 Reading screen

The design essay screen optimizes for sustained technical reading:

- Comfortable measure and generous rhythm.
- A clear title/deck/date/type header.
- Optional table of contents for substantial essays.
- High-quality Rust syntax highlighting.
- Accessible code-copy controls.
- Side notes or callouts that collapse gracefully on narrow screens.
- Links to issues, PRs, commits, benchmarks, and source excerpts.
- A final section for unresolved questions and revision history.
- Previous/next links inside a series and related writing/project links.

The same base reading layout supports field notes and journals with less ceremony.

### 5.5 Now

The Now page is a dated snapshot, not a live status dashboard. It contains:

- Current technical focus.
- Active project and open question.
- What James is reading or studying.
- What changed since the previous update.
- Links into relevant writing and repositories.

Older snapshots may be retained as an archive later, but the first release exposes only the current page.

### 5.6 Personal projects

Projects are framed as investigations. Each entry foregrounds:

- The technical question.
- What was built.
- What evidence or experiments exist.
- What remains unresolved.
- An honest maturity label.
- Related writing and source.

`quwait` is the current flagship investigation. `syncfoundry`, `crusty`, `arcnet`, and `Blackspire` form the initial selected set. The project index does not claim production readiness; detailed guarantees will be designed with the later case-study screen.

### 5.7 Open-source contributions

The open-source page follows the restrained, repository-led pattern approved from Chengxi Luo's portfolio reference. It is not a card dashboard or vanity counter.

Each repository entry contains:

- Owner/repository name and link.
- Contribution date range.
- Concise role and impact summary.
- Technology/domain tags.
- Selected PR rows with number, title, date, direct link, and verified outcome.
- Native “see more contributions” expansion for longer histories.

The initial featured repositories are:

- `symposium-dev/symposium`
- `rust-lang/a-mir-formality`
- `nikomatsakis/skill-tree`
- Additional compact upstream work from `battery-pack-rs/battery-pack` and `symposium-dev/recommendations`

PR states are **Merged**, **Open**, and **Closed**. Merged is forest green, Open is cobalt, and Closed is muted clay. Every state includes text and iconography. The page shows a “last verified” date whenever cached GitHub data is used.

## 6. Content model

Astro content collections validate all authored data at build time.

### 6.1 `writing`

One discriminated collection supports the three publishing layers.

Shared fields:

- `title`
- `description`
- `publishedAt`
- `updatedAt` (optional)
- `status`: `draft` or `published`
- `kind`: `field-note`, `project-journal`, or `design-essay`
- `topics`
- `project` (optional reference)
- `series` (optional)
- `seriesOrder` (required when `series` exists)
- `canonicalUrl` (optional only for imported legacy content)
- `featured`
- `socialDescription` (optional override)
- `discussionLinks` (optional list)

Design essays additionally support:

- `toc`
- `revisionNote`
- `heroTreatment`

The schema rejects published content without a description or publication date. Draft content is excluded from production output.

### 6.2 `projects`

Fields include:

- `name`
- `slug`
- `summary`
- `question`
- `maturity`: `exploration`, `complete-study`, `maintained`, or `production-ready`
- `status`: `active`, `paused`, or `archived`
- `repository`
- `topics`
- `featured`
- `built`
- `evidence`
- `openQuestions`

The maturity field controls visible language but never generates guarantees automatically.

### 6.3 `contributions`

A data collection stores curated repository context and checked-in PR cache data.

Repository fields:

- `repository`
- `role`
- `summary`
- `topics`
- `startedAt`
- `endedAt` (optional)
- `featuredPullRequests`

PR cache fields:

- `number`
- `title`
- `url`
- `state`
- `merged`
- `createdAt`
- `updatedAt`
- `closedAt`
- `mergedAt`
- `verifiedAt`

Editorial summaries remain authored; GitHub metadata remains factual and synchronized.

### 6.4 `pages`

About and Now use a small page collection so their prose is editable without touching components. The Now page requires an `asOf` date.

## 7. Technical architecture

### 7.1 Foundation

- Astro in static-output mode.
- Tailwind CSS 4 through the preferred Vite plugin.
- CSS-first Tailwind theme tokens for the approved palette, typography, spacing, breakpoints, radii, and shadows.
- Focused authored CSS for prose, Borrow mark, paper texture, orbital geometry, PR interactions, and page transitions.
- No UI component library.
- No React/Vue/Svelte integration in the first release.
- Vanilla TypeScript only when semantic HTML and CSS are insufficient.

Tailwind utilities handle layout, responsive composition, sizing, spacing, and common interaction/accessibility states. Astro components must not accumulate unreadable utility strings; stable repeated patterns become components or focused authored styles. Arbitrary values are exceptional and must correspond to a documented visual requirement.

### 7.2 Component boundaries

Core units include:

- `BaseLayout`: document shell, metadata, fonts, navigation, footer, feeds, and analytics hook.
- `ProseLayout`: reading measure, table of contents, revisions, series navigation, and related content.
- `SiteHeader` and `SiteFooter`: global navigation only.
- `BorrowMark`: accessible identity SVG.
- `WritingCard` and `WritingList`: content presentation independent of query logic.
- `ProjectInvestigation`: personal-project summary.
- `ContributionRepository` and `PullRequestRow`: repository narrative and factual PR state.
- `StatusBadge`: state-to-label/icon/color mapping.
- `ContentQuery` utilities: sorting, filtering, featured selection, and relationship resolution.
- `GitHubSync`: build-time fetch, normalization, cache, and fallback behavior.
- `SocialCard`: build-time Open Graph image generation.
- `ShareKit`: build-time editorial distribution material.

Each unit has one responsibility and receives validated data. Components do not fetch GitHub data or read raw collection files directly unless that is their explicit boundary.

### 7.3 Build pipeline

1. Validate Astro collection schemas.
2. Refresh configured pull-request metadata from GitHub.
3. Normalize and write the contribution cache.
4. Resolve content references and fail on broken internal relationships.
5. Build static routes.
6. Generate social preview images and share-kit artifacts.
7. Generate RSS and sitemap output.
8. Run link, accessibility, interaction, visual, and performance checks.
9. Publish the static output to a host-independent deployment target.

Hosting remains provider-independent because the output is static. The implementation plan may select a deployment provider based on preview deployments, custom-domain support, and analytics integration without changing application architecture.

### 7.4 First-launch hosting decision

Vercel was approved as the first production host on 2026-07-23. It receives the standard static Astro `dist/` output through GitHub integration and does not require a Vercel adapter. Preview deployments are created from working branches, while `main` is the production branch. This choice does not enable Vercel Analytics or make the content, image, routing, or build architecture provider-specific.

## 8. Failure behavior

### 8.1 GitHub synchronization

- If GitHub succeeds, the cache is refreshed and `verifiedAt` is updated.
- If GitHub fails and a valid cache exists, the build continues with a visible warning in CI and preserves the cached verification date.
- If GitHub fails and no valid cache exists for a configured PR, the build fails rather than inventing or omitting status silently.
- Editorial repository summaries never get overwritten by synchronization.

### 8.2 Content failures

The production build fails for:

- Invalid frontmatter.
- Missing project or series references.
- Duplicate slugs.
- Missing required publication metadata.
- Broken internal links.
- Invalid RSS or sitemap output.

### 8.3 Enhancement failures

- Without JavaScript, navigation, prose, links, status, and expandable contribution history remain usable.
- If a per-page social card fails, metadata uses a branded default image and CI reports the page.
- If privacy analytics is unavailable, the site continues without retry loops or visible failure.

## 9. Visibility and distribution

### 9.1 Automatic preparation, manual publishing

Every published item produces:

- Canonical URL and metadata.
- RSS entry.
- Sitemap entry.
- Social preview card.
- One-sentence thesis.
- Short social copy.
- Longer discussion introduction.
- Suggested channel checklist.

Nothing is posted automatically.

### 9.2 Channel policy

- Field notes: RSS first, optionally Bluesky/Mastodon.
- Project journals: social channels and relevant repository discussions when the update adds value.
- Strong Rust-focused design essays: consideration for This Week in Rust.
- Rust Internals: only for material directly concerning Rust language/toolchain design or implementation and ready for critique.
- Rust Users Forum: only when opening a useful, appropriately categorized discussion; no duplicate cross-posting or link dumping.
- Newsletter: excluded from the first release and reconsidered after the publishing cadence is stable.

The personal site remains the canonical source. Full-content syndication is excluded from the first release.

## 10. Privacy-friendly analytics

The first release includes lightweight, cookie-free analytics with no personal profiles and no cross-site tracking. It is designed to avoid a consent banner; the production configuration and launch jurisdiction must be checked before that assumption is treated as final.

The minimum useful measurements are:

- Anonymous page views.
- Referring source.
- Popular writing and projects.
- Outbound GitHub/repository/PR clicks.
- Copy-link or share-action use.
- Campaign parameters generated by the share kit.

Analytics must not collect prompt text, code content, form content, precise location, or persistent user identifiers. The provider is isolated behind a small analytics module so it can be replaced or removed without changing components.

## 11. Quality contract

### 11.1 Accessibility

- WCAG 2.2 AA target.
- Semantic headings, landmarks, lists, links, and native disclosure controls.
- Complete keyboard access with visible focus.
- State never communicated by color alone.
- Minimum target sizes and readable contrast.
- Alternative text for meaningful imagery.
- Decorative texture and orbit hidden from assistive technology.
- Complete reduced-motion mode.

### 11.2 Performance

At the 75th percentile, the deployed site targets:

- LCP at or below 2.5 seconds.
- INP at or below 200 milliseconds.
- CLS at or below 0.1.

Images are responsive and dimensioned. Fonts are self-hosted, subset, and preloaded only when critical. Client JavaScript is limited to isolated behavior that cannot be delivered accessibly with HTML and CSS.

### 11.3 Automated verification

- Astro build and type check.
- Schema and relationship tests.
- GitHub sync success and cached-fallback tests.
- Internal/external link validation.
- RSS and sitemap validation.
- Accessibility scans on core routes.
- Browser interaction tests for navigation, filters, disclosure controls, and code-copy actions.
- Visual regression snapshots at representative desktop and mobile sizes.
- Performance checks on the home page, writing index, long-form essay, projects, and open-source page.

### 11.4 Manual verification

- Typography and reading rhythm review.
- Responsive review at narrow phone, large phone, tablet, laptop, and wide desktop widths.
- Keyboard-only pass.
- Screen-reader smoke test on navigation, an essay, and contribution history.
- Motion and reduced-motion pass.
- Content/editorial review before publication.

## 12. First-release scope

Included:

- Home, About, Writing, reading screen, Now, Projects, and Open-source contribution screens.
- Borrow mark and portrait slots.
- All three writing types.
- Topic and series archives.
- RSS, sitemap, metadata, and social cards.
- Editorial share kit.
- Build-time contribution synchronization with cache fallback.
- Privacy-friendly analytics.
- Quality gates defined above.

Explicitly excluded from the first release:

- Newsletter subscription and sending.
- CMS or browser-based editor.
- Comments, likes, accounts, or community profiles.
- Automatic social posting or full-content syndication.
- Runtime GitHub requests in a reader's browser.
- Search service or server-side application runtime.
- Detailed personal project case-study screen.
- Talks/speaking archive until real material exists.

## 13. Acceptance criteria

The design is successfully implemented when:

1. Every approved core screen exists at its defined route and matches the accepted visual/interaction direction.
2. James can publish each writing type through validated Markdown/MDX without editing a page component.
3. Projects, writing, and contributions link to each other through validated references.
4. Open-source entries show direct PR evidence and truthful status, with deterministic cached fallback.
5. A published item produces feed, metadata, social-card, and share-kit outputs.
6. Core content remains usable without client JavaScript.
7. WCAG, Core Web Vitals, content integrity, interaction, and visual gates pass.
8. Analytics are anonymous, cookie-free, replaceable, and limited to the approved measurements.
9. The static output can move to another host without application changes.
10. The final typography proof and actual portrait assets receive visual sign-off before public launch.

## 14. Reference baseline

- [Chengxi Luo's portfolio](https://chengxilo.vercel.app/) for the restrained, repository-led open-source contribution pattern.
- [Astro content collections](https://docs.astro.build/en/reference/modules/astro-content/) for build-time content validation and references.
- [Astro components](https://docs.astro.build/en/basics/astro-components/) for the static component architecture.
- [Astro styling and Tailwind guidance](https://docs.astro.build/en/guides/styling/) and [Tailwind theme variables](https://tailwindcss.com/docs/theme) for the CSS-first styling foundation.
- [This Week in Rust](https://github.com/rust-lang/this-week-in-rust), [Rust Internals](https://internals.rust-lang.org/t/welcome-to-the-rust-programming-language-internals-forum/6), and [Rust Users Forum guidelines](https://users.rust-lang.org/guidelines) for distribution-channel boundaries.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [Core Web Vitals thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds) for the quality contract.

These references inform the design; they are not dependencies whose visual identity should be copied.

## 15. Implementation sequencing

Implementation should proceed as vertical slices:

1. Foundation and design tokens with a deployable home-page shell.
2. Content schemas plus one complete design essay end to end.
3. Writing index, field notes, journals, taxonomies, and series.
4. About and Now.
5. Personal projects.
6. Open-source synchronization and contribution screen.
7. Visibility outputs and privacy analytics.
8. Cross-site accessibility, visual, performance, and launch hardening.

Each slice must remain deployable and include its relevant tests. The detailed implementation plan will be written only after this specification is reviewed and approved.
