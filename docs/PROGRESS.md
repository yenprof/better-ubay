# Progress
Current phase: docs/phases/3b-transparency.md
Current task: 2
Done: Phase 0 complete; Phase 1 complete; Phase 2a complete; Phase 2b complete; Phase 3a complete (offices, officials, barangays); Phase 3b task 1 PublicDocument metadata and validation
Blocked or waiting: none
Notes for next session:
- Zod schemas and typed loaders validate JSON and cross-reference IDs.
- React Router framework mode with SPA mode, prerendered routes, 404, skip link, unique metadata, sitemap, robots.
- `/government` shows verified offices and public officials; `/barangays` lists verified barangays with PSGC codes and `/barangays/:slug` shows details, sources, and review dates.
- `PublicDocument` now has nullable `fiscalYear` (four-digit integer), `officeId`, `fileFormat`, and positive integer `fileSizeBytes`; `documentType` remains the type field.
- Published documents require a valid `fileUrl` or non-empty `filePath`; non-null `officeId` must exist, and published documents cannot reference unpublished offices.
- URL reachability and local file-path existence are not validated yet; Phase 3b task 3 adds the document URL link check.
- Published loaders exist for services, offices, officials, barangays, and emergency contacts in Node and browser data layers.
- `src/data/publishFilter.ts` is the shared predicate (published and not superseded) used by Node/browser loaders and prerender paths; search indexes prerendered HTML only.
- `src/data/prerenderPaths.ts` builds the prerender list for published service, office, and barangay detail pages; the sitemap is generated from prerendered HTML after build.
- Document detail pages must reuse the same shared publish filter and prerender list.
- Content folders are empty; no civic facts added. Missing barangay data is tracked in `docs/data-collection.md`.
- Preview server falls back to `__spa-fallback.html` for extensionless routes; missing non-HTML assets return 404. `vercel.json` configures the same rewrite for Vercel.
- `src/data/siteUrl.ts` resolves `SITE_URL`, else `https://` + `VERCEL_PROJECT_PRODUCTION_URL`, else `http://localhost:5173`; production builds fail if the resolved URL is localhost. Sitemap and robots are generated at build time; static copies removed.
- Later custom-domain steps: add the domain in Vercel, register it with Open Domains, set `SITE_URL`, redeploy, then redirect `better-ubay.vercel.app` to it.
- Emergency and search work from Phase 2b remains in place.
- Next: Phase 3b task 2 — /transparency library with filters, and detail pages.
- Do not open other phase files; read only the current phase.
