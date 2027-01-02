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

## Repository map

```mermaid
flowchart TD

subgraph group_civic_portal["Civic portal"]
  node_home_page["Home page<br/>[Home.tsx]"]
  node_site_navigation["Site navigation<br/>[Header.tsx]"]
  node_site_search["Site search<br/>[SearchBox.tsx]"]
  node_service_directory["Service directory<br/>[services.tsx]"]
  node_government_directory["Government directory<br/>[government.tsx]"]
end

subgraph group_published_information["Published information"]
  node_browser_data_loaders["Browser data loaders"]
  node_publication_filters["Publication filters<br/>[publishFilter.ts]"]
  node_data_schemas["Data schemas<br/>[schemas.ts]"]
  node_office_data["Office data<br/>[offices.ts]"]
  node_service_data["Service data<br/>[services.ts]"]
  node_emergency_contacts["Emergency contacts"]
end

subgraph group_local_guidance["Local guidance"]
  node_service_details["Service details<br/>[service-detail.tsx]"]
  node_office_details["Office details<br/>[office-detail.tsx]"]
  node_emergency_information["Emergency information<br/>[emergency.tsx]"]
  node_barangay_details["Barangay details"]
end

subgraph group_maps_and_context["Maps and context"]
  node_civic_map["Civic map<br/>[CivicMap.tsx]"]
  node_barangay_map["Barangay map<br/>[BarangayMap.tsx]"]
  node_barangay_boundaries["Barangay boundaries"]
end

node_ubay_residents(("Ubay residents"))

node_ubay_residents -->|"browses civic information"| node_home_page
node_home_page -.->|"navigates pages"| node_site_navigation
node_home_page -->|"shows local map"| node_civic_map
node_home_page -->|"searches information"| node_site_search
node_site_navigation -.->|"opens services"| node_service_directory
node_site_navigation -.->|"opens government directory"| node_government_directory
node_site_navigation -.->|"opens emergency guidance"| node_emergency_information
node_site_search -->|"loads search data"| node_browser_data_loaders
node_service_directory -->|"loads services"| node_service_data
node_service_directory -->|"loads offices"| node_office_data
node_government_directory -->|"loads services"| node_service_data
node_government_directory -->|"loads offices"| node_office_data
node_government_directory -->|"loads officials"| node_browser_data_loaders
node_browser_data_loaders -->|"filters published data"| node_publication_filters
node_browser_data_loaders -->|"validates records"| node_data_schemas
node_browser_data_loaders -->|"supplies emergency contacts"| node_emergency_contacts
node_service_data -->|"validates service data"| node_data_schemas
node_service_data -->|"filters listings"| node_publication_filters
node_office_data -->|"validates office data"| node_data_schemas
node_service_details -->|"loads service details"| node_service_data
node_service_details -->|"loads associated office"| node_office_data
node_service_details -->|"loads sources"| node_browser_data_loaders
node_office_details -->|"loads office details"| node_office_data
node_office_details -->|"loads related services"| node_service_data
node_barangay_details -->|"loads barangay details"| node_browser_data_loaders
node_civic_map -->|"loads barangay boundaries"| node_browser_data_loaders
node_barangay_map -->|"loads barangay boundaries"| node_browser_data_loaders
node_barangay_map -->|"parses boundaries"| node_barangay_boundaries

click node_home_page "https://github.com/yenprof/better-ubay/blob/main/src/pages/Home.tsx"
click node_site_navigation "https://github.com/yenprof/better-ubay/blob/main/src/components/Header.tsx"
click node_site_search "https://github.com/yenprof/better-ubay/blob/main/src/components/SearchBox.tsx"
click node_service_directory "https://github.com/yenprof/better-ubay/blob/main/src/app/routes/services.tsx"
click node_government_directory "https://github.com/yenprof/better-ubay/blob/main/src/app/routes/government.tsx"
click node_browser_data_loaders "https://github.com/yenprof/better-ubay/tree/main/src/data/browser"
click node_publication_filters "https://github.com/yenprof/better-ubay/blob/main/src/data/publishFilter.ts"
click node_data_schemas "https://github.com/yenprof/better-ubay/blob/main/src/domain/schemas.ts"
click node_office_data "https://github.com/yenprof/better-ubay/blob/main/src/data/browser/offices.ts"
click node_service_data "https://github.com/yenprof/better-ubay/blob/main/src/data/browser/services.ts"
click node_emergency_contacts "https://github.com/yenprof/better-ubay/blob/main/src/data/emergencyContacts.ts"
click node_service_details "https://github.com/yenprof/better-ubay/blob/main/src/app/routes/service-detail.tsx"
click node_office_details "https://github.com/yenprof/better-ubay/blob/main/src/app/routes/office-detail.tsx"
click node_emergency_information "https://github.com/yenprof/better-ubay/blob/main/src/app/routes/emergency.tsx"
click node_barangay_details "https://github.com/yenprof/better-ubay/blob/main/src/app/routes/barangay-detail.tsx"
click node_civic_map "https://github.com/yenprof/better-ubay/blob/main/src/components/CivicMap.tsx"
click node_barangay_map "https://github.com/yenprof/better-ubay/blob/main/src/components/BarangayMap.tsx"
click node_barangay_boundaries "https://github.com/yenprof/better-ubay/blob/main/src/domain/barangayBoundaries.ts"

classDef toneNeutral fill:#f8fafc,stroke:#334155,stroke-width:1.5px,color:#0f172a
classDef toneBlue fill:#dbeafe,stroke:#2563eb,stroke-width:1.5px,color:#172554
classDef toneAmber fill:#fef3c7,stroke:#d97706,stroke-width:1.5px,color:#78350f
classDef toneMint fill:#dcfce7,stroke:#16a34a,stroke-width:1.5px,color:#14532d
classDef toneRose fill:#ffe4e6,stroke:#e11d48,stroke-width:1.5px,color:#881337
classDef toneIndigo fill:#e0e7ff,stroke:#4f46e5,stroke-width:1.5px,color:#312e81
classDef toneTeal fill:#ccfbf1,stroke:#0f766e,stroke-width:1.5px,color:#134e4a
class node_home_page,node_site_navigation,node_site_search,node_service_directory,node_government_directory toneBlue
class node_browser_data_loaders,node_publication_filters,node_data_schemas,node_office_data,node_service_data,node_emergency_contacts toneAmber
class node_service_details,node_office_details,node_emergency_information,node_barangay_details toneMint
class node_civic_map,node_barangay_map,node_barangay_boundaries toneRose
class node_ubay_residents toneIndigo
```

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
