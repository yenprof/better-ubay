# Project status audit

Updated 2026-12-28 after applying maintainer-approved audit fixes. Statuses reflect phase requirements, current code, tests, build output, and content inventory.

| Phase | Task status | “Done when” check | Evidence |
|---|---|---|---|
| 0 Stabilise | 0.1 DONE; 0.2 DONE; 0.3 DONE | PARTIAL — CI workflow and local lint/typecheck/validate/unit/build checks pass; fresh-clone install and remote CI run not verified in this session. | [`.gitignore`](../.gitignore), [`package.json`](../package.json), [`ci.yml`](../.github/workflows/ci.yml) |
| 1a Data | 1 DONE; 2 DONE; 3 PARTIAL (no standalone `scripts/validate-content` script; `npm run validate:content` runs Vitest against both temp fixtures and real `content/`, wired in CI) | PASS — invalid records, broken references, and repository `content/` are validated by `npm run validate:content` (10 tests). | [`schemas.ts`](../src/domain/schemas.ts), [`loaders.ts`](../src/data/loaders.ts), [`validate-content.test.ts`](../tests/validate-content.test.ts), [`package.json`](../package.json) |
| 1b Routing and trust | 1 PARTIAL (no saved migration-plan approval); 2 DONE; 3 DONE; 4 DONE | PASS — build generated 26 route HTML files + `__spa-fallback.html`; both `/` and `/ceb` now render exactly 1 `EmergencyStrip`. | [`react-router.config.ts`](../react-router.config.ts), [`routes.ts`](../src/app/routes.ts), [`root.tsx`](../src/app/root.tsx), [`build-sitemap.mjs`](../scripts/build-sitemap.mjs) |
| 2a Service guides | 1 DONE; 2 DONE; 3 PARTIAL (filter controls and axe coverage exist; no category-interaction browser test; detail route now uses `buildRecordMeta` for published records) | BLOCKED — target is 10 human-verified guides; there are 0 service records. | [`services.tsx`](../src/app/routes/services.tsx), [`service-detail.tsx`](../src/app/routes/service-detail.tsx), [`seo.ts`](../src/i18n/seo.ts), [`services.test.ts`](../tests/services.test.ts) |
| 2b Emergency and search | 1 PARTIAL (`911` retains `911` badge, `8888` uses phone icon; `docs/editorial-policy.md` updated to 180 days to match `content/emergency/*.json`; single `reviewedBy: "yenprof"` and `humanReviewPending: true` on `911`/`8888` retained until second reviewer handle is specified); 2 DONE (shares data; animates on desktop and mobile while respecting `prefers-reduced-motion: reduce`; duplicate `/ceb` strip fixed); 3 PARTIAL (Pagefind builds 12 pages/locale, 0 service records to verify full guide coverage) | PARTIAL — 10 Ubay agency records are published; agency Facebook URLs remain in `src/data/emergencyContacts.ts` pending record cleanup. | [`emergencyContacts.ts`](../src/data/emergencyContacts.ts), [`emergency.tsx`](../src/app/routes/emergency.tsx), [`EmergencyStrip.tsx`](../src/components/EmergencyStrip.tsx), [`build-search.mjs`](../scripts/build-search.mjs), [`2b-emergency-search.md`](phases/2b-emergency-search.md), [`editorial-policy.md`](editorial-policy.md), [`emergency.test.ts`](../tests/emergency.test.ts) |
| 2c Footer and languages | 1 DONE; 2 PARTIAL (no saved plan/approval artifact); 3 DONE; 4 DONE (`cebCopyReview.reviewedAt` updated to `2026-12-28` after maintainer approval; `LanguageSwitcher` is now an accessible dropdown button) | PARTIAL — both locales build and prerender (26 URLs) with 1 strip each; E2E verification deferred by maintainer. | [`Header.tsx`](../src/components/Header.tsx), [`Footer.tsx`](../src/components/Footer.tsx), [`ceb.ts`](../src/i18n/messages/ceb.ts), [`LanguageSwitcher.tsx`](../src/components/LanguageSwitcher.tsx), [`language-switcher.test.ts`](../tests/language-switcher.test.ts) |
| 2d Design | 1 DONE; 2 DONE; 3 DONE; 4 PARTIAL; 5 DONE; 6 PENDING | PARTIAL — 0 published services prevent validating real detail pages or resident task completion; `body { min-width: 320px }` removed; municipal hall photo status updated in `docs/image-credits.md` and `README.md`; government roster reviewed at mobile and desktop sizes, but full-site UX review remains. | [`Home.tsx`](../src/pages/Home.tsx), [`ServiceDirectoryList.tsx`](../src/components/ServiceDirectoryList.tsx), [`DirectoryPage.tsx`](../src/pages/DirectoryPage.tsx), [`styles.css`](../src/styles.css), [`image-credits.md`](image-credits.md) |
| 3a Government and barangays | 1 DONE; 2 DONE; 3 PARTIAL (12 official records: 9 published, 3 archived; 0 offices or barangays) | PARTIAL — 9 municipal officials published in a text-only roster grouped by position; 0 office and barangay records yet. | [`government.tsx`](../src/app/routes/government.tsx), [`office-detail.tsx`](../src/app/routes/office-detail.tsx), [`barangays.tsx`](../src/app/routes/barangays.tsx), [`schemas.ts`](../src/domain/schemas.ts) |
| 3b Transparency | 1 DONE; 2 DONE; 3 DONE | PARTIAL — link checker passes, but 0 published documents exist. | [`schemas.ts`](../src/domain/schemas.ts), [`TransparencyPage.tsx`](../src/pages/TransparencyPage.tsx), [`document-detail.tsx`](../src/app/routes/document-detail.tsx), [`check-document-links.mjs`](../scripts/check-document-links.mjs) |
| 4 Notices | 1 DONE; 2 PARTIAL (`/news` lists static topic rows only; no detail pages or archive); 3 PENDING | PENDING — 0 notice records, no detail/archive or RSS feed; expiry strategy undecided. | [`schemas.ts`](../src/domain/schemas.ts), [`schemas.test.ts`](../tests/schemas.test.ts), [`news.tsx`](../src/app/routes/news.tsx), [`DirectoryPage.tsx`](../src/pages/DirectoryPage.tsx) |
| 5 Operations | 1 PENDING; 2 BLOCKED (needs decision record); 3 BLOCKED (source-backed guides missing); 4 PENDING | BLOCKED — no scheduled freshness report, decision record, public export, or contributor guide. | [`corrections.tsx`](../src/app/routes/corrections.tsx), [`messages/en.ts`](../src/i18n/messages/en.ts) |

