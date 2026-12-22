// Draft an On-Demand / Not Expert-Reviewed Decision Brief from a validated ATL-R request packet.
//
// Usage:
//   npm run pilot:draft -- <request.json> [--out <brief.json>] [--model <id>]
//                          [--pack-only <pack.json>] [--from-draft <composer-output.json>]
//
// Retrieval, evidence packing, excerpt verification and confidence gating run here. The composer
// is the Claude Code CLI (`claude -p`, no tools) unless --from-draft supplies a composer output
// written by another operator agent from the --pack-only prompt.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { auditDecisionBrief, libraryWarnings, validateBriefRequest } from "../ask-library/pilot-core.mjs";
import {
  DRAFTER_VERSION,
  buildComposerPrompt,
  applyStatementCheck,
  buildCriticPrompt,
  buildStatementPrompt,
  buildEvidencePack,
  finalizeDraft,
  parseComposerJson,
  localSourceFile,
  rankRecords,
} from "../ask-library/drafter.mjs";

// ATL_LIBRARY_ROOT points the drafter at another checkout's papers.json and SourcePapers/,
// for example a staged batch branch during evaluation.
const repoRoot = path.resolve(process.env.ATL_LIBRARY_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), ".."));
const sourceRoot = path.join(repoRoot, "SourcePapers");
const DEFAULT_MODEL = process.env.ATL_DRAFTER_MODEL || "claude-opus-5-5";

function option(name) {
  const index = process.argv.indexOf(name);
  return index === -1 ? "" : process.argv[index + 1] ?? "";
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(path.resolve(filePath), "utf8"));
}

function sourcePath(sourceFile) {
  const resolved = path.resolve(sourceRoot, sourceFile);
  if (!resolved.startsWith(`${sourceRoot}${path.sep}`)) throw new Error("Source file resolves outside SourcePapers.");
  return resolved;
}

const pageCache = new Map();
// mode "layout" matches the audit's historical extraction; "default" is pdftotext's own order;
// "raw" (-raw) keeps content-stream order, the only one that keeps some two-column sentences whole.
const MODE_FLAGS = { layout: ["-layout"], default: [], raw: ["-raw"] };
function extractPage(sourceFile, page, mode) {
  const key = `${sourceFile}#${page}#${mode}`;
  if (!pageCache.has(key)) {
    const args = ["-f", String(page), "-l", String(page), ...MODE_FLAGS[mode], sourcePath(sourceFile), "-"];
    const result = spawnSync("pdftotext", args, { encoding: "utf8", windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
    if (result.error?.code === "ENOENT") throw new Error("pdftotext is not installed or is not on PATH.");
    pageCache.set(key, result.status === 0 ? result.stdout : "");
  }
  return pageCache.get(key);
}

// Verification text: all three extractions, kept apart so an excerpt must sit inside one of them.
// shortcut: a match is checked against text order, not word positions, so a quote could in theory join
// two unrelated regions inside one extraction (layout and default share this); the named human claim
// auditor is the backstop. Upgrade to position-aware checks (pdftotext -bbox) if one is ever seen.
// Keep in step with readPdfPage in scripts/ask-library-pilot.mjs, or the source audit rejects it.
function readPage(sourceFile, page) {
  return ["layout", "default", "raw"].map((mode) => extractPage(sourceFile, page, mode));
}

const countCache = new Map();
function pageCount(sourceFile) {
  if (!countCache.has(sourceFile)) {
    const result = spawnSync("pdfinfo", [sourcePath(sourceFile)], { encoding: "utf8", windowsHide: true });
    countCache.set(sourceFile, Number(String(result.stdout).match(/Pages:\s+(\d+)/)?.[1] ?? 0));
  }
  return countCache.get(sourceFile);
}

function allPages(sourceFile) {
  const total = pageCount(sourceFile);
  return Array.from({ length: total }, (_, i) => extractPage(sourceFile, i + 1, "default"));
}

const PUBLISHED_LIBRARY = "https://raw.githubusercontent.com/erash11/SportScienceResearchRepo/master/papers.json";

// What the brief was drafted from, so it can show the library date and warn when old or partial.
async function librarySnapshot(papers) {
  const git = (...args) => spawnSync("git", ["-C", repoRoot, ...args], { encoding: "utf8", windowsHide: true });
  const status = git("status", "--porcelain", "--", "papers.json", "paper-taxonomy.json");
  const withSource = papers.filter((paper) => localSourceFile(paper));
  let published = null;
  try {
    const response = await fetch(PUBLISHED_LIBRARY, { signal: AbortSignal.timeout(60000) });
    if (response.ok) published = await response.json();
  } catch {
    // Offline: the brief says it could not compare.
  }
  return {
    asOf: String(git("log", "-1", "--format=%cs", "--", "papers.json").stdout ?? "").trim(),
    records: papers.length,
    publishedRecords: Array.isArray(published) ? published.length : null,
    matchesPublished: JSON.stringify(published) === JSON.stringify(papers),
    sourcesAvailable: withSource.filter((paper) => fs.existsSync(sourcePath(localSourceFile(paper)))).length,
    sourcesExpected: withSource.length,
    uncommittedChanges: status.status !== 0 || status.stdout.trim() !== "",
  };
}

const COMPOSER_SYSTEM = "You draft and check evidence briefs from the source text you are given. Reply with one JSON object only.";
// What the login needs; every other ANTHROPIC_* and CLAUDE* variable is dropped so no API key,
// other endpoint or parent-session setting reaches the child.
const LOGIN_ENV = new Set(["CLAUDE_CODE_OAUTH_TOKEN", "CLAUDE_CONFIG_DIR"]);

export function composerEnv(env = process.env) {
  const kept = Object.entries(env).filter(([key]) => LOGIN_ENV.has(key) || !/^(ANTHROPIC|CLAUDE)/i.test(key));
  return { ...Object.fromEntries(kept), DISABLE_PROMPT_CACHING: "1" };
}

// Tool-less, no MCP servers, no settings and an empty folder: without these each call carried
// hundreds of thousands of input tokens of tool schemas and instructions.
export function compose(prompt, model) {
  const windows = process.platform === "win32";
  // On Windows the CLI is a .cmd shim that must run through the shell, so arguments are quoted.
  const quote = (value) => (windows ? `"${value}"` : value);
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), "atl-compose-"));
  let result;
  try {
    result = spawnSync(
      "claude",
      ["-p", "--model", model, "--system-prompt", quote(COMPOSER_SYSTEM), "--tools", quote(""),
        "--strict-mcp-config", "--setting-sources", quote(""), "--no-session-persistence", "--output-format", "json"],
      { input: prompt, encoding: "utf8", windowsHide: true, maxBuffer: 64 * 1024 * 1024, timeout: 15 * 60 * 1000, shell: windows, cwd: empty, env: composerEnv() },
    );
  } finally {
    fs.rmSync(empty, { recursive: true, force: true });
  }
  if (result.error) throw new Error(`Composer failed to start: ${result.error.message}`);
  let reply;
  try {
    reply = JSON.parse(result.stdout);
  } catch {
    throw new Error(`Composer exited ${result.status}: ${String(result.stderr).slice(0, 500)}`);
  }
  if (result.status !== 0 || reply.is_error || typeof reply.result !== "string") {
    throw new Error(`Composer exited ${result.status}: ${String(reply.result ?? result.stderr).slice(0, 500)}`);
  }
  const usage = reply.usage ?? {};
  return {
    text: reply.result,
    inputTokens: (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0),
    outputTokens: usage.output_tokens ?? 0,
  };
}

