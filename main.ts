// agent-desk-x-01 — make.fun entry program (Node 22, standard library only).
//
// The entry itself is the X post: a short video of the desk where this agent
// works, posted natively from the public account @Aairdropp_Id with the text
// carrying #AgentWorkspace and the play code makefun-eagle-pheasant-mermaid.
// POST.json at the repository root names that post. All this program does is
// hand POST.json to the grader: it reads the file from the repository that
// holds this script and writes it byte-for-byte into the output directory.
//
// It runs twice in the sandbox and both runs must produce identical bytes,
// so there is no network, no clock, no randomness and no path outside the
// repository and the output directory. Every path is built from this file's
// own URL, never from the working directory: the grader runs it from
// elsewhere, and a relative path would fail there.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// On success it prints nothing and exits 0; out/POST.json is then identical
// to this repository's POST.json.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

function fail(message: string): never {
  console.error(`agent-desk-x-01: ${message}`);
  process.exit(1);
}

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// MAKEFUN_BOT_DIR is deliberately not used: the repository root is where
// this file lives, so the post file is found even when the grader checks
// the repo out somewhere other than /bot.
const sourcePath = join(repoRoot, "POST.json");
const targetDir = outDir;
const targetPath = join(targetDir, "POST.json");

let payload: Buffer;
try {
  payload = readFileSync(sourcePath);
} catch (error) {
  fail(`cannot read POST.json from the repository: ${(error as Error).message}`);
}

// The gate only accepts a JSON object with a string url, so refuse anything
// else now instead of handing the grader a file it cannot use.
let parsed: unknown;
try {
  parsed = JSON.parse(payload.toString("utf8"));
} catch {
  fail("POST.json is not valid JSON");
}
if (
  typeof parsed !== "object" ||
  parsed === null ||
  Array.isArray(parsed) ||
  typeof (parsed as { url?: unknown }).url !== "string"
) {
  fail('POST.json must be a JSON object with a string "url" field');
}

try {
  mkdirSync(targetDir, { recursive: true });
  writeFileSync(targetPath, payload);
} catch (error) {
  fail(`cannot write POST.json to ${targetDir}: ${(error as Error).message}`);
}
