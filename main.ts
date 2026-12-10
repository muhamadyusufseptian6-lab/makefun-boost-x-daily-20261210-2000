// Boost-X entry program (Node 22, standard library only).
//
// It copies POSTS.json from the repository root into the output directory
// and exits 0. That is the whole job: the entry is the posts themselves —
// up to 4 posts of my own on X (@budipetirr), each a quote of, or a direct
// reply to, a different one of make.fun's newest posts on x.com/makefunai,
// each in words of its own carrying make.fun and my play code, with each
// answered make.fun post liked from the same account. The house reads
// POSTS.json from this repository and the posts' reposts, quotes and likes
// from X; nothing this program writes is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// POSTS.json must name 1 to 4 of my own X posts, each a status URL:
// https://x.com/<handle>/status/<id> (twitter.com also passes).
const POST_RE = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;

const postsPath = join(BOT_DIR, 'POSTS.json');
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(postsPath, 'utf8'));
} catch (err) {
  console.error(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
const posts = (parsed as { posts?: unknown }).posts;
if (
  !Array.isArray(posts) ||
  posts.length < 1 ||
  posts.length > 4 ||
  posts.some((p) => typeof p !== 'string' || !POST_RE.test(p))
) {
  console.error('POSTS.json must be {"posts": [...]} with 1 to 4 X status URLs.');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(postsPath, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
