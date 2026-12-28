# Design references — DESIGN 1

Checked 2026-12-27. References inform principles only; no page text, code,
layout, images, or branding are copied. The logo palette comes from the
user-supplied Better Ubay assets, not these references.

The browser renderer opened GOV.UK but returned `ERR_FAILED` for USA.gov, the
National Museum, and USWDS. Their text was readable through page fetches, so
the notes below are limited to retrieved content and component examples, not
unseen visual details.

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

### USA.gov

- URL: https://www.usa.gov/
- Observed: The text view presents a short “How do I…” task group before an
  all-topics-and-services directory.
- Principle: Offer a small set of direct task entry points alongside a
  complete browse path.
- Why it suits Ubay: It supports both residents who know their task and those
  who need to explore.
- Rejected: U.S.-specific topics, labels, and visual identity.
- License/use: No content or assets reused; source-specific terms were not
  checked because the reference is informational only.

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
