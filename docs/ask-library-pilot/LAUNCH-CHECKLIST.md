# Pilot launch checklist: 9 questions

3 staff, 3 questions each, 2 weeks. Run it on the Mac. This page is the order of work. Details are in
the [runbook](pilot-lead-distribution-runbook.md). Where an older pilot page says Codex or PowerShell,
follow this page.

**ON HOLD (Eric, 2026-12-22, later the same day):** staff are hard to recruit, so the January staff pilot is on hold.
Eric tests group-level injury questions first, with the same grading rule. The go note below applies again when he restarts it.

**Go for January (Eric, 2026-12-22), with one rule: no brief goes to staff until it is graded, corrected and
has 0 critical failures.** The tool's raw drafts still fail that bar (MUST-PASS row 3,
[iteration-8](../ask-library-eval/iteration-8/README.md)), so steps 6 to 8 below are never skipped.

## Start command

```bash
cd ~/DEV/Research/SportScienceResearchRepo && git pull --rebase && npm run pilot:start
```

It opens the app in the browser. Leave the window open.

## Once, before the first question

| # | Who | Step |
|---|---|---|
| 1 | Eric | Confirm the 3 staff, from at least 2 disciplines (private list in `pilot-data/ask-library/private/`) and give each an ID: `P01`, `P02`, `P03`. |
| 2 | Eric | Send each one the [participant quick start](participant-quick-start.md) (Word copy in this folder) and agree a return time: within one day. |
| 3 | Eric | Name the claim auditor (Eric, unless someone else agrees). |

## For each of the 9 questions

| # | Who | Step |
|---|---|---|
| 1 | Staff | Gives one real question about a group, not one person. No names, no medical records. |
| 2 | Eric | Reads it for names or personal details, types it into the app, ticks the box, selects **Save question for Codex**. The file `ATL-R-*.json` lands in Downloads. |
| 3 | Eric | Tells Claude: "Draft the newest Ask the Library request in Downloads." |
| 4 | Claude | Moves the file to `pilot-data/ask-library/private/requests/`, runs `npm run pilot:draft -- <file>`, then `pilot:brief` and `pilot:audit-source` on the result. Uses the Claude subscription login, no API key. |
| 5 | Claude | Reports the tier, any library warning and any failed gate. A brief with a failed gate or a library warning is not sent. One warning is known and may be sent: `1886 of 1888 source files` (records 111 and 164 point at a file name that does not match; fix pending). |
| 6 | Claude | **Grades the draft.** One fresh Opus auditor and one Codex review, neither sees the other, both follow [AUDIT-INSTRUCTIONS](../ask-library-eval/AUDIT-INSTRUCTIONS.md). For each claim they also look in the rest of the same paper (abstract, results tables, conclusion) for anything that narrows or contradicts it: that is the error the tool still makes. Claude checks every finding on the PDF page. |
| 7 | Claude | **Corrects the brief**: narrows or removes each wrong claim and every statement that uses it, then reruns `pilot:brief` and `pilot:audit-source`. A fresh auditor checks the corrected brief. Saves the first draft, the grades and the list of changes in `private/audits/`. |
| 8 | Claude | Reports the result. A brief with an open critical failure is not sent: correct it again, or tell the staff member that the answer is late. |
| 9 | Eric | Opens the brief (**Choose finished answer file**). Checks every claim (all are under **Supporting sources**) against its excerpt, then that each statement says no more than its claims, and reads the list under **Gaps in this brief** for advice that has no source. Records the check in `private/audits/`. |
| 10 | Staff | Reads the brief and fills in the form at the bottom. On the third question, also ticks the closeout box. |
| 11 | Eric | Saves the downloaded feedback file in `private/feedback/`. |

The name check is a pattern match. It misses a first name on its own, a lowercase name, a nickname, a name
that is also a word and "the freshman who tore a knee". Step 2 is the real protection.
It can also refuse a capitalized product or method name. Retype that term in lowercase.

## After question 9

| # | Who | Step |
|---|---|---|
| 1 | Claude | Fills `private/scorecard.json` from the feedback and audits, then runs `npm run pilot:score -- pilot-data/ask-library/private/scorecard.json`. |
| 2 | Eric | Decides. Every check must pass: 14 days, 3 staff, 2+ disciplines, 9 questions, all 9 audited, 0 open critical failures, 7+ useful, 2+ would use it again, 1+ informs, confirms or changes a decision. |
