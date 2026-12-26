# Progress
Current phase: docs/phases/2c-footer-language.md
Current task: 1
Done: Phase 0 complete; Phase 1 complete; Phase 2a complete; Phase 2b complete; Phase 3a complete (offices, officials, barangays); Phase 3b task 1 PublicDocument metadata and validation; Phase 3b task 2 transparency library and document detail pages; Phase 2c task 1 footer notice, cost, and GitHub link; license tidy-up (CC0-1.0)
Blocked or waiting: none
Notes for next session:
- Zod schemas and typed loaders validate JSON and cross-reference IDs.
- React Router framework mode with SPA mode, prerendered routes, 404, skip link, unique metadata, sitemap, robots.
- `/government` shows verified offices and public officials; `/barangays` lists verified barangays with PSGC codes and `/barangays/:slug` shows details, sources, and review dates.
- `PublicDocument` now has nullable `fiscalYear` (four-digit integer), `officeId`, `fileFormat`, and positive integer `fileSizeBytes`; `documentType` remains the type field.
- Published documents require a valid `fileUrl` or non-empty `filePath`; non-null `officeId` must exist, and published documents cannot reference unpublished offices.
- URL reachability and local file-path existence are not validated yet; Phase 3b task 3 adds the document URL link check.
- Published loaders exist for services, offices, officials, barangays, public documents, and emergency contacts in Node and browser data layers.
- `src/data/publishFilter.ts` is the shared predicate (published and not superseded) used by Node/browser loaders and prerender paths; search indexes prerendered HTML only.
- `src/data/prerenderPaths.ts` builds the prerender list for published service, office, barangay, and public document detail pages; the sitemap is generated from prerendered HTML after build.
- `/transparency` lists published documents with document type, fiscal year, and office filters; `/transparency/:slug` shows metadata, file access or stored path, office, sources, and review dates.
- Content folders are empty; no civic facts added. Missing barangay data is tracked in `docs/data-collection.md`.
- Preview server falls back to `__spa-fallback.html` for extensionless routes; missing non-HTML assets return 404. `vercel.json` configures the same rewrite for Vercel.
- `src/data/siteUrl.ts` resolves `SITE_URL`, else `https://` + `VERCEL_PROJECT_PRODUCTION_URL`, else `http://localhost:5173`; production builds fail if the resolved URL is localhost. Sitemap and robots are generated at build time; static copies removed.
- Later custom-domain steps: add the domain in Vercel, register it with Open Domains, set `SITE_URL`, redeploy, then redirect `better-ubay.vercel.app` to it.
- Emergency and search work from Phase 2b remains in place.
- Design addon installed: skills in `.agents/skills/` (`ubay-design`, `design-references`, `ux-review`); phase docs `2c-footer-language.md` and `2d-design.md` added.
- Footer shows the unofficial notice, "Cost to the people of Ubay: ₱0", and conditional "Open source (CC0) on GitHub" link from `src/data/siteConfig.ts`.
- License tidy-up: `LICENSE` contains the full CC0 1.0 text; `package.json` uses `CC0-1.0`; README scopes CC0 to project code/content and lists third-party terms.
- Next: Phase 2c task 2 — plan English and Cebuano (wait for approval); Phase 3b task 3 link check remains pending.
- Do not open other phase files; read only the current phase.
