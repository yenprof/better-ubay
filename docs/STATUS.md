# Project status audit

Audited 2026-12-27. The original audit excluded Phase 2d; the later task 3 update is recorded below. Statuses are based on code, tests, and current content, not `PROGRESS.md` alone.

| Phase | Task status | “Done when” check | Evidence |
|---|---|---|---|
| 0 Stabilise | 0.1 DONE; 0.2 DONE; 0.3 DONE | PARTIAL — CI workflow is configured and local checks pass; a fresh-clone install and remote CI run were not performed. | [`.gitignore`](../.gitignore), [`package.json`](../package.json), [`ci.yml`](../.github/workflows/ci.yml) |
| 1a Data | 1 DONE; 2 DONE; 3 PARTIAL (`validate:content` runs Vitest; no standalone `scripts/validate-content` entrypoint) | PASS — invalid records and broken references are rejected by content-validation tests. | [`schemas.ts`](../src/domain/schemas.ts), [`loaders.ts`](../src/data/loaders.ts), [`validate-content.test.ts`](../tests/validate-content.test.ts), [`package.json`](../package.json) |
| 1b Routing and trust | 1 PARTIAL (no saved migration-plan approval); 2 DONE; 3 DONE; 4 DONE | PASS — build generated 26 route HTML files. | [`react-router.config.ts`](../react-router.config.ts), [`routes.ts`](../src/app/routes.ts), [`root.tsx`](../src/app/root.tsx), [`build-sitemap.mjs`](../scripts/build-sitemap.mjs) |
| 2a Service guides | 1 DONE; 2 DONE; 3 PARTIAL (filter controls and axe coverage exist; no category-interaction browser test) | BLOCKED — target is 10 human-verified guides; content currently has 0 records. | [`services.tsx`](../src/app/routes/services.tsx), [`service-detail.tsx`](../src/app/routes/service-detail.tsx), [`services.test.ts`](../tests/services.test.ts), [`civic-pages.spec.ts`](../tests/e2e/civic-pages.spec.ts) |
| 2b Emergency and search | 1 PARTIAL (national contacts still need review); 2 DONE; 3 DONE | PARTIAL — all 30 local review-candidate numbers are absent from production JS; no service guides exist to verify search across every guide. | [`emergencyContacts.ts`](../src/data/emergencyContacts.ts), [`EmergencyStrip.tsx`](../src/components/EmergencyStrip.tsx), [`build-search.mjs`](../scripts/build-search.mjs), [`emergency.test.ts`](../tests/emergency.test.ts) |
| 2c Footer and languages | 1 DONE; 2 PARTIAL (no saved plan/approval artifact); 3 DONE; 4 DONE (reviewed by @yenprof on 2026-12-27) | PASS — both locales build and prerender; Cebuano UI copy has human review recorded and the production header switcher is enabled. | [`Header.tsx`](../src/components/Header.tsx), [`ceb.ts`](../src/i18n/messages/ceb.ts), [`LanguageSwitcher.tsx`](../src/components/LanguageSwitcher.tsx), [`language-switcher.test.ts`](../tests/language-switcher.test.ts) |
| 2d Design | 1 DONE; 2 DONE; 3 DONE; 4-6 PENDING | PASS for task 3 — Direction A homepage/search, desktop-only mark, emergency placement, and sign-visible photo band; both locales checked at 360 px. | [`PROGRESS.md`](PROGRESS.md), [`Home.tsx`](../src/pages/Home.tsx), [`Header.tsx`](../src/components/Header.tsx), [`styles.css`](../src/styles.css), [`civic-pages.spec.ts`](../tests/e2e/civic-pages.spec.ts) |
| 3a Government and barangays | 1 DONE; 2 DONE; 3 PARTIAL (routes/schema exist; all 44 records are absent) | BLOCKED — no published entries exist to confirm source and review date; content count is 0. | [`government.tsx`](../src/app/routes/government.tsx), [`office-detail.tsx`](../src/app/routes/office-detail.tsx), [`barangays.tsx`](../src/app/routes/barangays.tsx), [`schemas.ts`](../src/domain/schemas.ts) |
| 3b Transparency | 1 DONE; 2 DONE; 3 DONE | PARTIAL — link checker passes with 0 published documents, so no real document can yet demonstrate access and source display. | [`schemas.ts`](../src/domain/schemas.ts), [`TransparencyPage.tsx`](../src/pages/TransparencyPage.tsx), [`document-detail.tsx`](../src/app/routes/document-detail.tsx), [`check-document-links.mjs`](../scripts/check-document-links.mjs), [`check-document-links.test.ts`](../tests/check-document-links.test.ts) |
| 4 Notices | 1 DONE; 2 PENDING; 3 PENDING | PENDING — Notice schema now captures type, official/community publisher, and publish/expiry dates; `/news` is still a static directory, with no detail pages, archive, or RSS. | [`schemas.ts`](../src/domain/schemas.ts), [`schemas.test.ts`](../tests/schemas.test.ts), [`data-model.md`](ref/data-model.md), [`news.tsx`](../src/app/routes/news.tsx) |
| 5 Operations | 1 PENDING; 2 BLOCKED (requires a decision); 3 BLOCKED (human review and source-backed guides missing); 4 PENDING | BLOCKED — correction copy says no submission channel is connected, and no contributor guide or decision record exists. | [`corrections.tsx`](../src/app/routes/corrections.tsx), [`messages/en.ts`](../src/i18n/messages/en.ts); no scheduled report, export, or decision file found |

## Checks and required configuration

- Content inventory: **0 record files** under `content/`.
- Passed: `npm run lint`, `npm run typecheck`, `npm run validate:content` (7 tests), `npm run test -- --maxWorkers=1` (84 tests), `npm run build`, and `npm run test:e2e -- --workers=1` (21 tests).
- The default parallel unit-test run exceeded per-test timeouts under concurrent load; the serial rerun passed.
- Phase 4 task 1 changes only the Notice schema, tests, and data-model documentation; no notices were added or published.
- UX review found horizontal overflow at 200% zoom because the existing page minimum width is 320px (`src/styles.css:32`); no change made in this task.
- Build produced 26 prerendered route HTML files. The link checker found 0 published documents; the production-bundle scan found no local candidate numbers.
- `src/data/siteUrl.ts` has no hardcoded `betterubay.example`; test fixtures use `https://betterubay.is-local.org`, not a placeholder production domain.
- CC0 1.0 is declared in `LICENSE` and `package.json`, described in `README.md`, and shown by the conditional footer link in `src/components/Footer.tsx`.
- `vercel.json` sets the build command, output directory, and SPA fallback rewrite.

## Next task

Phase 2d task 3 (homepage, header, footer) is complete. Next: Phase 2d task 4 (services and service detail), then remaining design tasks. After design work, return to Phase 4 task 2; check source terms before sourcing, do not scrape Facebook, and do not publish without approval.
