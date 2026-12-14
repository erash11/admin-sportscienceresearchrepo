# 2026-12-14: Ask the Library: raw-text verifier, fail-closed gaps, Mac launcher

## What and why
Eric picked the staff pilot. Before the pilot, the drafter had to stop dropping good claims and the
pilot had to start on the Mac (the Windows laptop is retired). This session did steps 1 to 4 of the
STATUS plan from 2026-12-12.

## Done
1. **Quote bug.** `scripts/ask-library-draft.mjs` called its second extraction "raw" but passed no flag,
   so it was pdftotext's default mode. Two-column quotes (library 212, 473, 1864, 1322) failed and
   drafter 1.3.0 cut most actions. Now both page readers (drafter and `pilot:audit-source` in
   `scripts/ask-library-pilot.mjs`) return layout, default and `-raw` text as a list; a quote must sit
   inside one of them (`locateExcerpt` in `ask-library/drafter.mjs`, `auditDecisionBrief` in
   `ask-library/pilot-core.mjs`). Drafter 1.4.0, commit `6cfee80`.
2. **Fail-closed gaps** (agy review of `2fb3ceb`, then Codex): a non-gap draft with no claims, a lost
   recommended direction, an uncited rejected recommendation, and a verification-made Coverage Gap
   now drop their course and draft-written text. The gap wording speaks about this draft only.
3. **Iteration-5** (`docs/ask-library-eval/iteration-5/`): PT03 and SP03 re-finalized from the saved
   12-12 Opus drafts with `--from-draft <critic.txt> --no-critic` (no new model calls). 58/58 claims
   verified; one fresh Opus audit each: 0 critical, 5 and 9 minor, both useful 4/5.
4. **Mac launcher** (`a93c4e6`, `5c59914`): `scripts/start-ask-library-pilot.mjs` replaces the .ps1;
   `START-ASK-THE-LIBRARY.command` (Mac, exec bit in git) and `.cmd` (Windows) call it.
   `scripts/zotero-bridge-path.mjs` is the one Zotero bridge lookup. `node_modules` was a Windows
   copy; reinstalled with `npm ci`.

## Decisions and reasons
- Codex R7 rejected: order-based matching cannot rule out a quote joining two regions inside one
  extraction. Layout and default modes always had this risk, a chance 8-45 word match is very
  unlikely, and the named human claim auditor is the backstop. Shortcut comment above `readPage`.
- MUST-PASS row 3 is PARTIAL: only 2 of 12 questions ran under 1.4.0. The other 10 have no saved
  drafts, so a rerun costs ~20 Opus calls (open question in STATUS).

## Reviews
- Codex, drafter change: 5 rounds, round 5 APPROVED. Codex, launcher: 3 rounds, round 3 APPROVED.
- agy, `2fb3ceb`: 1 round, REVISE, both findings fixed in `6cfee80` (then covered by Codex).
- Not tested: the Windows `.cmd` launcher.

## Next (most important first)
1. Shorter Operational View (MUST-PASS row 5): `prototypes/ask-library/`, bottom line, tier and actions
   first, claims collapsed. Fixture: `docs/ask-library-eval/iteration-5/briefs/SP03.json`.
2. Run the 2-week staff pilot (participants in git-ignored `pilot-data/ask-library/private/participants.md`).
3. Optional, ask Eric first: rerun all 12 stress questions under 1.4.0.

## Suggested skills
`codex-review` for any code change; `impeccable` for the Operational View layout.
