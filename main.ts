// Boost X entry: validate POSTS.json, then copy it into the output folder.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const sourcePath = join(botDir, "POSTS.json");

// Read the raw file so the copy stays byte-for-byte identical.
const raw = readFileSync(sourcePath, "utf8");
const data = JSON.parse(raw);

if (!data || !Array.isArray(data.posts)) {
  throw new Error('POSTS.json must contain a "posts" array');
}

const posts: unknown[] = data.posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected 1-4 posts, found ${posts.length}`);
}

// Every entry must be a valid x.com status URL.
const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    throw new Error(`invalid post URL: ${String(post)}`);
  }
}

// Duplicates would waste a slot, so reject them early.
if (new Set(posts).size !== posts.length) {
  throw new Error("posts must not contain duplicates");
}

// Make sure the output directory exists before writing.
mkdirSync(outputDir, { recursive: true });
const targetPath = join(outputDir, "POSTS.json");
writeFileSync(targetPath, raw);

console.log(`boost-x entry: copied POSTS.json with ${posts.length} post(s)`);
