import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const server = await readFile(new URL("../server.mjs", import.meta.url), "utf8");
const html = await readFile(new URL("../public/index.html", import.meta.url), "utf8");

assert.match(server, /qwen\/qwen3\.6-plus/);
assert.match(server, /OPENROUTER_API_KEY/);
assert.match(server, /https:\/\/openrouter\.ai\/api\/v1\/chat\/completions/);

for (const phrase of [
  "headline",
  "Problem",
  "Solution",
  "Three benefits",
  "Use case for Elchai Group",
  "Final recommendation"
]) {
  assert.match(html, new RegExp(phrase, "i"));
}

console.log("Smoke checks passed");
