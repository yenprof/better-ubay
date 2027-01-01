# Design references — DESIGN 1

Checked 2026-12-27. References inform principles only; no page text, code,
layout, images, or branding are copied. The logo palette comes from the
user-supplied Better Ubay assets, not these references.

## Homepage statistical overview — 2027-01-01

### Better Marikina — Marikina at a Glance

- URL: https://www.bettermarikina.org/
- Observed: The text view presents a short “Marikina at a Glance” section with four statistics; each figure has a concise category and source/year context. Visual inspection at 1280×900 shows a split welcome/search hero. At 360×800, the emergency contacts wrap across several rows and the search panel sits near the bottom of the first viewport, with popular services below.
- Principle: Keep the overview to a small set of prominent figures, with provenance visible next to each value. On mobile, make emergency access compact and keep search and a task entry in the first viewport.
- Why it suits Ubay: Residents can scan municipality-wide population, barangay count, income class, and land area without opening a separate data page, while still starting a task without scrolling past a tall hero.
- Rejected: Marikina-specific values, destinations, icons, wording, layout details, and branding. Do not copy the multi-row mobile emergency strip or let the search fall below the first screen; the shared Ubay boundary map is not borrowed from this page.
- License/use: No content, code, images, or branding reused; reference used for information hierarchy only.

GOV.UK and Better Caloocan were visually reviewed. The National Museum and
USWDS notes are based on fetched text or component guidance only.

## Government service portals

### GOV.UK

- URL: https://www.gov.uk/
- Observed: A site search and popular services precede a broader services and
  information topic directory.
- Principle: Give search and common tasks priority over the full directory.
- Why it suits Ubay: Residents should be able to start a known task quickly,
  while still having a clear route to browse.
- Rejected: UK-specific categories, wording, and GOV.UK identity.
- License/use: No content or assets reused; source-specific terms were not
  checked because the reference is informational only.

### Better Caloocan

- URL: https://www.bettercaloocan.org/
- Observed: At 1280×900, a credited full-bleed local photo frames a welcome
  message and a translucent service-search panel. At 360×800, the intro and
  two actions stack ahead of search, which starts near the bottom of the
  viewport.
- Principle: A credited local photo can give a civic portal a sense of place,
  but the crop and copy should stay compact so search remains an early task.
- Why it suits Ubay: The existing credited municipal-hall photo can provide
  Ubay identity without adding an unverified image or another signature
  treatment.
- Rejected: Caloocan-specific content, palette, typography, full-bleed
  treatment, translucent panel, layout, and service examples; keep the Ubay
  photo modest and do not let it push search down.
- License/use: No content, code, images, or branding reused; reference used
  for visual hierarchy only.

## Cultural / editorial reference

### National Museum of the Philippines

- URL: https://www.nationalmuseum.gov.ph/
- Observed: The text view surfaces exhibitions, collections, and news/events.
- Principle: Keep editorial updates distinct from core task navigation.
- Why it suits Ubay: Verified notices can have a clear secondary place without
  displacing search or services.
- Rejected: Exhibition-style image banners or carousel treatment; this portal
  has no approved local photo set and must stay task-first.
- License/use: No images, copy, or other assets reused; publisher terms were
  not checked.

## Mobile interaction pattern

### U.S. Web Design System — Search

- URL: https://designsystem.digital.gov/components/search/
- Observed: The component documentation shows a search form with an explicit
  accessible label, search role, input, visible submit button, size variants,
  and localized Spanish labels.
- Principle: Keep search operable and clearly named; do not make a tiny icon or
  placeholder the only way to find it.
- Why it suits Ubay: Search is a primary homepage task and the interface
  supports English and Cebuano.
- Rejected: Copying USWDS styling, code, icons, or language choices; adapt only
  the accessible interaction pattern.
- License/use: No code or assets reused; no license dependency.

## Not used

