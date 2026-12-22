# Drafter evaluation, iteration-7

- Briefs: 1. Structure and source-excerpt gates passed: 1/1.
- Critical integrity failures: 3 (in 1 briefs). Target: 0.
- Rated useful: 0/1 (0%). Target: at least 80%.
- Claims: 38 total; supported 37, minor 0, overstated 0, unsupported 1.

| Question | Tier | Claims | Sources | Gates | Critical | Useful | Score |
|---|---|---|---|---|---|---|---|
| SP03 | Limited | 38 | 12 | PASS | 3 | no | 3 |

## Critical failures

- **SP03**: bottomLine: Keeps demanding hamstring and high-speed work off the two days after a match with no limit to high-minute players. The survey covered only players with more match involvement (743 p4). Could hold back compensatory work for non-starters.; actions[3] and evidenceTension: Gives 48-72 h recovery for high-speed running in general. 1932 p4 limits it to repeated all-out efforts; claim C2 keeps that condition, the statements drop it.; C37 and guardrails[0]: Says the ACL case used partial team sessions. The player had not reached that phase (396 p2).

## What this test shows (2026-12-22)

- Scope: SP03 only, a fresh draft with drafter 1.6.0. PT03 and the other 10 questions were not rerun under 1.6.0.
- Drafter 1.6.0: rules to keep survey results apart from cited literature and separate doses apart; the critic now gets whole pages (it was cut at 9,000 characters a page). Codex approved the code in round 4.
- Both iteration-6 errors are gone. Three new critical errors took their place, so the bar is **not met**.
- Judging: the Opus audit found 0 critical, 1 overstated and 8 minor issues. A Codex review, which did not see it, found the first two critical failures. Each was checked against the PDF pages. C37 was raised from overstated to unsupported because the paper says the player had not reached that phase.
- Pattern: in 2 of the 3, the claim holds the source's condition and the summary sentence drops it. More prompt rules are unlikely to fix that (iteration 2 got worse after rule changes). A separate check of each statement against its own claims targets it.
- Side effect: 8 actions (656 words), against 5 (564 words) in iteration-6 and a rule of 2 to 5. The separate-dose rule split strength into 5 options.
- An earlier 1.6.0 draft was discarded unread because a rule was reworded after it ran.
