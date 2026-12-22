import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  auditDecisionBrief,
  createBriefFeedback,
  createBriefRequest,
  evaluatePilot,
  firstView,
  libraryWarnings,
  prepareBriefForDelivery,
  validateBriefFeedback,
  validateBriefRequest,
  validateDecisionBrief,
} from "../../ask-library/pilot-core.mjs";

const request = createBriefRequest(
  {
    question: "How should we adjust training during a congested competition week?",
    population: "Collegiate starters",
    sport: "Team sport",
    phase: "Between competitions (<96 hours)",
    outcome: "Preserve readiness",
    constraints: "Travel",
    deidentifiedAttestation: true,
  },
  {
    now: new Date("2026-08-03T14:00:00.000Z"),
    requestId: "ATL-R-20260803-TEST1",
  },
);

const brief = {
  schemaVersion: 1,
  briefId: "ATL-B-20260803-TEST1",
  requestId: request.requestId,
  version: 1,
  createdAt: "2026-08-03T16:00:00.000Z",
  status: "On-Demand",
  reviewStatus: "Not Expert-Reviewed",
  practicalQuestion: request.practicalQuestion,
  decisionContext: request.decisionContext,
  evidenceConfidence: {
    tier: "Moderate",
    rationale: "One directly relevant review is supported by broader recovery evidence.",
  },
  bottomLine: { text: "Use a recovery-priority plan.", claimIds: ["C1"] },
  recommendedDirection: { text: "Remove nonessential load.", claimIds: ["C1"] },
  actions: [{ text: "Separate exposure groups.", claimIds: ["C1"] }],
  monitoring: [{ text: "Use multiple within-athlete signals.", claimIds: ["C1"] }],
  guardrails: [{ text: "Do not use one universal threshold.", claimIds: ["C1"] }],
  limitations: [{ text: "Transferability to collegiate teams is uncertain.", claimIds: ["C1"] }],
  whatCouldChange: [{ text: "Direct collegiate evidence could change the direction.", claimIds: ["C1"] }],
  evidenceTension: { text: "Total distance may be stable while other outcomes vary.", claimIds: ["C1"] },
  sources: [
    {
      libraryId: "448",
      sourceFile: "fixture.pdf",
      citation: "Example citation for the fixture-congestion source.",
      year: 2021,
      fullTextReviewed: true,
    },
  ],
  claims: [
    {
      id: "C1",
      text: "Fixture congestion had no impact on total distance covered.",
      evidence: [
        {
          libraryId: "448",
          page: 1,
          excerpt: "Fixture congestion had no impact on total distance covered",
        },
      ],
    },
  ],
};

test("creates a valid de-identified pilot request", () => {
  assert.deepEqual(validateBriefRequest(request), { valid: true, errors: [] });
  assert.equal(request.deidentifiedAttestation, true);
});

test("rejects requests without the de-identification attestation", () => {
  const result = validateBriefRequest({ ...request, deidentifiedAttestation: false });
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /deidentifiedAttestation/);
});

test("enforces confidence-gated recommendations", () => {
  assert.equal(validateDecisionBrief(brief).valid, true);
  const result = validateDecisionBrief({
    ...brief,
    evidenceConfidence: { tier: "Limited", rationale: brief.evidenceConfidence.rationale },
  });
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /recommendedDirection must be null/);
});

test("permits an honest Coverage Gap without source-grounded claims", () => {
  const coverageGap = {
    ...brief,
    evidenceConfidence: {
      tier: "Coverage Gap",
      rationale: "The accessible Evidence Library sources do not directly address this decision context.",
    },
    bottomLine: {
      text: "The library does not contain enough directly relevant evidence to support a direction.",
      claimIds: [],
    },
    recommendedDirection: null,
    actions: [],
    monitoring: [],
    guardrails: [],
    limitations: [
      {
        text: "Relevant original source text was not available for synthesis.",
        claimIds: [],
      },
    ],
    whatCouldChange: [
      {
        text: "Adding directly relevant full-text evidence could enable a future brief.",
        claimIds: [],
      },
    ],
    evidenceTension: null,
    sources: [],
    claims: [],
  };
  assert.equal(validateDecisionBrief(coverageGap).valid, true);
});

test("returns validation errors instead of throwing on malformed collections", () => {
  const result = validateDecisionBrief({
    ...brief,
    sources: {},
    claims: {},
  });
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /sources must be an array/);
  assert.match(result.errors.join(" "), /claims must contain/);
});

test("prepares a validated brief for generic delivery", () => {
  const result = prepareBriefForDelivery(brief);
  assert.equal(result.valid, true);
  assert.equal(result.brief.sourceCount, 1);
  assert.equal(result.brief.sources[0].claims[0].id, "C1");
  assert.match(result.brief.sources[0].url, /fixture\.pdf$/);
  assert.deepEqual(
    result.brief.contextItems.map((item) => item.label),
    [
      "Population",
      "Sport or setting",
      "Phase",
      "Intended outcome",
      "Operational constraints",
    ],
  );
});

