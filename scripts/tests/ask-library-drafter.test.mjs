import assert from "node:assert/strict";
import test from "node:test";
import {
  buildComposerPrompt,
  buildCriticPrompt,
  buildEvidencePack,
  finalizeDraft,
  locateExcerpt,
  parseComposerJson,
  rankRecords,
  tokenize,
} from "../../ask-library/drafter.mjs";

test("locateExcerpt never matches across the join of two extractions", () => {
  const excerpt = "fixture congestion had no impact on total distance covered in players";
  assert.equal(locateExcerpt(["Layout text ends: fixture congestion had no impact", "on total distance covered in players. Raw text."], excerpt), null);
  assert.ok(locateExcerpt(["Unrelated layout text here.", "Raw: fixture congestion had no impact on total distance covered in players."], excerpt));
});

const BASE = "https://raw.githubusercontent.com/erash11/SportScienceResearchRepo/master/SourcePapers/";
const papers = [
  { id: "10", year: 2021, citation: "Smith A. Fixture congestion and match running. Sports Med. 2021;1:1-2.", doi: "10.1/a", driveUrl: `${BASE}${encodeURIComponent("congestion.pdf")}`, tldr: "Fixture congestion did not reduce total distance.", abstract: "", findings: "", practicalImplications: "", athleteDev: "", rtp: "" },
  { id: "11", year: 2020, citation: "Jones B. Sleep and recovery in rugby. J Sports Sci. 2020;2:3-4.", doi: "10.1/b", driveUrl: `${BASE}${encodeURIComponent("sleep.pdf")}`, tldr: "Sleep extension improved recovery markers.", abstract: "", findings: "", practicalImplications: "", athleteDev: "", rtp: "" },
  { id: "12", year: 2019, citation: "Lee C. Congestion review held in Zotero. Sports Med. 2019;3:5-6.", doi: "10.1/c", driveUrl: "https://doi.org/10.1/c", tldr: "Fixture congestion and injury.", abstract: "", findings: "", practicalImplications: "", athleteDev: "", rtp: "" },
];
const papersById = new Map(papers.map((paper) => [paper.id, paper]));
const pages = {
  "congestion.pdf": ["Abstract. Fixture congestion had no impact on total distance cov-\nered in professional male soccer players across 14 studies.", "Results continued here with nothing else of note for the claim."],
  "sleep.pdf": ["Sleep extension of 90 minutes improved perceived recovery in 12 rugby players."],
};
const readPage = async (file, page) => pages[file]?.[page - 1] ?? "";
const pageCount = async (file) => pages[file]?.length ?? 0;
const request = {
  requestId: "ATL-R-20261009-TEST1",
  practicalQuestion: "How should we manage fixture congestion between two matches?",
  decisionContext: { population: "Collegiate", sport: "Soccer", phase: "In season", outcome: "Readiness", constraints: "" },
};

function draft(overrides = {}) {
  return {
    evidenceConfidence: { tier: "Moderate", rationale: "One direct review with limited transfer to collegiate athletes.", dimensions: {} },
    bottomLine: { text: "Total distance may hold under congestion.", claimIds: ["C1"] },
    recommendedDirection: { text: "Plan recovery-first sessions between matches.", claimIds: ["C1"] },
    actions: [{ title: "Recover", text: "Prioritize recovery between matches.", claimIds: ["C1", "C2"] }],
    monitoring: [],
    guardrails: [{ text: "Distance alone does not show recovery.", claimIds: ["C1"] }],
    limitations: [{ text: "Professional male soccer only.", claimIds: ["C1"] }],
    whatCouldChange: [{ text: "Collegiate data could change this.", claimIds: ["C1"] }],
    evidenceTension: null,
    claims: [
      { id: "C1", text: "Congestion did not affect pooled total distance.", evidence: [{ libraryId: "10", page: 2, excerpt: "Fixture congestion had no impact on total distance covered in professional male soccer players" }] },
      { id: "C2", text: "An invented claim with an invented quote.", evidence: [{ libraryId: "10", page: 1, excerpt: "congestion doubled injury rates in every study we reviewed here" }] },
    ],
    coverageGaps: [],
    ...overrides,
  };
}

test("locateExcerpt matches exact text and realigns hyphenated line breaks", () => {
  assert.equal(locateExcerpt("The quick brown fox jumps over the lazy dog", "quick brown fox jumps over")?.method, "exact");
  const realigned = locateExcerpt(pages["congestion.pdf"][0], "Fixture congestion had no impact on total distance covered in professional");
  assert.equal(realigned?.method, "realigned");
  assert.match(realigned.excerpt, /cov- ered/);
  assert.equal(locateExcerpt("Some unrelated page text about sleep", "fixture congestion doubled injury rates"), null);
});