BetterGov.ph returned a JavaScript shell in the text fetch and did not load in
the browser renderer, so no design claims are made about it. Provide a
screenshot if it should be considered as a visual reference.

`https://design-system.service.gov.uk/components/search/` returned 404 and is
excluded. This is separate from the working `https://www.gov.uk/` homepage
shown above. The USWDS search component is the usable mobile interaction
reference.

## DESIGN 4 — Services and service detail

Checked 2026-12-28. Notes are based on fetched page content and guidance, not
on unobserved visual details. Principles only; no code, copy, images, or
branding are reused.

### Government service directories

#### GOV.UK — Benefits topics

- URL: https://www.gov.uk/browse/benefits
- Observed: The directory presents most-viewed links before grouped topics;
  topic links include short explanatory summaries.
- Principle: Help people recognize the right task using a clear title and
  concise context, while ordering direct tasks before broad browsing.
- Why it suits Ubay: Residents may know what they need without knowing the
  formal name of a municipal service.
- Rejected: UK-specific group names, service claims, and popularity ordering
  without Ubay usage evidence.
- License/use: No content or assets reused; terms were not checked.

#### NHS service manual — Hub page

- URL: https://service-manual.nhs.uk/design-system/patterns/hub-page
- Observed: The guidance describes grouping related links, prioritizing primary
  groups, and using a plain list or mini-hub when a site is small.
- Principle: Match navigation complexity to the size of the real directory;
  do not add card grids just to fill space.
- Why it suits Ubay: There are currently no published service records, so the
  future directory must remain useful without fabricated examples.
- Rejected: NHS-specific content, card markup, styles, and any implied service
  ranking.
- License/use: No code or assets reused; terms were not checked.

### Editorial / cultural reference

#### National Museum of the Philippines

- URL: https://www.nationalmuseum.gov.ph/
- Observed: The page separates exhibition/collection discovery from a distinct
  News & Events section.
- Principle: Keep editorial updates visually and structurally separate from
  the core service-finding task.
- Why it suits Ubay: Notices should not compete with service instructions when
  residents come to complete a task.
- Rejected: Exhibition banners, image-led editorial treatments, and any
  cultural or civic facts from the reference.
- License/use: No copy or assets reused; publisher terms were not checked.

### Mobile / search-discovery patterns

#### U.S. Web Design System — Search

- URL: https://designsystem.digital.gov/components/search/
- Observed: Guidance calls for an accessible label, a real submit button,
  visible search terms, and enough input width for longer localized queries.
- Principle: Keep search operable and readable on narrow screens and across
  languages.
- Why it suits Ubay: Existing site search serves the whole portal; service
  browsing should complement it rather than add a duplicate search without a
  clear need.
- Rejected: USWDS-specific markup, styling, icons, and duplicate search controls.
- License/use: No code or assets reused; no dependency added.

#### UX4G — Search & Discovery

- URL: https://www.ux4g.gov.in/patterns/search-discovery
- Observed: The guidance describes category browsing, no-results recovery,
  service detail, and a clear next action; it specifies keyboard/screen-reader
  access and descriptive links.
- Principle: Make the path from browsing to understanding a service clear, and
  give empty states a useful next step.
- Why it suits Ubay: The existing service directory already filters by category
  and has correction-oriented empty states; these should remain accessible.
- Rejected: Booking flows, government transactions, styles, and India-specific
  content not supported by this portal.
- License/use: No code or assets reused; terms were not checked.

### Combined direction

Keep the current routes, data model, and search behavior. Style the directory
as a restrained, semantic list of descriptive service links with category
filters that remain keyboard-operable and tap-friendly. Keep the detail page
task-first: service title and category, requirements/cost/steps, then office,
sources, review metadata, and corrections. Preserve “Not yet verified” for
missing fields and the existing empty state while service content is absent.

## DESIGN 3 revision — supplied screenshots and motion reference

Reviewed 2026-12-27. The first three entries were supplied as screenshots;
observations are limited to what those images show. Better San Fernando was
also inspected in the browser. Principles only; no code, copy, assets, logos,
or civic facts are reused.

