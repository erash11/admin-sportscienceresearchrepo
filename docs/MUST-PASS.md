# Must-pass table: Evidence Library + Ask the Library

Look-back table, first run 2026-12-12 against what exists. Memo: `docs/MEMO.md`.
A row passes only when its check proves it.

| # | It must... | Check | Launch-blocking bar | Result 2026-12-12 |
|---|---|---|---|---|
| 1 | Publish only audited library records | `npm run audit` | Any audit fails | **PASS** (2,012 papers, IDs to 2044) |
| 2 | Load the current library on the public site | open https://erash11.github.io/admin-sportscienceresearchrepo/ | Site down or old data | **PASS** for load (HTTP 200, right title). Data date not checked |
| 3 | Back every brief claim with text found in the source PDF; drop any claim it cannot find | `docs/ask-library-eval/` (stress questions, Opus audit) | Any critical integrity failure | **PARTIAL** 2026-12-14: PASS for the 2 failed questions (iteration-5, drafter 1.4.0): PT03 and SP03 0 critical, 58/58 claims verified. The other 10 were not rerun under 1.4.0 (no saved drafts; a rerun costs ~20 Opus calls). Was FAIL 2026-12-12 (iteration-4: 3 critical in 2 briefs) |
| 4 | Give a Coverage Gap, not model knowledge, when the library has too little | a stress question with no library coverage | A brief with a direction and no library source | **NOT CHECKED** (gate is in code; no test question aims at it) |
| 5 | Be readable in about two minutes: bottom line, tier and actions first | time one brief; count claims in the first view | First view needs more than 2 minutes | **FAIL** (briefs have 22-39 claims; eval "known limitations") |
| 6 | Refuse athlete names or medical details in the question | a request with a fake athlete name | Brief built with the name kept | **NOT CHECKED** |
| 7 | Run the pilot from the Mac | `npm run pilot:start` | Pilot steps need Windows | **PASS** 2026-12-14: `pilot:start` is now a Node script; `START-ASK-THE-LIBRARY.command` started the prototype on the Mac (page served at localhost:5173). Was FAIL (PowerShell only) |
| 8 | Prove value with real staff | pilot scorecard (`npm run pilot:score`) | Below the contract bar (7 of 9 useful, 2 reuse, 1 decision) | **FAIL**: pilot not run (no staff named) |
| 9 | Label a brief built on an old or partial library | brief header shows the library date | A brief that looks current when it is not | **NOT CHECKED** |
