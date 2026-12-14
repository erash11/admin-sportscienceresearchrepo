# STATUS archive 2026 Q4

## Moved from Current state 2026-12-14
- 2026-11-04: startup only: the wrong-PDF open question marked ANSWERED (Decision Desk 2026-11-02-ssr-pdfs). No project work.
- 2026-11-02 (Mac): wrong-PDF fetch, 14 of 24 replaced in `SourcePapers/` (old files in `SourcePapers/_wrong_2026-11-02/`); 10 need Eric. Details: `docs/pilot-screening/wrong-pdf-fetch-2026-11-02.md`.
- 2026-10-31: decision audit recorded Eric's answers under `## Open questions` (`8711725`). Row stays archived: only the answers were written, no project work.
- 2026-10-30 (Mac): open questions tidied by the startup audit (duplicate DOI line removed; Batch 99 gate item starts with RESOLVED so `/startup` hides it). No paper work today.
- 2026-10-29 (Mac): PR #31 MERGED (`b2b939a`, Eric's go-ahead; 2020 creatine kept INCLUDE). Batch 133-139: 24 new open-access
  papers from a Europe PMC search (OA, 2025-09 to 2026-10, SR/MA/RCT/guideline): IDs 2001-2024, all INCLUDE.
  Haiku 5.5 draft, Opus 5.5 claim audit (22 CORRECTED, 1 VERIFIED, 1 DECISION_CHANGED: creatine/kidney paper
  EXCLUDE (c) -> INCLUDE). 18 spot checks, 5 scope calls in `docs/pilot-screening/batches-133-139-review.md`.
  Concussion review 10.1136/bjsports-2025-109915 confirmed new (cites Eliason 2023 as its ref 13).
  `papers.json` = 1,992 rows, max ID 2024, 0 staged candidates. `npm run audit` passes. Next unused ID: **2025**.
  **Download route that works:** the public PMC open-data bucket, plain HTTPS, no bot check:
  `https://pmc-oa-opendata.s3.amazonaws.com/?list-type=2&prefix=<PMCID>.` lists files; take
  `<PMCID>.<ver>/<PMCID>.<ver>.pdf` (not `*_ESM.pdf` or `Data_Sheet_*.PDF`, which are supplements). Replaces the
  Chrome download steps. Europe PMC `?pdf=render` and PMC pages still 403 to curl. The "new PDFs" a closeout
  session saw at 16:43 were these 24 downloads (commit f6b7328). Handoff: `docs/handoffs/2026-10-29-batch-133-139-open-access.md`.
- 2026-10-25 (Mac): PR #30 MERGED. Zotero candidates 1995-1998 applied (published 2026-10-25, Eric's go-ahead),
  then batch 131-132: ID 1999 (Chen 2025, concussion prevention meta-analysis, Sports Medicine & Injury) and ID 2000
  (Zhu 2026, hamstring strain rehab meta-analysis, Rehabilitation & Return to Sport). Two open-access PDFs found by web
  search added to `SourcePapers/`. Haiku 5.5 draft, Opus 5.5 claim audit (both CORRECTED). Flags in
  `docs/pilot-screening/batches-131-132-review.md`. `papers.json` = 1,968 rows, max ID 2000, 0 staged candidates.
  `npm run audit` passes. Next unused ID: **2001**. NEY6YYVZ (1998) was applied with its Kruskal-Wallis vs
  F-statistic brief mismatch still unchecked against the PDF.
- 2026-10-25 (Mac): Untracked `node_modules/` (2,254 files, already in `.gitignore` but committed in
  aebf01d) and `.claude/settings.local.json` (local paths; now ignored). Files stay on disk. CI runs `npm ci`,
  so the deploy does not need them. The drafter-eval `.log` briefs stay tracked on purpose. Local
  `npm run build` fails with "Permission denied" on `node_modules/.bin/vite` (Windows-era copy, no exec
  bit); fix with `npm ci` locally when needed.
- 2026-10-13 (Mac): Library candidate step for three Zotero papers. Paper Briefs saved through the bridge:
  IHXYT82G (Stahl 2020), VVSYTGU4 (Staton 2026), H54I3EL2 (Macadam 2017). Briefs now carry the "Why it was
  promoted" text (drafter's reading, Eric to adjust). Candidates rebuilt and pass `candidate:check`. STAGED 2026-10-13 by Eric Rash
  (`docs/zotero-synthesis/zotero-publication-*.json`): IHXYT82G = 1995, VVSYTGU4 = 1996, H54I3EL2 = 1997. NOT applied
  to `papers.json`; `candidate:apply` and merge are still open. NEY6YYVZ = 1998 (staged 2026-10-13). Next unused ID after staging: **1999**.
  NEY6YYVZ (Mokha 2026, American Football joint power) is 1998, staged. Its brief has an unresolved Kruskal-Wallis
  vs F-statistic mismatch; check the PDF before merge. Zotero DOI and date were added by Eric. Five papers already in the library (IDs 667, 487, 584, 577, 585) were not re-added.
  SLIXJHBF (WKP858A4) PDF is still missing on this Mac.