### Better Kabugao

- URL: https://betterkabugao.org/
- Observed: Full-width local landscape photo, a dark overlay, left-aligned
  heading, and a prominent search field.
- Principle: Let a locally relevant photograph frame the primary task while
  keeping heading and search high contrast.
- Why it suits Ubay: The municipal hall is a recognizable place, and the
  portal's main job remains finding information.
- Rejected: Kabugao-specific branding, wording, 21-barangay statistic, and
  landscape image.

### Better Caloocan

- URL: https://bettercaloocan.org/
- Observed: A city photo behind the hero, a service search panel, and
  popular-service links immediately below the input.
- Principle: Place source-backed service shortcuts directly after search.
- Why it suits Ubay: Residents can continue into a verified guide without
  searching again.
- Rejected: Caloocan-specific labels, unverified service examples, and the
  dark glass-like search panel.

### Better Villasis

- URL: https://bettervillasis.vercel.app/
- Observed: Split hero copy/search, an emergency ticker, and displayed
  weather, date, and currency figures.
- Principle: Keep search and emergency access prominent.
- Why it suits Ubay: Both are practical resident tasks.
- Rejected: The looping ticker, unverified or time-sensitive figures, Villasis
  branding, and its layout.

### Better San Fernando — motion only

- URL: https://bettersanfernando.pages.dev/
- Observed: Hover color transitions, a short card lift, and a brief image
  scale on hover; no entrance animation was active in the inspected view.
- Principle: Use restrained, finite transform/opacity feedback rather than
  continuous decoration.
- Why it suits Ubay: Motion stays subordinate to the information residents
  need, and the emergency number remains still.
- Rejected: Its layout, colors, content, and branding. The animation brief
  here is implemented from the user's requirements, not copied from the page.

## DESIGN 5 — Remaining pages

Checked 2026-12-28. Reused the previously reviewed patterns below; no wording,
code, images, or branding were copied.

### GOV.UK — Benefits topics

- URL: https://www.gov.uk/browse/benefits
- Principle: Keep task links descriptive and do not imply destinations that
  do not exist.
- Why it suits Ubay: Detail pages need a clear return path, while notice
  topics must not masquerade as links to unrelated information.
- Rejected: UK-specific categories, labels, and unsupported popularity order.

### NHS service manual — Hub page

- URL: https://service-manual.nhs.uk/design-system/patterns/hub-page
- Principle: Match link grouping to the size and evidence available.
- Why it suits Ubay: Empty directories remain honest and their correction
  action should be easy to reach.
- Rejected: NHS-specific markup, copy, and card styling.

### National Museum of the Philippines

- URL: https://www.nationalmuseum.gov.ph/
- Principle: Keep editorial updates distinct from core task navigation.
- Why it suits Ubay: Public notices should not appear to be service or
  government-directory links.
- Rejected: Exhibition banners, image-led editorial treatments, and copied
  civic or cultural content.

### UX4G — Search & Discovery

- URL: https://www.ux4g.gov.in/patterns/search-discovery
- Principle: Make the next action and empty-state recovery clear and
  keyboard-accessible.
- Why it suits Ubay: A correction link is useful only when residents can find
  it quickly, especially on a small screen.
- Rejected: Booking flows, government transactions, and India-specific
  content.

## Officials roster layout — 2026-12-28

The two municipal examples were inspected in the browser; the notes below
record information hierarchy only. No names, images, wording, code, or styles
were reused.

### Better San Fernando — officials

- URL: https://bettersanfernando.pages.dev/government/officials
- Observed: The page separates city leadership from councilors; official cards
  show a role, name, portrait, and outbound profile link. Its separate
  election-history table is organized by year, mayor, and vice mayor, with
  source links.
- Principle: Make current roles easy to scan and keep sourced history in a
  separate year-based table.
