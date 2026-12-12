# MEMO: Evidence Library + Ask the Library

Look-back memo (BUILD-PROCESS.md, "A project built before this process"). Written 2026-12-12
from the product contract, the ADRs, the roadmap and STATUS. Lines marked **OPEN** wait for
Eric on the Decision Desk.

| Line | What goes in |
|---|---|
| What it is | A public, audited library of sport-science papers (live site), plus Ask the Library: a staff member asks a practical question and gets a short, source-checked Decision Brief from that library only. |
| Who it is for | **OPEN.** The first named staff member who will ask real questions. The contract asks for 3 staff from 2+ disciplines; Eric is the pilot lead (answered 2026-10-31). |
| What it is NOT | Not a chatbot. No web search. No athlete names or medical records. No diagnosis, treatment or clearance calls. Not Baylor policy. Not a staff-performance measure. (`docs/ask-the-library-product-contract.md`, V1 non-goals.) |
| Done looks like | A staff member sends a real question and, within a day, reads a brief in about two minutes that a human checked against the papers, and uses it in a real decision. Pilot bar: 9 questions, 7+ useful, 2+ would use again, 1+ informs a decision, 0 open critical failures. |
| Smallest proof | Concierge pilot (ADR 0010): Eric takes the question, runs `npm run pilot:draft` on the Mac, checks the claims, sends the brief. No app, no sign-in. Time box: 2 weeks, 3 staff, 9 questions. |
| Features | Build: the brief drafter (done), claim checks (done), a shorter Operational View (to do), a Mac pilot path (to do). Plug in or skip: Baylor sign-in, storage, hosting, Reviewed Brief workflow, Reuse Match: all deferred until the pilot passes. |

Glossary: `CONTEXT.md` (already holds the domain words). ADRs: `docs/adr/0001-0011`.
Must-pass table: `docs/MUST-PASS.md`.
