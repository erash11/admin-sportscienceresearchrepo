# Drafter evaluation, iteration-8

- Briefs: 2. Structure and source-excerpt gates passed: 2/2.
- Critical integrity failures: 2 (in 2 briefs). Target: 0.
- Rated useful: 2/2 (100%). Target: at least 80%.
- Claims: 50 total; supported 42, minor 6, overstated 2, unsupported 0.

| Question | Tier | Claims | Sources | Gates | Critical | Useful | Score |
|---|---|---|---|---|---|---|---|
| PT03 | Limited | 18 | 9 | PASS | 1 | yes | 3 |
| SP03 | Limited | 32 | 12 | PASS | 1 | yes | 3 |

## Critical failures

- **PT03**: C16 and guardrails[2]: Presents the authors as stating there is no evidence that Nordic hamstring exercise reduces hamstring injury risk. The source sentence (p.9) is about the newly tested hip-dominant exercises, and p.2 of the same paper says NHE programs cut hamstring injury incidence by 'about 50%'. Read alone, it could lead staff to drop or devalue Nordics.
- **SP03**: C30 and actions[4]: Says training non-starters on MD+1 gave higher load 'with similar monotony and strain'. Source 1864 p5 Table 2 marks both significantly higher than MD+2 training for most variables (high-speed running strain 609.4 vs 385.2), and p6 links this to possible residual fatigue. Hides a cost of the MD+1 option. Raised to critical in arbitration; the Opus auditor rated it overstated, not critical, because the authors' own summary uses these words.

## What this test shows (2026-12-22)

- Scope: SP03 and PT03, drafter 1.7.0. The other 10 questions were not rerun.
- Drafter 1.7.0: a third call compares each summary statement with its own claims and restores lost limits; at most 5 actions; code adds the clinician guardrail to every brief that is not a Coverage Gap.
- The check did its job: no critical error came from a summary sentence that dropped a limit its claim holds (iteration-7 had 2). SP03 went from 8 actions to 5.
- The bar is still **not met**. Both critical errors sit in the claims: the claim repeats one sentence of a paper and misses another part of the same paper (a results table, an earlier page) that changes its meaning. The statement check cannot see that, because it trusts the claims.
- Judging: one blind Opus audit per brief, plus one Codex review of both that did not check every sentence. PT03 C16 was found by the Opus audit and confirmed on source 486 pages 2 and 9. SP03 C30 was rated overstated, not critical, by the Opus audit and raised to critical after a check of source 1864 pages 5 and 6.
- Codex raised 3 other critical findings; rejected. The D-2 sprint wording (SP03 C7, PT03 C12) follows the abstract of source 212, which itself reports injuries when exposures were at D-3 or earlier. The asymmetry wording (PT03 C17) follows the conclusion of source 425. Both are still worth a tighter wording.
- These briefs came from saved 1.7.0 critic drafts plus the statement check. The check's prompt and the fixed clinician guardrail changed after the briefs were made, so the final 1.7.0 code has not produced a graded brief. Those changes do not touch the claims, where both errors are.
- Code review: Codex used all 10 rounds without an approval; the points were fixed or answered. Gemini (agy-review) then approved the final code in round 2.