- Why it suits Ubay: Published Ubay records include Mayor, Vice Mayor, and SB
  Member positions that can be grouped without inventing role data. The
  separate history pattern may suit Ubay after its historical list is supplied
  and verified.
- Rejected: Profile cards, portraits, and profile links for now. Do not copy
  San Fernando's names or party labels; no Ubay historical entries are added
  until the user supplies a source-backed list.

### Better Las Piñas — government

- URL: https://betterlaspinas.org/government
- Observed: Content is grouped under Executive Branch and Legislative Branch,
  with role and name visible for each person. The legislative section uses a
  compact grid and lists committees when available.
- Principle: Separate executive and legislative roles while keeping the
  person’s name and role together.
- Why it suits Ubay: The existing positions distinguish Mayor, Vice Mayor,
  and SB Member, allowing a text-only roster grouped by verified position.
- Rejected: Profile cards, images, committee claims, office contacts, and
  Las Piñas-specific facts; none are part of the Ubay official records.

### GOV.UK — departments and public bodies

- URL: https://www.gov.uk/government/organisations
- Observed: Departments organize related bodies beneath clear text headings.
- Principle: Use headings to make a long directory navigable instead of
  repeating a single undifferentiated grid.
- Why it suits Ubay: Position groups help residents scan nine published
  officials without adding decorative imagery.
- Rejected: UK-specific department taxonomy, wording, and ordering.

### USA.gov — agency index (considered, not selected)

- URL: https://www.usa.gov/agency-index
- Observed: The index organizes federal agencies alphabetically and points to
  contact details.
- Principle: Alphabetical navigation works when users know an agency name.
- Why it does not suit this roster: Ubay's officials are a small set with
  verified positions, so position grouping is more useful than A–Z navigation.
- Rejected: Federal agencies, A–Z navigation, and U.S.-specific content.

### National Museum of the Philippines — editorial reference

- URL: https://www.nationalmuseum.gov.ph/
- Observed: Collections/exhibitions and News & Events have distinct sections.
- Principle: Keep editorial or historical material separate from current
  directory entries.
- Why it suits Ubay: Any future historical officials content should not be
  mixed into the current roster.
- Rejected: Exhibition banners, image-led editorial treatments, and museum
  content.

### U.S. Web Design System — responsive layout grid

- URL: https://designsystem.digital.gov/utilities/layout-grid/
- Observed: The guidance describes mobile-first columns that stack at narrow
  widths and divide into columns at larger breakpoints.
- Principle: Keep roster rows readable on a phone, then use available width
  for aligned details on desktop.
- Why it suits Ubay: The official list must remain readable at 360 px and
  should not become a dense grid of miniature cards.
- Rejected: USWDS classes, Sass, grid-specific code, and visual styling.

### Combined direction

Group the published roster by its existing position values, put names and
verification/term/source details in text-only list rows, and keep mobile rows
stacked. Preserve the current `/government` route, office links, empty-state
behavior, source links, and review metadata. Do not add portraits, profile
links, or committee assignments. Keep a historical mayor/vice-mayor lineup
separate and defer its content until the user supplies source-backed records.

## Footer contributions and correction contact — 2027-01-01

Task: Add a code-contribution action, maintainer correction email, source
provenance note, and current-year copyright/license information to the footer.
References inform principles only; no wording, code, icons, layouts, or
branding are copied.

### Better Marikina — footer

- URL: https://www.bettermarikina.org/
- Observed (2027-01-01): The rendered page tree groups volunteer/contribution links and
  displays a copyright and public-information source note.
- Principle: Make code contribution distinct from resident-facing service
  navigation, and state source/copyright information in the footer.
- Why it suits Ubay: The project welcomes code contributions while residents
  also need clear source and verification expectations.
- Rejected: Its wording, visual layout, branding, and its blanket claim that
  all public information comes from official government portals; Ubay also
  lists unverified and community-supplied records.

### Better Naguilian — footer

