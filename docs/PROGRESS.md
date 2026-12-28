# Progress
Current phase: docs/phases/2d-design.md
Current task: 5 complete (remaining pages; task 6 UX review next)
Done: Phase 0 complete; Phase 1 complete; Phase 2a complete; Phase 2b complete; Phase 3a complete (offices, officials, barangays); Phase 3b tasks 1-3 complete; Phase 2c tasks 1-4 complete, with Cebuano review; Phase 4 task 1 complete; Phase 2d tasks 1-3 complete, task 4 UI implemented, task 5 complete.
Blocked or waiting: Secondary human review of 911/8888; human approval of newer Cebuano trust-notice copy
Notes for next session:
- Cleanup complete: i18n metadata tests use `https://betterubay.is-local.org`; after design, return to Phase 4 task 2 and check source terms before `/news`, detail, and archive work.
- Zod schemas and typed loaders validate JSON and cross-reference IDs.
- React Router framework/SPA mode provides prerendered routes, 404, skip link, unique metadata, sitemap, and robots.
- `/government` shows verified offices and public officials; `/barangays` lists verified barangays with PSGC codes and `/barangays/:slug` shows details, sources, and review dates.
- `PublicDocument` has nullable `fiscalYear` (four-digit integer), `officeId`, `fileFormat`, and positive integer `fileSizeBytes`; `documentType` remains the type field.
- Published documents require a valid `fileUrl` or non-empty `filePath`; non-null `officeId` must exist, and published documents cannot reference unpublished offices.
- `npm run check:links` (`scripts/check-document-links.mjs`) checks published, non-superseded documents: HTTP(S) `fileUrl` reachability (HEAD with GET fallback, 15s timeout) and local `filePath` existence. It is standalone, not part of build/CI; tests use local fixtures and an ephemeral HTTP server.
- Published loaders exist for services, offices, officials, barangays, public documents, and emergency contacts in Node and browser data layers.
- English routes stay unprefixed at `/`; Cebuano routes use `/ceb` and `/ceb/...` (paths from `src/i18n/locale.ts`). No browser auto-redirect.
- `src/i18n/messages/en.ts` is canonical; Cebuano (Boholano) interface copy was reviewed by @yenprof on 2026-12-27 and `cebCopyReview` records the review. `validateMessages` checks keys, empties, and placeholders via `tests/messages.test.ts` in `npm run build`. `LanguageSwitcher` is now enabled in production.
- `src/app/root.tsx` sets `<html lang>` during prerender and syncs `document.documentElement.lang` on client-rendered fallback routes. Route `meta()` uses `src/i18n/seo.ts` for localized titles/descriptions and absolute `en`, `ceb`, and `x-default` (English) alternates using build-time `SITE_URL`.
- `src/data/prerenderPaths.ts` returns both locales for static and published detail pages; sitemap entries include paired `xhtml:link` alternates.
- Pagefind writes isolated indexes to `build/client/pagefind/en` and `build/client/pagefind/ceb`; `/search` and `/ceb/search` load only their locale index.
- `/transparency` lists published documents with filters and `/transparency/:slug` shows metadata, file access or stored path, office, sources, and review dates. Content folders are empty; 911 and 8888 are hard-coded with official source links but still need second human review. Missing barangay data is tracked in `docs/data-collection.md`.
- `src/components/EmergencyContactReviewPreview.tsx` shows remaining local and provincial contact candidates only in development; the ten reviewed Ubay directory contacts are published.
- A user-provided hotline image adds UWASCO and PPA Ubay candidates; its source URL and publication date are unknown. The public emergency page labels local contacts as under verification and continues to show no local candidate numbers.
- Preview server falls back to `__spa-fallback.html` for extensionless routes; missing non-HTML assets return 404. `vercel.json` configures the same rewrite.
- `src/data/siteUrl.ts` resolves `SITE_URL`, else `https://` + `VERCEL_PROJECT_PRODUCTION_URL`, else `http://localhost:5173`; production builds fail if resolved URL is localhost.
- Phase 2b emergency/search work remains in place; design skills are in `.agents/skills/`. The supplied hotline directory provides 10 published Ubay contacts; priority agencies appear in the homepage strip.
- Emergency contact cards link to the supplied agency Facebook pages alongside the Municipality hotline references. The community-run notice links to the Municipality's Official Facebook Page; the footer shows unofficial status, "Cost to the people of Ubay: ₱0", and the conditional MIT link.
- Service and record-detail pages have consistent return/status treatments; notice topics are non-link rows; empty-state actions are visible on mobile; the repeated emergency ticker is excluded from search snippets. No service records are published.
- Next: Phase 2d task 6 (full UX review and approved fixes), then Phase 4 task 2.
- Do not open other phase files; read only the current phase.