test("finalizeDraft removes unverifiable claims, corrects pages, and validates", async () => {
  const limited = draft({ evidenceConfidence: { tier: "Limited", rationale: "One review with limited transfer.", dimensions: {} }, recommendedDirection: null });
  const { brief, validation } = await finalizeDraft({ draft: limited, request, papersById, readPage, pageCount, briefId: "ATL-B-20261009-TEST1", createdAt: "2026-10-09T00:00:00.000Z" });
  assert.equal(validation.valid, true, validation.errors.join("; "));
  assert.deepEqual(brief.claims.map((claim) => claim.id), ["C1"]);
  assert.equal(brief.claims[0].evidence[0].page, 1);
  // The action cited C1 and the failed C2: its wording may rest on C2, so it is removed (fail closed).
  assert.equal(brief.actions.length, 0);
  assert.ok(brief.drafter.notes.includes("Removed actions[0]: it rested on a claim that failed verification."));
  assert.deepEqual(brief.sources.map((source) => source.libraryId), ["10"]);
  assert.equal(brief.status, "On-Demand");
  assert.equal(brief.reviewStatus, "Not Expert-Reviewed");
});

test("finalizeDraft turns a brief with no verified claims into a Coverage Gap", async () => {
  const bad = draft({ claims: [draft().claims[1]] });
  const { brief, validation } = await finalizeDraft({ draft: bad, request, papersById, readPage, pageCount, briefId: "ATL-B-20261009-TEST2", createdAt: "2026-10-09T00:00:00.000Z" });
  assert.equal(validation.valid, true, validation.errors.join("; "));
  assert.equal(brief.evidenceConfidence.tier, "Coverage Gap");
  assert.equal(brief.recommendedDirection, null);
  assert.equal(brief.claims.length, 0);
  assert.equal(brief.sources.length, 0);
});

test("finalizeDraft rejects evidence from records without an accessible original source", async () => {
  const zotero = draft({ claims: [{ id: "C1", text: "Congestion raised injury risk in one review.", evidence: [{ libraryId: "12", page: 1, excerpt: "Fixture congestion and injury in a review of many studies" }] }] });
  const { brief } = await finalizeDraft({ draft: zotero, request, papersById, readPage, pageCount, briefId: "ATL-B-20261009-TEST3", createdAt: "2026-10-09T00:00:00.000Z" });
  assert.equal(brief.evidenceConfidence.tier, "Coverage Gap");
});

test("finalizeDraft enforces confidence gating", async () => {
  const higher = draft({ claims: [draft().claims[0]], evidenceConfidence: { tier: "Higher", rationale: "Several consistent direct sources were found.", dimensions: {} }, evidenceTension: { text: "Sources disagree on sprint distance.", claimIds: ["C1"] } });
  const tension = await finalizeDraft({ draft: higher, request, papersById, readPage, pageCount, briefId: "ATL-B-20261009-TEST4", createdAt: "2026-10-09T00:00:00.000Z" });
  assert.equal(tension.brief.evidenceConfidence.tier, "Moderate");
  const limited = draft({ evidenceConfidence: { tier: "Limited", rationale: "Only indirect evidence was located for this question.", dimensions: {} } });
  const gated = await finalizeDraft({ draft: limited, request, papersById, readPage, pageCount, briefId: "ATL-B-20261009-TEST5", createdAt: "2026-10-09T00:00:00.000Z" });
  assert.equal(gated.brief.recommendedDirection, null);
  assert.equal(gated.validation.valid, true, gated.validation.errors.join("; "));
});

test("finalizeDraft drops Higher or Moderate to Limited when claims fail verification", async () => {
  const keepAction = { title: "Recover", text: "Prioritize recovery between matches.", claimIds: ["C1"] };
  for (const tier of ["Higher", "Moderate"]) {
    const above = draft({ actions: [keepAction], evidenceConfidence: { tier, rationale: "Two independent direct sources agree.", dimensions: { directness: "direct" } }, evidenceTension: { text: "Sources disagree on distance.", claimIds: ["C1", "C2"] } });
    const { brief, validation } = await finalizeDraft({ draft: above, request, papersById, readPage, pageCount, briefId: "ATL-B-20261009-TEST6", createdAt: "2026-10-09T00:00:00.000Z" });
    assert.equal(validation.valid, true, validation.errors.join("; "));
    assert.equal(brief.evidenceConfidence.tier, "Limited");
    assert.equal(brief.recommendedDirection, null);
    assert.equal(brief.evidenceTension, null);
    assert.match(brief.evidenceConfidence.rationale, /^Lowered to Limited: 1 claim\(s\) failed/);
    assert.deepEqual(brief.evidenceConfidence.dimensions, {});
    assert.equal(brief.actions.length, 0);
    assert.match(brief.bottomLine.text, /only partial evidence/);
    assert.equal(brief.drafter.claimsRemoved, 1);
  }
});

