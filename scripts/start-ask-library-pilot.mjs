// Starts the Ask the Library pilot on macOS or Windows (replaces start-ask-library-pilot.ps1).
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolveZoteroBridge } from "./zotero-bridge-path.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const privateRoot = path.join(repoRoot, "pilot-data", "ask-library", "private");
for (const folder of ["requests", "briefs", "audits", "feedback"]) {
  fs.mkdirSync(path.join(privateRoot, folder), { recursive: true });
}

const isWindows = process.platform === "win32";
const bridge = resolveZoteroBridge();
if (bridge.warning) console.warn(`WARNING: ${bridge.warning}`);
if (bridge.command) process.env.ZOTERO_BRIDGE_COMMAND = bridge.command;

console.log(`
ASK THE LIBRARY PILOT
1. Staff enters one de-identified question.
2. Select 'Save question for Codex.'
3. Give the downloaded ATL-R JSON file to the pilot lead (npm run pilot:draft -- <file>).
4. Return here and choose the finished answer file.

Leave this window open. The prototype will open in your browser.
`);

const child = spawn(isWindows ? "npm.cmd" : "npm", ["run", "prototype"], { cwd: repoRoot, stdio: "inherit", shell: isWindows });
child.on("exit", (code) => process.exit(code ?? 1));