## Content inventory

- **25 JSON records** total under `content/`:
  - `content/emergency/`: **10** (`status: "published"`, `verification: "official"`, `lastReviewed: "2026-12-28T12:44:07.487Z"`, `reviewedBy: "yenprof"`, `reviewEveryDays: 180`, `secondaryReviewRequired: true`).
  - `content/officials/`: **12** (**9** `status: "published"`, **3** `status: "archived"` with `supersededBy` for July 2026 succession; all `verification: "community-verified"`, `sourceIds: ["dilg-bohol-lgus", "ubay-2026-succession-confirmation"]`, `lastReviewed: "2026-12-28T10:44:03.000Z"`, `reviewedBy: "yenprof"`, `reviewEveryDays: 180`, `officeId: null`, `holdover: false`).
  - `content/sources/`: **3** (`ubay-emergency-hotline-directory-2026`, `dilg-bohol-lgus`, `ubay-2026-succession-confirmation`).
  - `content/services/`, `content/offices/`, `content/barangays/`, `content/documents/`, `content/notices/`: **0** each.

## Checks run on 2026-12-28 (after officials roster layout)

- `npm run lint`: **PASS** (0 errors, 0 warnings).
- `npm run typecheck`: **PASS**.
- `npm run validate:content`: **PASS** (1 file, 10 tests — includes repository `content/` directory).
- `npm test -- --maxWorkers=1 --minWorkers=1`: **PASS** (21 test files, 91 tests).
- `npm run build`: **PASS** (26 route HTML files + `__spa-fallback.html`; sitemap: 26 URLs; `robots.txt` built; Pagefind index: 24 pages — 12 `en`, 12 `ceb`). Prerendered `/government` shows 9 published official list entries grouped as Mayor, Vice Mayor, and SB Member (0 archived names). Non-fatal Rollup comment annotation warnings from installed `zod` v4 remain.
- `npm run test:e2e -- --workers=1` (against `node scripts/serve-static.mjs`): **PASS** (28/28 passed, including updated `/government` layout and English/Cebuano axe scans).
- Officials roster visual check: **PASS** at 360 px and 1280 px; details wrap on mobile, the document does not overflow horizontally, and source links exceed the 44 px minimum target. Full-page UX review remains open.
- Note: `browserLoaders-*.js` still bundles eager `import.meta.glob` JSON including archived records (filtered out at runtime).

