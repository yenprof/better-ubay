# Content review workflow

The editorial policy requires periodic human review. A lightweight report keeps
the 180-day review cycle visible without automating civic changes.

## Scheduled report

`.github/workflows/freshness.yml` runs weekly (Monday 09:00 Philippine Time)
and on manual `workflow_dispatch`. It needs no database or secrets and only
reads repository content.

- **Freshness:** `node scripts/check-freshness.mjs` checks published records.
  It lists records overdue, records due within 30 days, and the next review
  date. By default it fails when a published record is overdue; due-soon entries
  are warnings. The report is also appended to the workflow step summary.
- **Document links:** `node scripts/check-document-links.mjs` checks listed
  document URLs and local file paths (draft and published records). It runs
  even if the freshness check fails.

Scheduled failures notify repository maintainers through GitHub Actions.

## Local run

```bash
npm run check:freshness
npm run check:links
```

Options for testing or planning:

```bash
node scripts/check-freshness.mjs --today 2027-06-01 --window-days 45
node scripts/check-freshness.mjs --fail-on due-soon
node scripts/check-freshness.mjs --fail-on never
```

## When a record is due

1. Open the record's `sourceIds` and re-check the civic fact against the cited
   source (or find a newer official source).
2. A human reviewer updates the content. Never auto-update `lastReviewed` or
   `reviewedBy` from a script or calendar date; only a human sets these after
   verifying.
3. Emergency numbers and fees need a second reviewer, per
   `docs/editorial-policy.md`. If a fact cannot be verified, leave it unverified
   or remove/archive the record; do not invent replacement data. Missing facts
   stay "Not yet verified".
4. For an archived or superseded record, set `status` and `supersededBy` so the
   freshness report stops flagging it as active.
5. Run `npm run validate:content`, `npm test`, and `npm run build`, then commit
   with the review note. Notices should also be reviewed against `expiresAt`.

The script only reports; it never edits files.