function briefIdFor(requestId) {
  return String(requestId).startsWith("ATL-R-") ? `ATL-B-${String(requestId).slice(6)}` : `ATL-B-${requestId}`;
}

async function run() {
  const requestPath = process.argv[2];
  if (!requestPath || requestPath.startsWith("--")) {
    console.error("Usage: npm run pilot:draft -- <request.json> [--out <brief.json>] [--model <id>] [--pack-only <pack.json>] [--from-draft <draft.json>]");
    process.exitCode = 1;
    return;
  }
  const request = readJson(requestPath);
  const requestCheck = validateBriefRequest(request);
  if (!requestCheck.valid) {
    console.log(`FAIL request ${requestPath}`);
    requestCheck.errors.forEach((error) => console.log(`  ERROR: ${error}`));
    process.exitCode = 1;
    return;
  }

  const papers = readJson(path.join(repoRoot, "papers.json"));
  const taxonomy = readJson(path.join(repoRoot, "paper-taxonomy.json"));
  const taxonomyById = new Map(taxonomy.records.map((record) => [String(record.id), record]));
  const papersById = new Map(papers.map((paper) => [String(paper.id), paper]));

  const { queryTokens, supportable, leads } = rankRecords(request, papers, taxonomyById, {
    limit: 16,
    sourceAvailable: (sourceFile) => fs.existsSync(sourcePath(sourceFile)),
  });
  const topScore = supportable[0]?.score ?? 0;
  const relevantLeads = leads.filter((lead) => lead.score >= 0.85 * topScore);
  const candidates = supportable.map((entry) => {
    const meta = taxonomyById.get(String(entry.paper.id));
    return {
      ...entry,
      taxonomy: meta,
      provenance: meta?.reviewStatus || "Legacy published record (summary not full-text reviewed)",
      pages: allPages(entry.sourceFile),
    };
  });
  const pack = buildEvidencePack(candidates, queryTokens, { maxPapers: 14 });
  const prompt = buildComposerPrompt(request, pack, relevantLeads);

  const packOnly = option("--pack-only");
  if (packOnly) {
    fs.mkdirSync(path.dirname(path.resolve(packOnly)), { recursive: true });
    fs.writeFileSync(packOnly, JSON.stringify({ requestId: request.requestId, drafterVersion: DRAFTER_VERSION, prompt, pack: pack.map(({ libraryId, citation }) => ({ libraryId, citation })), leads: relevantLeads.map((lead) => lead.paper.id) }, null, 2));
    console.log(`Wrote composer prompt and evidence pack (${pack.length} sources) to ${packOnly}`);
    return;
  }

  const fromDraft = option("--from-draft");
  const model = option("--model") || DEFAULT_MODEL;
  const saveDrafts = option("--save-drafts");
  const save = (name, text) => {
    if (!saveDrafts) return;
    fs.mkdirSync(saveDrafts, { recursive: true });
    fs.writeFileSync(path.join(saveDrafts, `${request.requestId}.${name}.txt`), text);
  };
  const call = (name, text) => {
    const reply = compose(text, model);
    console.log(`Tokens ${name}: ${reply.inputTokens} input, ${reply.outputTokens} output`);
    save(`${name}.tokens`, JSON.stringify({ model, inputTokens: reply.inputTokens, outputTokens: reply.outputTokens }));
    return reply.text;
  };
  const raw = fromDraft ? fs.readFileSync(fromDraft, "utf8") : call("composer", prompt);
  save("composer", raw);
  let draft = parseComposerJson(raw);
  if (!process.argv.includes("--no-critic")) {
    const cited = [...new Set((draft.claims ?? []).flatMap((claim) => (claim.evidence ?? []).map((item) => String(item.libraryId))))];
    const fullSources = cited
      .map((id) => papersById.get(id))
      .filter((paper) => paper && localSourceFile(paper) && fs.existsSync(sourcePath(localSourceFile(paper))))
      .map((paper) => ({ libraryId: String(paper.id), citation: paper.citation, pages: allPages(localSourceFile(paper)) }));
    const critic = call("critic", buildCriticPrompt(request, draft, fullSources));
    save("critic", critic);
    draft = parseComposerJson(critic);
  }
  const statementPass = (draft.claims ?? []).length > 0;
  if (statementPass) {
    // One retry: the call is small, and a malformed reply would waste the two large calls before it.
    for (let attempt = 1; ; attempt += 1) {
      const reply = call("statements", buildStatementPrompt(request, draft));
      save("statements", reply);
      try {
        const checked = applyStatementCheck(draft, parseComposerJson(reply));
        draft = checked.draft;
        checked.removed.forEach((item) => console.log(`  NOTE: Statement check removed ${item}`));
        break;
      } catch (error) {
        if (attempt === 2) throw error;
        console.log(`  NOTE: ${error.message} Trying once more.`);
      }
    }
  }
  const createdAt = new Date().toISOString();
  const library = await librarySnapshot(papers);
  const { brief, validation } = await finalizeDraft({
    draft,
    request,
    papersById,
    readPage,
    pageCount,
    briefId: briefIdFor(request.requestId),
    createdAt,
    leads: relevantLeads,
    library,
    libraryReview: (paper) => taxonomyById.get(String(paper.id))?.reviewStatus || "Legacy published record; library summary not full-text reviewed",
    composer: { composer: fromDraft ? "operator-supplied draft" : `claude -p (${model})`, criticPass: !process.argv.includes("--no-critic"), statementPass, sourcesInPack: pack.map((paper) => paper.libraryId) },
  });

  const out = option("--out") || path.join(repoRoot, "pilot-data", "ask-library", "private", "briefs", `${brief.briefId}.json`);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, `${JSON.stringify(brief, null, 2)}\n`);

  const audit = await auditDecisionBrief(brief, { papers, readSourcePage: readPage });
  console.log(`${validation.valid ? "PASS" : "FAIL"} brief structure ${out}`);
  validation.errors.forEach((error) => console.log(`  ERROR: ${error}`));
  console.log(`${audit.valid ? "PASS" : "FAIL"} source-excerpt audit (${audit.excerptsChecked} excerpts checked)`);
  audit.errors.forEach((error) => console.log(`  ERROR: ${error}`));
  console.log(`Tier: ${brief.evidenceConfidence.tier}; claims kept ${brief.claims.length}/${brief.drafter.claimsProposed}; sources ${brief.sources.length}`);
  libraryWarnings(library).forEach((warning) => console.log(`  LIBRARY WARNING: ${warning}`));
  brief.drafter.notes.forEach((note) => console.log(`  NOTE: ${note}`));
  console.log("A named human claim auditor must confirm interpretation fidelity before delivery.");
  if (!validation.valid || !audit.valid) process.exitCode = 1;
}

// Imported by tests for compose(); runs only as a command.
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await run();
