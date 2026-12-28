# Progress
Current phase: docs/phases/2d-design.md
Current task: All checks including Playwright E2E verified (Phase 2d task 6 UX review next)
Done: Phase 0 complete; Phase 1 complete; Phase 2a complete; Phase 2b complete; Phase 3a complete (offices, officials, barangays); Phase 3b tasks 1-3 complete; Phase 2c tasks 1-4 complete, with Cebuano review; Phase 4 task 1 complete; Phase 2d tasks 1-3 complete, task 4 UI implemented, task 5 complete; approved audit fixes applied (2026-12-28).
Blocked or waiting: second reviewer handle for emergency contacts (if applicable); Phase 2d task 6 UX review
Notes for next session:
- Content inventory: 10 published Ubay emergency contacts (`content/emergency/*.json`) and 1 source (`content/sources/ubay-emergency-hotline-directory-2026.json`). Services, offices, officials, barangays, documents, and notices folders are empty.
- Zod schemas and typed loaders validate JSON and cross-reference IDs; `tests/validate-content.test.ts` now validates both temp fixtures and the repository `content/` directory.
- React Router framework/SPA mode provides prerendered routes, 404, skip link, unique metadata, sitemap, and robots. `root.tsx` normalizes trailing slashes so `/ceb/` renders only one `EmergencyStrip`.
- Detail routes (`service-detail`, `office-detail`, `barangay-detail`, `document-detail`) use `buildRecordMeta` for record-specific titles/descriptions when a published record exists.
- `/government` shows verified offices and public officials; `/barangays` lists verified barangays with PSGC codes; `/transparency` lists published documents with filters and detail pages. `npm run check:links` checks published, non-superseded documents.
- English routes stay unprefixed at `/`; Cebuano routes use `/ceb` and `/ceb/...`. `cebCopyReview` is marked reviewed by `@yenprof` on `2026-12-28`.
- `LanguageSwitcher` is now an accessible dropdown button showing the active language and linking to the alternate language (`Escape` and outside click close).
- `src/app/routes/emergency.tsx` keeps the `911` badge for 911 and uses a phone icon for 8888. `docs/editorial-policy.md` sets emergency contact reviews to 180 days, matching `content/emergency/*.json`. National 911 and 8888 remain listed with official source links.
- Agency Facebook URLs remain in `src/data/emergencyContacts.ts` until record cleanup; the official Ubay Facebook URL moved to `src/data/siteConfig.ts` and is read by `UnofficialNotice.tsx`.
- `docs/image-credits.md` and `README.md` reflect maintainer confirmation for the municipal hall photos (non-commercial portal, Municipality of Ubay official Facebook page, credit retained).
- `docs/phases/2b-emergency-search.md` updated to match the animated desktop/mobile emergency strip (respects `prefers-reduced-motion: reduce`).
- `CivicMap.tsx` now uses a 10 s fetch timeout, displays the weather timestamp, and shows a concise stale hint ("Refresh for latest updates." / "I-refresh para sa pinakabag-ong update.").
- `src/styles.css` removes `body { min-width: 320px }` to reduce 200% zoom overflow risk. `scripts/serve-static.mjs` adds image MIME types (`.webp`, `.jpg`, `.jpeg`, `.png`).
- `docs/STATUS.md` records the 2026-12-28 Playwright run (27/28 passed in 1.0m against `node scripts/serve-static.mjs`; test 23/28 view transitions failed once under load and passed in 1.5s on rerun; both English and Cebuano axe scans passed). `npm run preview` wrapper in `playwright.config.ts` hangs on Windows teardown.
- Next: Complete Phase 2d task 6 UX review, optionally switch `playwright.config.ts` `webServer.command` to `node scripts/serve-static.mjs`, or start a feature prompt from `feature-prompts.md`.
