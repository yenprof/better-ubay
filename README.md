# Better Ubay 

Better Ubay is an open-source, community-run, **unofficial** local government information portal for Ubay, Bohol, Philippines.

It is designed to help residents find public service guidance, government directories, local notices, emergency information, and transparency resources without presenting community information as an official municipal website.

## Public information principles

- Civic facts must come from verifiable sources.
- Missing information is shown as **Not yet verified**.
- Emergency contacts require human review and periodic re-verification.
- The project does not publish personal information or unofficial government seals.
- OpenStreetMap attribution and weather-source attribution are preserved.

## Current features

- Responsive Better Ubay civic interface
- Original Better Ubay SVG emblem
- Ubay map using OpenStreetMap
- Interactive PSGC-matched barangay boundary maps (lazy-loaded)
- Live Ubay weather using Open-Meteo
- Emergency information route
- Services and service detail routes
- Government, news, transparency, and trust pages
- 404, sitemap, robots, and accessibility support
- Zod-validated content data and cross-reference checks
- Playwright and axe browser testing

## Development

Requirements:

- Node.js 22 or newer
- npm

Install and start:

```bash
npm install
npm run dev
```

## Quality checks

```bash
npm run lint
npm run typecheck
npm run validate:content
npm run check:links
npm run check:freshness
npm run test
npm run build
npm run test:e2e
```

Production framework build:

```bash
npm run build
```

## Project structure

- `src/app/` - framework routes and app layout
- `src/components/` - reusable interface components
- `src/data/` - content and browser data loaders
- `src/domain/` - Zod schemas and inferred types
- `src/pages/` - shared page implementations
- `content/` - civic source and publication data
- `docs/` - architecture, editorial policy, quality gates, and implementation phases
- `tests/` - unit, content, and browser tests

## Status - unplanned

Better Ubay is under active development. Several information directories and service records remain intentionally empty until verified civic sources are available.

## License

MIT License applies to Better Ubay's own code and content. The full legal text is in [LICENSE](LICENSE).

Third-party material keeps its own terms:

- Third-party npm packages listed in `package.json` and `package-lock.json` (including React, React Router, Vite, TypeScript, Zod, Lucide, Leaflet, Pagefind, Playwright, and axe-core) retain their respective licenses.
- The Manrope font loaded from Google Fonts retains its font license.
- The map boundary in the Better Ubay logo is based on NAMRIA and Philippine Statistics Authority (PSA) data, CC BY-IGO 3.0, via [philippines-json-maps](https://github.com/faeldon/philippines-json-maps) (MIT), simplified and restyled for Better Ubay. This map portion is not covered by the Better Ubay MIT license.
- The interactive barangay boundary dataset in `public/geo/ubay-barangays.geojson` is unchanged from [philippines-json-maps](https://github.com/faeldon/philippines-json-maps) at commit `c723de5be61a2445cb1494d4f8c00ec211a30601` (PSGC 3Q 2026, `medres` 1% simplification). Boundaries are NAMRIA and PSA data via OCHA COD-AB, CC BY-IGO 3.0, and are not covered by the Better Ubay MIT license; these simplified outlines are not official survey boundaries or land-area measurements.
- The municipal hall hero photograph is sourced from the Municipality of Ubay official Facebook page and used for this non-commercial community portal with credit retained; see [docs/image-credits.md](docs/image-credits.md). It is not covered by the Better Ubay MIT license.
- OpenStreetMap map data and tiles remain © OpenStreetMap contributors and subject to the Open Database License and OpenStreetMap's terms.
- Open-Meteo weather data and API remain subject to Open-Meteo's terms and attribution requirements.
- The LGU document copies in `public/documents/` (`ubay-citizens-charter.pdf` and `ubay-revenue-code-2022.pdf`) are not covered by the Better Ubay MIT license.
- Linked or quoted government documents, public records, and other third-party source material remain subject to their original publishers' terms.

Note: Currently ongoing as a side project, delays or sudden staleness of status are expected.

## Download source code

Download the latest committed source from `main` in the format that suits your workflow:

| Option | Format | Download |
| --- | --- | --- |
| Archive | `.zip` | [Download ZIP](https://github.com/yenprof/better-ubay/archive/refs/heads/main.zip) |
| Compressed archive | `.tar.gz` | [Download TAR.GZ](https://github.com/yenprof/better-ubay/archive/refs/heads/main.tar.gz) |
| Git working copy | Git | `git clone https://github.com/yenprof/better-ubay.git` |

The archive links follow the current `main` branch. A Git clone can be updated later with `git pull`.
