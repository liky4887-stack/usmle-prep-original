#!/usr/bin/env node
import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > -1 ? process.argv[i + 1] : d;
};

const input = arg("input");
const imagesDir = arg("images");
const out = arg("out", "src/data/bank.json");
const publicImages = arg("publicImages", "public/question-images");

if (!input) {
  console.error("Usage: node scripts/import-licensed-bank.mjs --input licensed.json --images ./images");
  process.exit(1);
}

const raw = JSON.parse(await readFile(input, "utf8"));
const records = Array.isArray(raw) ? raw : raw.questions ?? [];
const existing = existsSync(out) ? JSON.parse(await readFile(out, "utf8")) : { version: 1, questions: [] };

const seen = new Set(existing.questions.map((q) => String(q.id)));
const keep = [...existing.questions];
const errors = [];

for (const [i, q] of records.entries()) {
  const w = `rec ${i} id=${q?.id ?? "?"}`;
  const e = [];

  if (!q.id) e.push("id");
  if (!q.stem || q.stem.length < 10) e.push("stem");
  if (!Array.isArray(q.options) || q.options.length < 2) e.push("options");
  else if (!q.options.every((o) => o && o.id && o.text)) e.push("options.id/text");
  if (!q.correctId || !q.options?.some((o) => o.id === q.correctId)) e.push("correctId");
  if (!q.explanation) e.push("explanation");
  if (!q.objective) e.push("objective");
  if (!q.topic) e.push("topic");
  if (!q.provenance?.author || !q.provenance?.license) e.push("provenance");
  if (q.provenance && !q.provenance.fixture && !q.provenance.reviewed) e.push("not reviewed");
  if (seen.has(String(q.id))) e.push("duplicate id");

  let imagePath = null;
  if (q.image) {
    if (!imagesDir) e.push("image but no --images");
    else {
      const src = path.join(imagesDir, path.basename(q.image));
      if (!existsSync(src)) e.push(`image missing ${src}`);
      else {
        await mkdir(publicImages, { recursive: true });
        const dest = path.join(publicImages, path.basename(src));
        await copyFile(src, dest);
        imagePath = "/" + path.relative("public", dest).split(path.sep).join("/");
      }
    }
  }

  if (e.length) { errors.push(`${w}: ${e.join(", ")}`); continue; }

  seen.add(String(q.id));
  keep.push({
    id: String(q.id),
    stem: q.stem,
    options: q.options,
    correctId: q.correctId,
    explanation: q.explanation,
    objective: q.objective,
    topic: q.topic,
    system: q.system ?? null,
    difficulty: q.difficulty ?? null,
    tags: q.tags ?? [],
    image: imagePath,
    provenance: {
      author: q.provenance.author,
      license: q.provenance.license,
      reviewed: Boolean(q.provenance.reviewed),
      fixture: Boolean(q.provenance.fixture),
      source: q.provenance.source ?? null,
    },
  });
}

if (errors.length) {
  console.error(`Rejected ${errors.length}:`);
  for (const err of errors.slice(0, 50)) console.error(" - " + err);
  process.exit(1);
}

await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, JSON.stringify({ ...existing, questions: keep }, null, 2));
console.log(`Wrote ${keep.length} questions to ${out}`);