- 2026-10-13 (Mac): PR #29 (batch 123-130) MERGED to master, merge commit `1c914e2`. `papers.json` = 1,962 rows, max ID 1994. Codex review approved on round 3. Staged, NOT applied: candidates 1995 (Stahl 2020), 1996 (Staton 2026), 1997 (Macadam 2017), 1998 (Mokha 2026). Next unused ID: **1999**. `npm run audit` passes on master.
- 2026-10-13 (Mac): Batch 123-130 history (branch `batch-123-staged`, now merged). Re-screen of the 72 DOI
  candidates from 2026-10-12 (Eric chose option 1). Result: 68 INCLUDE (IDs 1927-1994), 3 DEGRADED, 1 EXCLUDE.
  Pipeline: Haiku 5.5 draft, Opus 5.5 claim audit (all 72 audited; 67 CORRECTED, 3 DECISION_CHANGED, 2 VERIFIED).
  `npm run audit` passes. Published rows 1,894 -> 1,962. Next unused ID: **1995**.
  Crossref check of the 68 INCLUDE DOIs: 58 match on author and journal; 3 DOI problems (IDs 1942, 1976, 1981);
  3 citations missing a journal name (1939, 1946, 1974); rest are abbreviations. Eric must check before merge, in
  `docs/pilot-screening/batches-123-130-review.md`. Paper IDs:
  - DOI problems: 1942 (Q25, other journal's printing), 1976 (Q02, OSF preprint DOI), 1981 (Q31, arXiv vs journal). FIXED 2026-10-13 (Codex review R2): 1942 to the CSMR DOI, 1976 to the JOSPT DOI (year 2021), 1981 to the arXiv v1 DOI.
  - Codex review of PR #29 (cross-provider, 3 rounds, 2026-10-13): R1 and R2 fixed, R3 (1976 year text) fixed. Round 3 verdict APPROVED for the reviewed scope. Approval is not merge: merging still publishes records and is Eric's decision.
  - Codex review R1 fixed 2026-10-13: `scripts/haiku-batch/validate.py` accepts a Crossref-sourced DOI only with a recorded identity check (title, author, journal, same DOI). Batch 123 cache: 10 external DOIs still lack the check (Q02 and Q25 now corrected in the repo; Q31 is an arXiv DOI not printed in its PDF; Q05, Q09, Q41, Q42, Q44, Q47, Q48 need a reviewer check).
  - Printed DOI used instead of accepted one: 1951 (Q60, correction-notice DOI).
  - Decision changes: 1956 (Q11, EXCLUDE to INCLUDE, practitioner survey) and 1971 (Q29, EXCLUDE to INCLUDE, concussion review).
  - Borderline: 1958 (Q16, labelled "special communication").
  - DEGRADED: Q20 (wrong DOI cleared), Q35 and Q45 (DOI blank; Crossref suggests 10.1249/jsr.0000000000000418 for Q45, unconfirmed).
  - Handoff (addendum text, DOI failure patterns, Zotero findings): `docs/handoffs/2026-10-13-batch-123-external-doi.md`.
- 2026-10-12 (Mac): DEGRADED DOI lookup (Crossref). 72 DOIs accepted in `docs/doi-lookup/2026-10-12-accepted-dois.json`
  (doi.org confirmed 61; 11 publisher 403 or 202 kept). 1 unconfirmed (network error). 6 CHECK_BY_HAND and 11 NO_MATCH
  listed in `docs/doi-lookup/2026-10-12-degraded-doi-candidates.json`. Screening decisions NOT changed. Accepted DOIs
  still need a new screening and synthesis pass before publishing.
- 2026-10-12 (Mac): Backlog is EMPTY. `python3 scripts/haiku-batch/backlog.py` reports 0 unscreened PDFs
  (2,155 PDFs on disk, 1,732 screening decisions, 1,894 papers.json rows, max ID 1926). The "82 left" note
  below is stale: those 82 were batch 115-121, now merged. Next unused ID: **1927**.
- 2026-10-11 (Mac): Batch 122 MERGED (PR #28). Q22 is ID 1926. Next unused ID: **1927**.
  Previously staged: Q22 promoted from DEGRADED to INCLUDE
  (ID 1926, injury history and CMJ, Monitoring & Technology). Old DEGRADED entry removed from batch-13. The other 22
  files in the 23-paper set were duplicates of published or screened papers and were not added. All audits pass.
- 2026-10-11 (Mac): Batch 115-121 MERGED (PR #27, merge 2146133). IDs 1864-1925 live. Next unused ID: **1926**.
  Previously staged; 82 PDFs drafted (Haiku 5.5) and
  claim-audited (Opus 5.5). 62 INCLUDE, IDs 1864-1925; 14 EXCLUDE; 6 DEGRADED. Q03 = EXCLUDE (duplicate of ID 1068).
  All `npm run audit` gates pass. Eric must decide the flagged items in `docs/pilot-screening/batches-115-121-review.md`
  before merge (Q50 wrong PDF, Q63 200 vs 300 trials, Q65 anti-doping policy, Q39 judgment call, Q51 table conflict).
- 2026-10-10 (Mac): Batches 96-100 merged. Batch 100 (batches 107-114) landed with 76 records, IDs 1788-1863
  (Q05 was a duplicate of Q04 and is EXCLUDE). Library is 1,831 rows on master. Next unused ID: **1864**.
  All `npm run audit` gates pass. Shortlist now 72 candidates; Athlete Wellbeing has 0 candidates.
