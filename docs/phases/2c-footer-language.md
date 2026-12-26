# Phase 2c: Footer and two languages
Read: Footer, Header, routes, react-router.config.ts, scripts/build-*.mjs,
docs/editorial-policy.md

## Tasks (one per session)
1. Footer: unofficial notice; "Open source on GitHub" linking to a repo URL in
   site config (hide if unset); "Cost to the people of Ubay: ₱0". Add a LICENSE
   only after the maintainer chooses one.
2. Plan English and Cebuano: English at /, Cebuano at /ceb/, typed message
   files, html lang, hreflang, sitemap, Pagefind per language. Wait.
3. Implement for interface text. Missing keys fail the build.
4. Draft Cebuano (Boholano) strings, marked unreviewed. The language switcher
   stays hidden in production until a human marks them reviewed.

## Out of scope
Machine-translating requirements or fees. Unreviewed guides fall back to
English with a visible notice.

## Done when
Both languages build and prerender, and a Cebuano speaker has reviewed the UI.
