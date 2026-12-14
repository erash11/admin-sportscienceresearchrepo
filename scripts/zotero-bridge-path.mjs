// Finds the zotero-bridge command: ZOTERO_BRIDGE_COMMAND if set, else the sibling
// ZoteroInjestion checkout's virtual environment (bin/ on macOS, Scripts\*.exe on Windows).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isWindows = process.platform === "win32";

function isRunnableFile(candidate) {
  try {
    if (!fs.statSync(candidate).isFile()) return false;
    if (!isWindows) fs.accessSync(candidate, fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

// Returns { command, warning }. command is "" when no usable bridge was found.
export function resolveZoteroBridge(env = process.env) {
  const configured = env.ZOTERO_BRIDGE_COMMAND;
  if (configured) {
    const onPath = !configured.includes(path.sep) && !configured.includes("/")
      && spawnSync(isWindows ? "where" : "which", [configured], { encoding: "utf8" }).status === 0;
    return onPath || isRunnableFile(configured)
      ? { command: configured, warning: "" }
      : { command: configured, warning: "ZOTERO_BRIDGE_COMMAND is set but is not a runnable file. Private Zotero retrieval will fail until it is corrected." };
  }
  const venv = path.join(path.dirname(repoRoot), "ZoteroInjestion", ".venv");
  const bridge = isWindows ? path.join(venv, "Scripts", "zotero-bridge.exe") : path.join(venv, "bin", "zotero-bridge");
  return isRunnableFile(bridge)
    ? { command: bridge, warning: "" }
    : { command: "", warning: "Zotero bridge not found beside this repository. Set ZOTERO_BRIDGE_COMMAND if private Zotero retrieval is required." };
}
