# Better Ubay feature prompts
Run one prompt per new chat: "Read docs/feature-prompts.md. Follow BASE and
run P1." These are approved feature tasks, not parked DESIGN work.

## BASE (applies to every prompt)
- Follow AGENTS.md. Do only the named prompt.
- Data: copy names exactly from the source. Never guess, complete, reorder
  words or "correct" them. Unknown = null. List conflicts instead of fixing.
- New records are draft, reviewedBy and lastReviewed null. Only I publish.
- Never publish personal phones, emails, addresses or birth dates.
- Copy: short plain sentences about what the resident can do. No slogans, no
  "seamless", "empower", "vibrant", "your gateway", no filler paragraphs.
- UI: reuse existing tokens and components. No new library, gradient blobs,
  emoji icons, fake numbers, stock or AI images, or rows of identical cards.
- Empty state: one honest sentence and one useful link.
- English and /ceb; Cebuano stays unreviewed.
- Plan in 5 lines, wait, build, run all checks, report unverified items,
  update docs/PROGRESS.md and STATUS.md, stop. No push.

## P1 Municipal officials
Draft officials. Source given by maintainer: https://dilgbohol.com/LGUs
(open it; if names are not visible, say so).
- Mayor: Reyes, Violeta Diangco
- Vice Mayor: Reyes, Constantino Henson
- SB Member: Fuentes, Kim Geronimo Boyles
- SB Member: Delima, Daniel II Rodriguez
- SB Member: Entero, Vincent Maximillian Tulang
- SB Member: Gavas, Facundo Jr Dela Peña
- SB Member: Tanjay, Efren Sumalinog
- SB Member: Besas, Isidore Gaciola
- SB Member: Revilla, Glaiza Mae Atuel
- SB Member: Atup, Galicano Escolano
Term dates stay null unless a source states them. Note whether the source
lists ex officio members; do not add any yourself.

## P2 Offices and departments
From https://www.lguubay.com/ARTA_CC_20240906.pdf draft one record per
office: name, main services, office contact only if printed, PDF page. No
staff names. The cover says "Revised 2023"; record that.

## P3 Barangay officials
Read the spreadsheet(s) in C:\Users\catch\Downloads\barangay officials-ubay
Reference: https://dilg.gov.ph/barangay-officials-directory
- First report sheets, columns, row count and barangays found. Wait.
- Import only barangay, position, name and term. Drop all other columns. Do
  not copy the spreadsheet into the repository.
- Check: 44 barangays match PSA; report duplicates, vacancies, gaps.
- Elections moved to November 2028 (RA 12326): officials elected in 2023 are
  in holdover. Keep the term text from the file; do not invent an end date.

## P4 Barangay facts and statistics
44 barangays with PSGC code and 2024 population from
https://psa.gov.ph/classification/psgc/barangays/0701246000 (ask for the file
if unreadable). Statistics: population, barangay count, income class, each
with source and year. No land area (sources disagree). Link officials from
P3 on each barangay page.

## P5 Search suggestions
Suggest published services, offices, officials, barangays, news, tourism and
pages as the user types: grouped, max 8, built at build time. Accessible
combobox (arrows, Enter, Escape, result count). Enter opens /search.

## P6 Homepage: statistics and barangays
Below search and services: up to 4 sourced figures, then a compact barangay
preview with "See all 44" (show the count only if 44 are published).

## P7 Homepage: news
Latest 3 published notices with date and source link.

## P8 Tourism
Plan the record type and /tourism page first. Homepage shows up to 3 places.
https://www.ubaybohol.site/tourism is a lead only; confirm each place with a
second source. Photos need permission and credit.

## P9 Anti-slop review (report only)
Screenshot at 360 and 1280 px. Report: generic or repeated wording, sections
with no real content, identical card grids, needless decoration, weak
hierarchy, unsourced claims, accessibility faults. Rank by severity. Edit
only what I approve.