test("rejects an invalid brief before delivery", () => {
  const result = prepareBriefForDelivery({ ...brief, recommendedDirection: null });
  assert.equal(result.valid, false);
  assert.equal(result.brief, null);
  assert.match(result.errors.join(" "), /recommendedDirection/);
});

test("prevents Higher confidence when Evidence Tension is present", () => {
  const result = validateDecisionBrief({
    ...brief,
    evidenceConfidence: { tier: "Higher", rationale: brief.evidenceConfidence.rationale },
  });
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /Evidence Tension prevents Higher confidence/);
});

test("audits claim excerpts through the source-text adapter", async () => {
  const papers = [
    {
      id: "448",
      citation: brief.sources[0].citation,
      driveUrl: "https://example.test/SourcePapers/fixture.pdf",
    },
  ];
  const result = await auditDecisionBrief(brief, {
    papers,
    readSourcePage: async () => "Fixture congestion had no impact on total distance covered.",
  });
  assert.equal(result.valid, true);
  assert.equal(result.excerptsChecked, 1);
});

test("an excerpt must sit inside one extraction when the adapter returns several", async () => {
  const papers = [{ id: "448", citation: brief.sources[0].citation, driveUrl: "https://example.test/SourcePapers/fixture.pdf" }];
  const whole = await auditDecisionBrief(brief, {
    papers,
    readSourcePage: async () => ["Other layout text.", "Fixture congestion had no impact on total distance covered."],
  });
  assert.equal(whole.valid, true);
  const split = await auditDecisionBrief(brief, {
    papers,
    readSourcePage: async () => ["Layout ends with Fixture congestion had no", "impact on total distance covered. Raw text."],
  });
  assert.equal(split.valid, false);
});

test("audits a Zotero-backed source through injected source adapters", async () => {
  const zoteroBrief = {
    ...brief,
    sources: [
      {
        ...brief.sources[0],
        sourceFile: "zotero:PAPER1@10#ATTACH1",
      },
    ],
  };
  const papers = [
    {
      id: "448",
      citation: brief.sources[0].citation,
      driveUrl: "https://doi.org/10.1000/example",
    },
  ];
  const result = await auditDecisionBrief(zoteroBrief, {
    papers,
    resolveLibrarySource: async () => "zotero:PAPER1@10#ATTACH1",
    readSourcePage: async (locator) => {
      assert.equal(locator, "zotero:PAPER1@10#ATTACH1");
      return "Fixture congestion had no impact on total distance covered.";
    },
  });
  assert.equal(result.valid, true);
  assert.equal(result.excerptsChecked, 1);
});

test("fails the source audit when an excerpt cannot be located", async () => {
  const papers = [
    {
      id: "448",
      citation: brief.sources[0].citation,
      driveUrl: "https://example.test/SourcePapers/fixture.pdf",
    },
  ];
  const result = await auditDecisionBrief(brief, {
    papers,
    readSourcePage: async () => "Different source text.",
  });
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /excerpt was not found/);
});

test("creates schema-valid anonymous feedback tied to the brief", () => {
  const feedback = createBriefFeedback(
    brief,
    {
      participantId: "p01",
      useful: true,
      decisionEffect: "confirmed",
      decisionNote: "Confirmed the planned reduction in nonessential field work.",
      directionClarity: "5",
      confidenceCalibration: "about-right",
      missingOrMisapplied: "Nothing material.",
      timeToUnderstanding: "under-2",
      closeoutCompleted: false,
      deidentifiedAttestation: true,
    },
    {
      now: new Date("2026-08-05T18:00:00.000Z"),
      feedbackId: "ATL-F-20260805-TEST1",
    },
  );

  assert.equal(feedback.participantId, "P01");
  assert.equal(feedback.briefId, brief.briefId);
  assert.deepEqual(validateBriefFeedback(feedback), { valid: true, errors: [] });
});

test("requires decision detail and complete third-brief closeout feedback", () => {
  const feedback = createBriefFeedback(
    brief,
    {
      participantId: "P01",
      useful: true,
      decisionEffect: "changed",
      decisionNote: "",
      directionClarity: 4,
      confidenceCalibration: "about-right",
      timeToUnderstanding: "2-to-5",
      closeoutCompleted: true,
      wouldReuse: null,
      questionTypes: "",
      largestFriction: "",
      deidentifiedAttestation: true,
    },
    {
      now: new Date("2026-08-05T18:00:00.000Z"),
      feedbackId: "ATL-F-20260805-TEST2",
    },
  );
  const result = validateBriefFeedback(feedback);
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /decisionNote/);
  assert.match(result.errors.join(" "), /wouldReuse/);
  assert.match(result.errors.join(" "), /questionTypes/);
  assert.match(result.errors.join(" "), /largestFriction/);
});

