# Plan: Homepage bundle optimization

## Goal
Reduce the homepage JS bundle (currently 157.3 kB gzip across 18 files, gate 170 kB) by not loading all 116 listed services on the homepage just to render up to 4 popular links.

## Problem
`src/app/routes/home.tsx` calls `loadPublishedServices()` from `src/data/browser/services.ts`, which imports `virtual:listed-services`. The Vite plugin inlines **all 116 service JSON files** as one big parsed array. The homepage then filters to published (0 currently) and slices to 4. All 116 services are parsed and bundled on every homepage load even though none are displayed.

## Decisions

| Decision | Recommendation |
|---|---|
| Where to store curated popular service IDs | `siteConfig.ts` — add `popularServiceIds: string[]` (default `[]`). Existing config pattern, single source of truth, easy for maintainer to edit. |
| How to load individual services in browser | `import.meta.glob('/content/services/*.json', { eager: false, import: 'default' })` for lazy loading. Add `loadPublishedServiceById(id)` to `src/data/browser/services.ts`. Keep `virtual:listed-services` for `/services` listing page (needs all services). |
| How many to show on homepage | Up to 4, published only, fall back to existing empty state (`No verified service guides yet`). |
| New i18n keys | None — reuse existing `services.kicker`, `services.title`, `services.viewAll`, `servicesPage.emptyTitle`. |
| Schema changes | None — `validate:content` unaffected. |

## Files to change

1. `src/data/siteConfig.ts` — add `popularServiceIds: string[]` to `SiteConfig` interface and `siteConfig` constant (default `[]`).
2. `src/data/browser/popularServices.ts` (new) — lazy `import.meta.glob('/content/services/*.json', { eager: false })` plus `loadPublishedServiceById(id)` / `loadPopularServices(ids)` / TLA-resolved `popularServices`, validating with `serviceSchema` and filtering by `isPublishedRecord`. Do **not** add this to `services.ts`: that module imports `virtual:listed-services` and would pull all 116 records into the homepage bundle. Keep `services.ts` intact for `/services` and detail routes.
3. `src/app/routes/home.tsx` — import `popularServices` from the new module (the loader resolves `siteConfig.popularServiceIds`, filters drafts, sorts alphabetically, and slices 4) and render it; an empty array keeps the existing empty state.
4. `tests/services-browser.test.ts` (new) — test `loadPublishedServiceById` returns published service by ID, returns null for draft/unknown ID.
5. `tests/home.test.ts` (new) — test homepage renders popular services when configured, falls back to empty state when none configured/published.

## Files NOT to change (out of scope)
- `src/data/loaders.ts` — server-side `loadPublishedServiceById` already exists; no change needed.
- `vite.config.ts` — `virtual:listed-services` stays for `/services` listing page.
- `content/services/*.json` — no content changes.
- `src/i18n/messages/*.ts` — no new keys.

## Validation steps
1. `npm run lint` — PASS
2. `npm run typecheck` — PASS
3. `npm run validate:content` — PASS (no schema changes)
4. `npm test` — PASS (includes new browser + homepage tests)
5. `npm run build` — PASS (homepage bundle < 170 kB gzip)
6. Confirm homepage no longer imports `virtual:listed-services` in its chunk.

## Rollback
Revert `siteConfig.ts`, `src/pages/Home.tsx`, and the new `src/data/browser/popularServices.ts`; delete the new test files. `services.ts` and `virtual:listed-services` were not changed and remain used by `/services` and detail routes.

## Open questions (none blocking)
- Maintainer may later populate `popularServiceIds` with actual service IDs once services are published. Plan supports empty array (current behavior preserved).

## Result (implemented 2026-12-30)

- Homepage preloaded JS: **161.5 kB gzip across 18 files**, down from **200.5 kB gzip across 19 files** with the old `loadPublishedServices()` import. The 43.5 kB gzip `/services` data chunk is no longer preloaded, and `virtual:listed-services` appears only in the `/services` route chunk (not imported by the homepage chunk).
- `npm run lint`, `typecheck`, `validate:content` (15 tests), `test` (27 files / 119 tests), and `build` (390 URLs, Pagefind 388 pages) all PASS. Full E2E 34/34 with a manual static server and `--workers=1`.
- Note: the loader uses top-level await so the prerendered homepage and hydration see the same curated list; with `popularServiceIds: []` the empty state is unchanged.
