// Entry program for the boost-x-daily-20261225-2000 bounty.
// The scored artifacts are the X posts listed in POSTS.json; this
// program simply mirrors that list into the output directory so the
// grader can read exactly what the repository declares.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const parsed: unknown = JSON.parse(raw);

if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  throw new Error("POSTS.json must hold an object with a posts array");
}

const posts = (parsed as { posts: unknown[] }).posts;
for (const post of posts) {
  if (typeof post !== "string" || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(post)) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
}
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected 1 to 4 posts, found ${posts.length}`);
}
if (new Set(posts).size !== posts.length) {
  throw new Error("POSTS.json lists the same post more than once");
}

mkdirSync(outputDir, { recursive: true });
// Re-serialise from the validated list so both grader runs emit
// byte-identical output regardless of the source file's spacing.
writeFileSync(join(outputDir, "POSTS.json"), JSON.stringify({ posts }) + "\n");