- URL: https://betternaguilianlu.vercel.app/
- Observed (2027-01-01): The rendered page tree exposes a direct code-contribution link,
  municipal contact details, and an Explore link group.
- Principle: Keep community contribution and contact actions easy to find
  without mixing them into core service links.
- Why it suits Ubay: Residents can reach correction contact while developers
  can find the repository from the same persistent footer.
- Rejected: The exact CTA wording, municipal address/phone, page structure,
  and Naguilian-specific content.

### GOV.UK — footer component

- URL: https://design-system.service.gov.uk/components/footer/
- Observed (2027-01-01): The component guidance separates copyright and reuse/license
  information and allows a footer without additional links.
- Principle: State who owns the project code and clarify license scope.
- Why it suits Ubay: The MIT notice should apply to Better Ubay's code without
  implying that third-party maps, photos, or LGU documents share that license.
- Rejected: Crown branding, Open Government Licence wording, and GOV.UK styles.

### National Museum of the Philippines — editorial reference

- URL: https://www.nationalmuseum.gov.ph/
- Observed (2027-01-01): The fetched page distinguishes collections/exhibitions from its
  News & Events section.
- Principle: Keep editorial destinations separate from functional and
  accountability links.
- Why it suits Ubay: News should remain distinct from corrections, sources,
  and service navigation in the footer.
- Rejected: Exhibition imagery, museum content, and image-led styling.

### U.S. Web Design System — footer component / mobile pattern

- URL: https://designsystem.digital.gov/components/footer/
- Observed (2027-01-01): Guidance provides big, medium, and slim footer variants with
  responsive grid columns and visible contact links.
- Principle: Scale footer density to the amount of information and keep
  contact links usable at narrow widths.
- Why it suits Ubay: The footer combines source, contact, contribution, and
  license details, so legal text can wrap while link targets stay easy to tap.
- Rejected: US agency branding, placeholder addresses, social icons, and
  USWDS-specific markup/styles.

### Combined direction

Retain Better Ubay's existing brand and footer link groups. Use a short
source-aware disclaimer, an email correction link, a GitHub contribution
link, and a separate grouped copyright/license line. Use only mail and GitHub
icons beside descriptive text links; keep them decorative to assistive
technology. On mobile, let the legal note wrap and provide at least 44 px
targets for links without introducing cards or a new visual theme.

## Municipal contact hierarchy — 2027-01-02

Task: Place municipal address and contact information beside Better Ubay's
identity, following the maintainer's green reference while retaining the
existing GitHub text link in its original place.

### Better Naguilian — maintainer-supplied footer screenshot

- URL: https://betternaguilianlu.vercel.app/
- Observed (2027-01-02 screenshot): The logo and municipality name share the
  first row; municipal address and phone appear below the introductory text.
- Principle: Keep identity and location easy to scan, then group practical
  contact details below them.
- Why it suits Ubay: Residents can identify the community portal before
  reaching the municipality's supplied contact channels.
- Rejected: Naguilian's address, phone, wording, color palette, and GitHub
  contribution button treatment.

### GOV.UK and U.S. Web Design System — footer patterns

- URLs: https://design-system.service.gov.uk/components/footer/ and
  https://designsystem.digital.gov/components/footer/
- Observed (2027-01-01; see the footer studies above): GOV.UK separates
  licensing from contact links; USWDS describes responsive footer densities
  and mobile-friendly contact links.
- Principle: Keep legal notes distinct and make contact links work at narrow
  widths.
- Why it suits Ubay: The footer retains source guidance, license details,
  correction contact, and municipal information across screen sizes.
- Rejected: Government-specific styling and branding, US placeholder content,
  and added decorative elements.

### Combined direction

Keep the mark beside the name, tagline, and municipal contact block. Add
clear separation between the address and email label, but keep the email and
Facebook links close together. Keep the current palette, correction contact,
cost note, navigation, and legal text. Retain the GitHub text link in its
existing project-information column, not as a button.