test("evaluates the confirmed pilot expansion gates", () => {
  const scorecard = {
    pilot: { startedOn: "2026-08-03", endedOn: "2026-08-16" },
    participants: [
      { participantId: "P01", function: "Performance", wouldReuse: true },
      { participantId: "P02", function: "Athletic Medicine", wouldReuse: true },
      { participantId: "P03", function: "Performance", wouldReuse: false },
    ],
    requests: Array.from({ length: 9 }, (_, index) => ({
      requestId: `R${index + 1}`,
      participantId: `P0${Math.floor(index / 3) + 1}`,
    })),
    briefs: Array.from({ length: 9 }, (_, index) => ({
      briefId: `B${index + 1}`,
      requestId: `R${index + 1}`,
    })),
    audits: Array.from({ length: 9 }, (_, index) => ({
      briefId: `B${index + 1}`,
      criticalFailures: 0,
    })),
    useSignals: Array.from({ length: 9 }, (_, index) => ({
      briefId: `B${index + 1}`,
      useful: index < 7,
      decisionEffect: index === 0 ? "confirmed" : "not-yet",
    })),
  };

  const result = evaluatePilot(scorecard);
  assert.equal(result.expansionWarranted, true);
  assert.equal(result.gates.every((gate) => gate.pass), true);
});

test("resolveZoteroBridge accepts a command on PATH and warns on a path that cannot run", async () => {
  const { resolveZoteroBridge } = await import("../zotero-bridge-path.mjs");
  assert.equal(resolveZoteroBridge({ ZOTERO_BRIDGE_COMMAND: "node" }).warning, "");
  const folder = resolveZoteroBridge({ ZOTERO_BRIDGE_COMMAND: process.cwd() });
  assert.equal(folder.command, process.cwd());
  assert.match(folder.warning, /not a runnable file/);
});

// Every name below is made up.
test("refuses a request with a name or an individual medical detail", () => {
  for (const [field, text] of [
    ["practicalQuestion", "How should Marlon Testerfield return after an ACL reconstruction?"],
    ["practicalQuestion", "Should we rest Testerfield's knee during this competition week?"],
    ["practicalQuestion", "Our quarterback strained a hamstring. When should sprinting restart?"],
    ["constraints", "MRN 448812, surgery on 3/14/2026"],
    ["practicalQuestion", "How should John Smith return to running after surgery?"],
    ["practicalQuestion", "How should Jordan McDonald return to running after surgery?"],
    ["practicalQuestion", "Our linebacker tore an ACL yesterday. What comes first?"],
  ]) {
    const bad = field === "practicalQuestion"
      ? { ...request, practicalQuestion: text }
      : { ...request, decisionContext: { ...request.decisionContext, [field]: text } };
    const result = validateBriefRequest(bad);
    assert.equal(result.valid, false, text);
    assert.ok(!result.errors.join(" ").includes("Testerfield"), "the name is not repeated in errors");
  }
  const extra = { ...request, decisionContext: { ...request.decisionContext, note: "anything" } };
  assert.equal(validateBriefRequest(extra).valid, false, "unknown context fields are refused");
  for (const text of [
    "Physical Therapy",
    "Does Catapult PlayerLoad predict soft tissue injury in Division I. How should we check?",
    "What is the rehab progression after Tommy John surgery in collegiate baseball pitchers?",
    "What are return-to-sport criteria after ACL reconstruction for collegiate soccer athletes?",
    "Does the Nordic Hamstring Exercise reduce injury in Australian Rules Football?",
  ]) {
    assert.deepEqual(validateBriefRequest({ ...request, practicalQuestion: text }).errors, []);
  }
});

test("warns when the library is unrecorded, old or partial", () => {
  const current = { asOf: "2026-12-22", records: 10, publishedRecords: 10, matchesPublished: true, sourcesAvailable: 9, sourcesExpected: 9, uncommittedChanges: false };
  assert.deepEqual(libraryWarnings(current), []);
  assert.match(libraryWarnings(undefined)[0], /not recorded/);
  assert.match(libraryWarnings({ ...current, matchesPublished: false, publishedRecords: 12 })[0], /differs from the published/);
  assert.match(libraryWarnings({ ...current, publishedRecords: null })[0], /Could not compare/);
  assert.match(libraryWarnings({ ...current, sourcesAvailable: 3 })[0], /Partial library/);
  assert.match(libraryWarnings({ ...current, uncommittedChanges: true })[0], /uncommitted/);
});

test("the first view keeps every caveat and stays far shorter than the whole brief", () => {
  const words = (items) => items.join(" ").split(/\s+/).filter(Boolean).length;
  for (const name of ["SP03", "PT03"]) {
    const saved = JSON.parse(readFileSync(new URL(`../../docs/ask-library-eval/iteration-5/briefs/${name}.json`, import.meta.url)));
    const view = firstView(saved);
    assert.deepEqual(view.cautions, saved.guardrails);
    assert.equal(view.tension, saved.evidenceTension);
    assert.deepEqual(view.gaps, saved.coverageGaps);
    // Content words only; the rendered page adds labels. 450 is the two-minute target, not yet met.
    const count = words([view.bottomLine.text, ...view.actionTitles, ...view.cautions.map((item) => item.text), view.tension.text, ...view.gaps]);
    assert.ok(count <= 500, `${name} first view holds ${count} content words`);
  }
});