## Resolved in this session

- `#1`: Normalized trailing slashes in `src/app/root.tsx` so `/ceb` and `/ceb/` render only 1 `EmergencyStrip` (verified in built HTML).
- `#2`: Retained `911` badge for `911` and switched `8888` to a `Phone` icon (`lucide-react`) in `src/app/routes/emergency.tsx`.
- `#5`: Updated `docs/image-credits.md` and `README.md` with maintainer confirmation for the municipal hall photos.
- `#6`: Updated `cebCopyReview.reviewedAt` to `2026-12-28` and converted `LanguageSwitcher` into an accessible dropdown (`aria-expanded`, `aria-controls`, `Escape` and outside-click close, unit tests updated).
- `#7`: Updated `docs/phases/2b-emergency-search.md` to match the animated desktop/mobile emergency strip (respects `prefers-reduced-motion: reduce`).
- `#8`: Added 10 s fetch timeout, `Updated {time}` display, and concise stale hint (`Refresh for latest updates.` / `I-refresh para sa pinakabag-ong update.`) to `src/components/CivicMap.tsx` (omitted extra inline non-official warning line per maintainer preference).
- `#9`: Removed `min-width: 320px` from `body` in `src/styles.css`.
- `#10`: Moved official Ubay Facebook URL into `src/data/siteConfig.ts` and referenced it from `src/components/UnofficialNotice.tsx` (agency Facebook URLs in `emergencyContacts.ts` left for data cleanup).
- `#11`: Added `buildRecordMeta` in `src/i18n/seo.ts` and wired it into `service-detail`, `office-detail`, `barangay-detail`, and `document-detail` routes (with unit test).
- `#12`: Added `.webp`, `.jpg`, `.jpeg`, and `.png` MIME mappings in `scripts/serve-static.mjs`.
- `#13`: Updated `docs/PROGRESS.md` to remove stale empty-content notes (20 lines).
- `#14`: Added repository `content/` validation test to `tests/validate-content.test.ts`; left upstream `zod` Rollup comment warnings unsuppressed.
- `#15`: Replaced the published officials card grid with a text-only roster grouped by position; retained term, verification, review, and source details.

## Open / unverified items

- Test 23 (`internal route links start React Router view transitions`) showed one hydration-timing flake during the full run (passed on isolated rerun in 1.5s); consider waiting for hydration if it recurs.
- `playwright.config.ts` uses `npm run preview` as `webServer.command`, which hung during Windows teardown; switching it to `node scripts/serve-static.mjs` avoids the hang.
- `#4`: Updated `docs/editorial-policy.md` to 180 days to match `content/emergency/*.json`; no second reviewer handle was fabricated (`reviewedBy: "yenprof"` unchanged, `911`/`8888` `humanReviewPending: true`).
- `agencyFacebookPageById` in `src/data/emergencyContacts.ts` remains hardcoded pending future data cleanup.
- At a simulated 180 CSS px viewport (approximately 200% zoom from 360 px), existing footer/Unofficial Notice content overflows horizontally; the officials roster itself fits. Track this with the remaining full-site UX review.

## Next task

Commit and push manually when ready, optionally update `playwright.config.ts` `webServer.command` to `node scripts/serve-static.mjs`, complete Phase 2d task 6 UX review, or start a feature prompt from `feature-prompts.md`.
