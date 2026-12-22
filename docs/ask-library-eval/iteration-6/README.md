# Drafter evaluation, iteration-6

- Briefs: 2. Structure and source-excerpt gates passed: 2/2.
- Critical integrity failures: 2 (in 1 briefs). Target: 0.
- Rated useful: 1/2 (50%). Target: at least 80%.
- Claims: 72 total; supported 66, minor 5, overstated 0, unsupported 1.

| Question | Tier | Claims | Sources | Gates | Critical | Useful | Score |
|---|---|---|---|---|---|---|---|
| PT03 | Limited | 39 | 10 | PASS | 0 | yes | 3 |
| SP03 | Limited | 33 | 11 | PASS | 2 | no | 3 |

## Critical failures

- **SP03**: C11 and evidenceTension: Says surveyed coaches report both MD-2 approaches. 743 p13 attributes them to other literature; Table 4 shows 92.7% of teams never use sprint interval training on MD-2.; actions[2]: Joins the 1-set minimum dose with a 10-20% velocity-loss or RPE stop as one 'minimal, autoregulated' dose. 1932 p5 gives them as separate strategies and ties the low dose to >70% 1RM and high perceived effort; the effort condition is missing.

## How this was judged (2026-12-22)

- Scope: PT03 and SP03, fresh drafts with drafter 1.5.0 (new model calls) on the 2,037-paper library.
- One fresh Opus audit per brief first gave 0 critical for both. A Codex second review objected to SP03 with 3 findings. Each was checked against the PDF pages:
  - Accepted: C11 and evidenceTension (survey misattribution, 743 p13).
  - Accepted: actions[2] (two dose strategies joined, effort condition missing, 1932 p5).
  - Rejected as critical: C13 leaves out the second post-match strategy (1864 p3). It describes the first strategy correctly, no action presents it as the only option, and it stays minor.
- Result: the bar (0 critical, both useful) is **not met**. PT03 passes at 3/5 (4/5 in iteration-5). SP03 fails (0 critical in iteration-5).
- Both briefs passed the structure and source-excerpt gates. Those gates cannot catch either SP03 error, because every quoted excerpt is real.
- Codex round 2 agreed with the SP03 record and raised 2 new PT03 points. Both were checked and rejected as critical; Codex has not agreed, and no third round was run because the overall result (not met) does not depend on them:
  - C2 (pain-free criteria for sprinting, 85.5%) follows the consensus paper's own abstract (1322 p1). Page 11 words the vote as "pain-free running was a criterion for sprinting" and adds that pain-free criteria were preferred for sprinting itself.
  - C36 and monitoring[2] (0.11 to 0.12%): the numbers are between-group differences (683 p8). C36 says so; monitoring[2] calls them a "drop" and leaves out the comparison groups. Minor, because the brief says "context, not a limit". The paper's percent units may be wrong, so the human auditor should not rely on "very small".