test("a Coverage Gap made by verification drops uncited draft actions and the old rationale", async () => {
  const allFail = draft({
    claims: [draft().claims[1]],
    evidenceConfidence: { tier: "Moderate", rationale: "Several consistent direct sources support this approach.", dimensions: {} },
    bottomLine: { text: "Increase training load this week.", claimIds: [] },
    actions: [{ title: "Load", text: "Increase training load.", claimIds: [] }],
  });
  const { brief, validation } = await finalizeDraft({ draft: allFail, request, papersById, readPage, pageCount, briefId: "ATL-B-20261009-TEST8", createdAt: "2026-10-09T00:00:00.000Z" });
  assert.equal(validation.valid, true, validation.errors.join("; "));
  assert.equal(brief.evidenceConfidence.tier, "Coverage Gap");
  assert.equal(brief.actions.length, 0);
  assert.doesNotMatch(brief.bottomLine.text, /Increase training load/);
  assert.doesNotMatch(brief.evidenceConfidence.rationale, /Several consistent direct sources/);
  const gapDraft = { ...allFail, evidenceConfidence: { tier: "Coverage Gap", rationale: "Several consistent direct sources support this approach.", dimensions: {} } };
  const fromGap = await finalizeDraft({ draft: gapDraft, request, papersById, readPage, pageCount, briefId: "ATL-B-20261009-TEST9", createdAt: "2026-10-09T00:00:00.000Z" });
  assert.equal(fromGap.brief.actions.length, 0);
  assert.doesNotMatch(fromGap.brief.bottomLine.text, /Increase training load/);
});

test("a non-gap draft with no claims becomes a Coverage Gap without its uncited advice", async () => {
  const empty = draft({ claims: [], evidenceConfidence: { tier: "Higher", rationale: "Several consistent direct sources support this approach.", dimensions: { directness: "direct" } }, bottomLine: { text: "Increase training load this week.", claimIds: [] }, actions: [{ title: "Load", text: "Increase training load.", claimIds: [] }], limitations: [{ text: "Double the sprint volume.", claimIds: [] }], whatCouldChange: [{ text: "Add a second sprint day.", claimIds: [] }], coverageGaps: ["Skip recovery sessions."] });
  const { brief, validation } = await finalizeDraft({ draft: empty, request, papersById, readPage, pageCount, briefId: "ATL-B-20261009-TESTA", createdAt: "2026-10-09T00:00:00.000Z" });
  assert.equal(validation.valid, true, validation.errors.join("; "));
  assert.equal(brief.evidenceConfidence.tier, "Coverage Gap");
  assert.equal(brief.actions.length, 0);
  assert.doesNotMatch(brief.bottomLine.text, /Increase training load/);
  assert.doesNotMatch(brief.evidenceConfidence.rationale, /Several consistent direct sources/);
  assert.deepEqual(brief.evidenceConfidence.dimensions, {});
  assert.doesNotMatch(JSON.stringify(brief), /sprint volume|second sprint day|Skip recovery/);
});

