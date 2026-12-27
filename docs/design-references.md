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
