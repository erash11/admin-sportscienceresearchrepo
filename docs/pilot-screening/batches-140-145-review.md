# Batches 140-145 review

Re-screen of the 14 wrong-PDF files replaced with the correct open-access articles (14 on 2026-11-02, 2 on 2026-12-11; see `docs/pilot-screening/wrong-pdf-fetch-2026-11-02.md`). Their old identity-mismatch EXCLUDE records were removed from batches 03-99. The other 10 wrong PDFs are resolved in `docs/wrong-pdf-resolved.json`. Claude Haiku 5.5 drafted each record from the PDF text; Claude Opus 5.5 audited every claim against the source text and corrected it in place. Each screening record's `workflow` field holds the audit notes.

| | Count |
|---|---|
| INCLUDE, published as IDs 2033-2044 | 12 |
| EXCLUDE | 1 |
| DEGRADED | 1 |
| Corrected by the claim audit | 14 |
| Decision changed by the audit | 0 |
| High-priority spot checks | 11 |

## Your calls (scope and eligibility)

- **Q06** (EXCLUDE) Athlete mental health and wellbeing during the transition into elite sport - Strategies to prepare the system: (b) Opinion piece: labeled 'CURRENT OPINION', and the body argues the authors' own framework ('We propose', 'We argue', 'it is recommended') with citations as support rather than summarizing what studies found. It reports no original data and no structured review of evidence; the author contributions only say 'VP searched the...
- **Q14** (INCLUDE, ID 2034) Tackle and ball carrier demands of rugby league - A seven-year league-wide study including over 1,000,000 tack: If the cited rate of 1.6 HIAs per 1000 tackler involvements is applied to Table 3 (664 and 750 per match), the estimate would be about 1.1 to 1.2 per match, not 1.5 to 1.7; this recomputation is the auditor's, not the paper's. Text is the accepted manuscript; volume and pages are not printed. Study design (Cohort vs Cross-sec...
- **Q08** (INCLUDE, ID 2037) Dynamic loading assessment at the fifth metatarsal in elite athletes with a history of Jones fracture: Evidence is a one-page conference abstract (Orthop J Sports Med 4(7) suppl 4); the DOI belongs to the abstract supplement entry. The text cannot show whether a full-length paper with the same title exists; a reviewer may prefer the full paper if one is found.
- **Q11** (INCLUDE, ID 2040) Potential health risks of foodborne performance-enhancing drugs in competitive sports: Study design is a judgment call: the paper describes a database search, so the house rule gives Systematic Review / Meta-analysis, but it reports no search terms, screening, inclusion counts or appraisal, and its body is a narrative overview with a bibliometric count (4,647 studies, author table). A reviewer may prefer Narrat...

## Wrong PDF on disk (identity mismatch)

- None.

## DEGRADED (DOI or year not printed, or text incomplete)

- **Q09** (DEGRADED) Higher cardiovascular risk factor burden associated with cumulative concussion history and age-related differe: The article's own DOI is not printed in the text; the full text was searched again, and the only DOIs are in the reference list, including two 10.1097/HTR DOIs (references 9 and 12). All other fields are complete, so the operator may verify the DOI externally and upgrade the decision.

## High-priority spot checks

Clinically sensitive topics, decision changes, substantive corrections, or remaining concerns.

- **Q14** (INCLUDE, ID 2034) Tackle and ball carrier demands of rugby league - A seven-year league-wide study including over 1,000,000 tack
  - Audit changes: studyDesign: 'Other' -> 'Cohort Study' ('This study used a retrospective observational design' over seven seasons with repeated player-match observations; library precedent codes multi-season match-demand studies as Cohort Study); synthesisCaution: said the discussion's whole-match ranges do not match Table 1 -> they do (forwards '32 to 39 tackles and 6 to 15 ball carries' match Table 1 tackler involvements 31.5 t...
  - Concern: If the cited rate of 1.6 HIAs per 1000 tackler involvements is applied to Table 3 (664 and 750 per match), the estimate would be about 1.1 to 1.2 per match, not 1.5 to 1.7; this recomputation is the auditor's, not the paper's. Text is the accepted manuscript; volume and pages are not printed. Study design (Cohort vs Cross-sec...
- **Q02** (INCLUDE, ID 2035) Clinical outcome following concussion among college athletes with a history of prior concussion - A systematic
  - Audit changes: paper.practicalImplications: 'The few positive findings, mostly for three or more prior concussions' unsupported (positive studies include large NCAA surveillance samples coded as any recurrent concussion) -> the 3+ threshold comes mainly from studies outside the review and small subgroups ('the subsample of adolescents with 3 or more prior concussions was small (n = 15)'); paper.findings: added the timing pattern...
  - Concern: Concussion topic, clinically sensitive. Funding in part from the National Football League (funder not involved in design or analysis).
- **Q03** (INCLUDE, ID 2036) Short-term change on physical capacities of football players within few days before ACL-injury - A retrospecti
  - Audit changes: evidenceSummary + paper.findings: matchday 6 duel success given without direction -> injured players were higher ('At matchday 6, injured players exhibited a significantly higher duel success rate'; Table 1: 56.6 vs 44.7); paper.limitations: added that the authors' integrated 'risk constellation' interpretation rests on non-significant parameters ('Although distance covered, sprint count, and pass accuracy did not...
  - Concern: Table 1 matchday 1 maximum speed SD of 91.5 km/h is likely a typo in the source. Many uncorrected comparisons; treat as hypothesis-generating.
- **Q08** (INCLUDE, ID 2037) Dynamic loading assessment at the fifth metatarsal in elite athletes with a history of Jones fracture
  - Audit changes: synthesisCaution, paper.limitations: said differences were significant 'only' for walking and running, implying cutting was tested and null -> the abstract reports between-group results for walking and running and gives none for cutting ('at the fifth metatarsal base during walking and running compared to uninjured matched controls (all P<0.05)'); decision: checked and kept INCLUDE; the text is the complete AOSSM...
  - Concern: Evidence is a one-page conference abstract (Orthop J Sports Med 4(7) suppl 4); the DOI belongs to the abstract supplement entry. The text cannot show whether a full-length paper with the same title exists; a reviewer may prefer the full paper if one is found.
- **Q13** (INCLUDE, ID 2038) Quadriceps Morphology 6- to 60-Months After Anterior Cruciate Ligament Tear
  - Audit changes: paper.limitations: 'Tables 2 and 4 report 23 and 22 ACL participants ... so the analysed sample is unclear' -> the attrition text explains the counts ('three participants provided no data after enrollment, one completed only the questionnaires, and another completed everything but the muscle biopsies'); added unusable biopsies ('21.4% (9/42) of the ACL group's and 20% (8/40) of the uninjured control group's muscle...
  - Concern: RTD deficit is significant between groups (adjusted -0.16 Nm/ms) but not between legs within the ACL group for RTD100; staff should not read RTD as a clear limb deficit. Sample mixes 78% reconstructed and 22% non-operative.
- **Q04** (INCLUDE, ID 2039) Return to match running performance after a hamstring injury in elite football - A single-centre retrospective
  - Audit changes: paper.methods + evidenceSummary: distances not described as relative -> per minute played ('All distance variables are related to the total minutes of playing time during the match and expressed in m/min'); tracking described as three systems; paper.practicalImplications + paper.athleteDev: 'last five full matches' -> last five matches with at least 45 min ('a minimum of 45 min was played'); paper.practicalImplica...
  - Concern: Return-to-play paper; practical advice was corrected where it contradicted the authors.
- **Q11** (INCLUDE, ID 2040) Potential health risks of foodborne performance-enhancing drugs in competitive sports
  - Audit changes: paper.findings: '634 dietary supplement samples' -> 634 dietary samples, as printed ('out of the 634 dietary samples, 14.8 % (94) contained anabolic steroids'); studyDesign: checked and kept 'Systematic Review / Meta-analysis' under the INSTRUCTIONS rule ('Use Narrative Review only when no search method is described'); section 2.1 describes a database search ('Data was obtained from two Chinese database: China Nat...
  - Concern: Study design is a judgment call: the paper describes a database search, so the house rule gives Systematic Review / Meta-analysis, but it reports no search terms, screening, inclusion counts or appraisal, and its body is a narrative overview with a bibliometric count (4,647 studies, author table). A reviewer may prefer Narrat...
- **Q05** (INCLUDE, ID 2041) Determinants of anxiety in elite athletes- a systematic review and meta-analysis
  - Audit changes: paper.limitations: publication bias listed only for career dissatisfaction -> also injury ('There was evidence of publication bias, marginally adjusting the estimated effect size (d=0.29)') and concussion after outlier removal; paper.findings + paper.limitations: career dissatisfaction and adverse life events were pooled on global anxiety/depression scores, not anxiety alone ('reported higher global anxiety/depres...
  - Concern: Outcome construct corrected in several fields (anxiety vs combined anxiety/depression); worth a quick human read.
- **Q09** (DEGRADED) Higher cardiovascular risk factor burden associated with cumulative concussion history and age-related differe
  - Audit changes: degradedReason: said 'the only 10.1097/HTR DOI' -> two 10.1097/HTR DOIs are printed, both in the references (ref 9 'doi:10.1097/HTR.0000000000000663', ref 12 'doi:10.1097/HTR.0000000000000273'); a fresh search of the whole text found no own DOI, so DEGRADED with doiMissing true stands; evidenceSummary, paper.abstract: 'hypertension and hyperlipidemia were linked to worse mood and cognitive scores' -> hypertension...
  - Concern: Own DOI not printed in the text; operator should verify externally. Year 2026 follows the issue header (Vol. 41, No. 5, September-October 2026) although the copyright line says 2025. Concussion and cardiovascular topic is clinically sensitive.
- **Q07** (INCLUDE, ID 2043) Concurrent Validity and Reliability of Sprinting Force–Velocity Profile Assessed With GPS Devices in Elite Ath
  - Audit changes: synthesisCaution + paper.practicalImplications: leaned on the 10% to 11% 'mean bias' row, which conflicts with the table's own means (F0 6.98 vs 6.96 N/kg) -> uses standardised TEE (F0 1.85, tau 1.48, Pmax 0.92) and sensitivity rows; Pmax downgraded from 'usable' to moderate error; paper.athleteDev: 'Pmax and V0 from GPS can track sprint profile changes' contradicted its own next sentence and the authors ('further...
  - Concern: Text is the HAL accepted manuscript (own DOI printed in the HAL citation line, 2022;17(10):1527-1531), not the publisher PDF; check Table 1 bias and TEE CV rows against the published version. The manuscript header lists 2 tables and 3 figures, but the body cites only Table 1, Figures 1-2 and supplemental material; the PDF holds Table 1 and Figures 1-2 (as images on pp. 12-13, not in the extracted text). No cited table or figure is missing.
- **Q12** (INCLUDE, ID 2044) Predicting noncontact injuries of professional football players using machine learning
  - Audit changes: paper.limitations: 'the stated 0.20% injury prevalence implies about 9,000 records' -> stated the arithmetic from the text: fold 1 '1501 ... and 3090' and fold 2 '1410 ... 3082' each contain all 18 injury records (11+7, 7+11), about 0.39-0.40%, versus 'only 0.20% of the observations correspond to injury events'; 0.20% equals 18/9,083, the two folds summed; paper.limitations: added that one of the 18 injuries was a...
  - Concern: The fold composition cannot be reconciled from the text (training sets hold only injured players; total dataset size is never stated). Test metrics rest on 7 and 11 injury records per fold and on test-fold model selection ('The final best models were then selected considering the highest GMEAN in the testing splits').
