import assert from "node:assert/strict";
import test from "node:test";
import { composerEnv } from "../ask-library-draft.mjs";

test("the composer child gets the login but no API key or parent-session variables", () => {
  const env = composerEnv({ PATH: "/bin", ANTHROPIC_API_KEY: "x", ANTHROPIC_BASE_URL: "y", CLAUDECODE: "1", CLAUDE_CODE_OAUTH_TOKEN: "t" });
  assert.deepEqual(env, { PATH: "/bin", CLAUDE_CODE_OAUTH_TOKEN: "t", DISABLE_PROMPT_CACHING: "1" });
});
