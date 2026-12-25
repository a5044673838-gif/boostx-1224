// boostx-1224 — checker/copier for the boost-x-daily-20261224-2000 entry.
// Validates POSTS.json (four quote posts) and copies it byte for byte to
// the output directory, so the artifact always matches what was checked.
//   MAKEFUN_BOT_DIR    dir holding POSTS.json (default: this file's dir)
//   MAKEFUN_OUTPUT_DIR destination dir (default: /output)
// Exit codes: 0 on success, 1 on any validation or IO problem.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// One quote post URL: the author's handle plus a numeric status id.
const POST_URL = /^https:\/\/x\.com\/ibx1112599\/status\/\d+$/;
const EXPECTED_COUNT = 4;

function fail(message: string): never {
  console.error(`boostx-1224: ${message}`);
  process.exit(1);
}

// Explicit override wins; otherwise use this file's own directory.
function botDir(): string {
  const override = process.env.MAKEFUN_BOT_DIR;
  if (override && override.trim() !== "") return resolve(override);
  return dirname(fileURLToPath(import.meta.url));
}

function outputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override && override.trim() !== "") return resolve(override);
  return "/output";
}

// Validate the record; raw bytes are kept for an exact copy later.
function loadPosts(raw: Buffer): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.toString("utf8"));
  } catch {
    fail("POSTS.json is not valid JSON");
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    fail("POSTS.json must be a JSON object");
  }
  const keys = Object.keys(parsed as Record<string, unknown>);
  if (keys.length !== 1 || keys[0] !== "posts") {
    fail(`POSTS.json must contain only the "posts" key, found: ${keys.join(", ") || "(none)"}`);
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) fail("POSTS.json must contain a \"posts\" array");
  if (posts.length !== EXPECTED_COUNT) {
    fail(`expected exactly ${EXPECTED_COUNT} posts, found ${posts.length}`);
  }
  for (const entry of posts) {
    if (typeof entry !== "string" || !POST_URL.test(entry)) {
      fail(`invalid post URL: ${JSON.stringify(entry)}`);
    }
  }
  if (new Set(posts).size !== posts.length) {
    fail("post URLs must all be different");
  }
  return posts as string[];
}

function main(): void {
  const sourcePath = join(botDir(), "POSTS.json");
  let raw: Buffer;
  try {
    raw = readFileSync(sourcePath);
  } catch {
    fail(`cannot read ${sourcePath}`);
  }
  const posts = loadPosts(raw);
  const destDir = outputDir();
  const destPath = join(destDir, "POSTS.json");
  try {
    mkdirSync(destDir, { recursive: true });
    // Write the original bytes untouched: no re-serialization, so the
    // output can be compared with the source using a plain byte diff.
    writeFileSync(destPath, raw);
  } catch (error) {
    fail(`cannot write ${destPath}: ${(error as Error).message}`);
  }
  console.log(
    `boostx-1224: validated ${posts.length} posts, copied ${raw.length} bytes to ${destPath}`,
  );
}

main();
