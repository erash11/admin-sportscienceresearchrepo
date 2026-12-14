# Drafter evaluation, iteration-5 (2026-12-14)

Scope: only the 2 questions that had critical failures in iteration-4 (PT03, SP03).
Briefs were re-finalized with drafter 1.4.0 from the saved Opus composer and critic drafts
(`--from-draft <critic.txt> --no-critic`), so no new model calls were made for drafting.
Each brief had one fresh Opus 5.5 claim audit that read the original PDF pages.

| Question | Tier | Claims kept | Sources | Gates | Critical | Minor | Useful | Score |
|---|---|---|---|---|---|---|---|---|
| PT03 | Limited | 23/23 | 8 | PASS | 0 | 5 | yes | 4 |
| SP03 | Limited | 35/35 | 13 | PASS | 0 | 9 | yes | 4 |

## What changed

- Drafter 1.3.0 removed whole statements that rested on a removed claim (fixes the iteration-4
  critical failures). But it cut most actions, because excerpts from two-column papers
  (library 212, 473, 1864, 1322) failed verification.
- Cause: the page readers labelled their second extraction "raw" but passed no flag. Drafter
  1.4.0 and `pilot:audit-source` now check layout, default and `pdftotext -raw` text, each one
  separately. All 58 claims now verify, and PT03 keeps 4 actions, SP03 keeps 5.

## Minor issues worth a drafter rule later

- Wording firmer than the source ("is still needed" for "may be needed"; action titles that read as
  instructions where the source says "may").
- Advice not in the sources and not labeled as professional judgment (SP03 monitoring 0 and 2).
- An Evidence Tension that compares two different measures (fixed speed bands vs 95% of each
  player's top speed).
