# Better Ubay
-status:unplanned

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

## Status

Better Ubay is under active development. Several information directories and service records remain intentionally empty until verified civic sources are available.

## License

This repository currently uses the CC0 1.0 license; review [LICENSE](LICENSE) before reuse.