test("losing the recommended direction drops the course and the old rationale", async () => {
  const noDirection = draft({ claims: [draft().claims[0]], evidenceConfidence: { tier: "Higher", rationale: "Two independent direct sources agree.", dimensions: { directness: "direct" } }, recommendedDirection: { text: "Use the congested-week plan.", claimIds: ["C9"] }, bottomLine: { text: "Use the congested-week plan now.", claimIds: ["C1"] }, actions: [{ title: "Recover", text: "Prioritize recovery between matches.", claimIds: ["C1"] }] });
  const { brief, validation } = await finalizeDraft({ draft: noDirection, request, papersById, readPage, pageCount, briefId: "ATL-B-20261009-TESTB", createdAt: "2026-10-09T00:00:00.000Z" });
  assert.equal(validation.valid, true, validation.errors.join("; "));
  assert.equal(brief.evidenceConfidence.tier, "Limited");
  assert.equal(brief.recommendedDirection, null);
  assert.equal(brief.actions.length, 0);
  assert.match(brief.evidenceConfidence.rationale, /^Lowered to Limited: the draft's recommended direction/);
  assert.deepEqual(brief.evidenceConfidence.dimensions, {});
  assert.doesNotMatch(brief.bottomLine.text, /congested-week plan/);
  const uncited = draft({ claims: [draft().claims[0]], evidenceConfidence: { tier: "Moderate", rationale: "Two independent direct sources agree.", dimensions: {} }, recommendedDirection: { text: "Increase training load now.", claimIds: [] } });
  const second = await finalizeDraft({ draft: uncited, request, papersById, readPage, pageCount, briefId: "ATL-B-20261009-TESTC", createdAt: "2026-10-09T00:00:00.000Z" });
  assert.equal(second.validation.valid, true, second.validation.errors.join("; "));
  assert.doesNotMatch(JSON.stringify(second.brief), /Increase training load now/);
});

test("finalizeDraft removes every copy of a duplicated claim ID and the statements citing it", async () => {
  const dup = draft({ claims: [draft().claims[0], { ...draft().claims[1], id: "C1" }], actions: [{ title: "Recover", text: "Prioritize recovery between matches.", claimIds: ["C1"] }] });
  const { brief } = await finalizeDraft({ draft: dup, request, papersById, readPage, pageCount, briefId: "ATL-B-20261009-TEST7", createdAt: "2026-10-09T00:00:00.000Z" });
  assert.equal(brief.claims.length, 0);
  assert.equal(brief.actions.length, 0);
  assert.equal(brief.evidenceConfidence.tier, "Coverage Gap");
});

test("rankRecords keeps inaccessible records as leads only", () => {
  const { supportable, leads } = rankRecords(request, papers, new Map(), { sourceAvailable: () => true });
  assert.ok(supportable.some((entry) => entry.paper.id === "10"));
  assert.ok(leads.some((entry) => entry.paper.id === "12"));
  assert.ok(!supportable.some((entry) => entry.paper.id === "12"));
});

test("buildEvidencePack keeps page numbers and parseComposerJson tolerates fences", () => {
  const pack = buildEvidencePack([{ paper: papers[0], pages: pages["congestion.pdf"] }], tokenize("fixture congestion distance"));
  assert.equal(pack[0].passages[0].page, 1);
  assert.deepEqual(parseComposerJson("Here:\n```json\n{\"a\":1}\n```"), { a: 1 });
});

test("a Coverage Gap the draft declares itself gives no direction from uncited text", async () => {
  // A stubbed model answer from its own knowledge for a question the library cannot answer.
  const fromMemory = draft({
    claims: [],
    evidenceConfidence: { tier: "Coverage Gap", rationale: "The pack holds nothing that addresses this question.", dimensions: {} },
    bottomLine: { text: "Increase training load this week.", claimIds: "C1" },
    recommendedDirection: { text: "Add two sprint sessions.", claimIds: [] },
    actions: [{ title: "Load", text: "Increase training load.", claimIds: [] }],
    monitoring: [{ label: "Sleep", text: "Track sleep and push on if normal.", claimIds: [] }],
    guardrails: [{ text: "Keep pushing unless pain exceeds five.", claimIds: [] }],
    evidenceTension: null,
    limitations: [{ text: "Push on despite this.", claimIds: [] }],
    whatCouldChange: [{ text: "Add more if it feels easy.", claimIds: [] }],
    coverageGaps: ["No source on this question."],
  });
  const { brief, validation } = await finalizeDraft({ draft: fromMemory, request, papersById, readPage, pageCount, briefId: "ATL-B-20261222-GAP01", createdAt: "2026-12-22T00:00:00.000Z" });
  assert.equal(validation.valid, true, validation.errors.join("; "));
  assert.equal(brief.evidenceConfidence.tier, "Coverage Gap");
  assert.equal(brief.recommendedDirection, null);
  assert.deepEqual([brief.actions, brief.monitoring, brief.guardrails, brief.whatCouldChange], [[], [], [], []]);
  assert.deepEqual(brief.limitations.map((item) => item.text), ["No source on this question."]);
  assert.doesNotMatch(brief.bottomLine.text, /Increase training load/);
  assert.deepEqual(brief.coverageGaps, ["No source on this question."]);
  assert.match(brief.evidenceConfidence.rationale, /^Coverage Gap:/);
});

test("uncited advice does not reach the gap list that staff see", async () => {
  const mixed = draft({
    actions: [{ title: "Load", text: "Increase training load.", claimIds: [] }],
    guardrails: [{ text: "Stop training after five minutes.", claimIds: [] }],
  });
  const { brief } = await finalizeDraft({ draft: mixed, request, papersById, readPage, pageCount, briefId: "ATL-B-20261222-GAP02", createdAt: "2026-12-22T00:00:00.000Z" });
  assert.ok(!brief.coverageGaps.includes("Increase training load."));
  assert.ok(!brief.coverageGaps.includes("Stop training after five minutes."));
  assert.ok(!brief.actions.some((action) => action.text === "Increase training load."));
});

test("both prompts keep cited literature apart from survey results and separate doses apart", () => {
  const request = { practicalQuestion: "Q", decisionContext: {} };
  for (const prompt of [buildComposerPrompt(request, []), buildCriticPrompt(request, {}, [])]) {
    assert.match(prompt, /For a survey,/);
    assert.match(prompt, /separate strategies/);
    assert.match(prompt, /load, effort, frequency, population/);
  }
});
