# Contributing to Dubai Budget Planner

Thanks for helping improve Dubai Budget Planner. Contributions should preserve its central promise: an honest move-in and monthly budget, calculated entirely in the browser.

## Prerequisites

- [Bun](https://bun.sh/) 1.4.2
- Google Chrome, only when regenerating showcase images

## Local setup

```bash
bun install
bun run dev
```

Append `?template=family-2children` (or another template ID from `src/lib/budget-calculator.ts`) to the local address to open the planner with a filled-in budget.

## Project layout

| Path | Purpose |
| --- | --- |
| `src/lib/budget-calculator.ts` | Types, 2026 assumptions, starting-point templates, and the calculation itself |
| `src/lib/appliances.ts` | The appliance and furniture list with its prices, and the estimates built from it |
| `src/lib/initial-budget-data.ts` | The budget a blank planner starts from |
| `src/lib/budget-storage.ts` | Saving and restoring the budget in the browser's local storage |
| `src/lib/budget-share.ts` | Packing a budget into a shared link or a file, and checking every field of one that comes in |
| `src/lib/yearly-calendar.ts` | The twelve months of payments, for the calendar on the page and in the report |
| `src/lib/important-tasks.ts` | The rent cheque and move-out reminders, with their dates |
| `src/lib/calendar-file.ts` | Those reminders as an iCalendar (`.ics`) file, without amounts |
| `src/lib/print-report.ts` | The printable report, rendered to a standalone HTML string |
| `src/components` | Form sections and result widgets |
| `src/components/ui` | Vendored shadcn/ui primitives, trimmed to what the planner uses |
| `src/analytics.ts` | Umami loader and the fixed event list |
| `src/theme.ts` | Light, dark and system theme handling |
| `docs/` | Product specs (`PRD.md`, `who-pays.md`, `wizard-and-advanced-mode.md`, `yearly-calendar-feature.md`, `relocation-services-section.md`) and the 2025 research behind the default prices (`dubai_move_in_costs_2025.md`, `dubai_appliance_furniture_prices_2025.md`). Where a spec and the code differ, the code wins; the defaults in the app are the 2026 ones |

## Project scripts

| Command | Purpose |
| --- | --- |
| `bun run build` | Type-check and create a production build |
| `bun run check` | Check formatting, lint rules, unused code, and dependencies |
| `bun run check:fix` | Apply safe Biome formatting and lint fixes |
| `bun run dev` | Start the Vite development server |
| `bun run format` | Format supported files with Biome |
| `bun run lint` | Run the Biome linter |
| `bun run preview` | Preview the production build locally |
| `bun run test` | Run the test suite once |
| `bun run capture:showcase` | Recreate the README screenshots and the GitHub and Open Graph previews |

## Favicons

`public/favicon.svg` is the source. The `.ico`, the PNG icons and `manifest.webmanifest` next to it are generated from it: do not edit them by hand. After changing the SVG, run this from the [`faviconka`](https://github.com/gruz0/faviconka) repo (a sibling of this one) and look at the result:

```bash
bun run faviconka <path to this repo>/public/favicon.svg --base '%BASE_URL%'
```

Without cloning it, the [browser version of Faviconka](https://gruz0.github.io/faviconka/?utm_source=dubai-budget-planner&utm_medium=contributing) does the same: drop in the SVG, download the files and unpack them into `public/`.

## Before submitting a change

Run the same essential checks used by continuous deployment:

```bash
bun run check
bun run test
bun run build
```

Add or update tests when a calculation changes. Keep dependencies pinned to exact versions and commit `bun.lock` when dependency resolution changes. Biome configuration preserves the project’s single-quote, semicolon-as-needed style; Knip should pass without blanket suppressions.

Pull requests targeting `master` run these quality checks automatically. Merges to `master` update the Release Please pull request. Merging that release pull request creates a version tag and GitHub release, then builds and deploys that exact release to GitHub Pages.

Release Please uses Conventional Commit prefixes to determine the next version: `fix:` creates a patch release, `feat:` creates a minor release, and a `!` or `BREAKING CHANGE:` footer creates a major release. Configure a `RELEASE_PLEASE_TOKEN` repository secret so automated release pull requests trigger the required CI workflow; the workflow falls back to `GITHUB_TOKEN` for repositories that do not require that check.

## Product and privacy conventions

- Keep every calculation in the browser. A change should not require secrets or a server.
- Never send entered figures anywhere, including as analytics event properties. Saving them in the visitor's own browser storage is fine.
- When `BudgetData` changes shape incompatibly, bump the storage key version in `src/lib/budget-storage.ts`.
- Treat a shared budget as untrusted input. A new `BudgetData` field needs a reader in `src/lib/budget-share.ts` (the build fails without one), and links and files made before the field existed get its default. Bump `VERSION` there only when old ones can no longer be read.
- Keep `takeSharedCode()` ahead of `initAnalytics()` in `src/main.tsx`, so a shared budget never reaches analytics.
- When a fee or price changes, update the constant in `src/lib/budget-calculator.ts` and its entry under **Key Assumptions & Sources** together, with the source.
- Keep defaults overridable, and present them as estimates rather than quotes.
- Do not claim affiliation with DEWA, the Dubai Land Department, or any other provider or authority.

## Analytics

Umami loads only on the production site at `gruz0.github.io`, using the configured website ID in `src/analytics.ts`. Development and local preview builds do not send events. The only custom events are `budget_calculated` and `pdf_download_clicked`, sent without properties.

## Regenerating showcase images

With Google Chrome installed, run:

```bash
bun run capture:showcase
```

The script starts the planner on port 4173, drives the built-in starting points with Playwright, replaces the images in `public/showcase`, and composes the GitHub (`1280×640`) and Open Graph (`1200×630`) previews from the budget overview. Move-out reminders are dated relative to the day the script runs, so that part of the yearly-calendar image changes between runs.

## Deployment

The workflow in `.github/workflows/ci.yml` validates pull requests against `master`. The workflow in `.github/workflows/release.yml` maintains the Release Please pull request and deploys GitHub Pages only after that pull request is merged and a release is created. A manual release run can rebuild and redeploy an existing `vMAJOR.MINOR.PATCH` tag.
