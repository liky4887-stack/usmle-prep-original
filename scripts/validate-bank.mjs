// Fails CI if any question in src/data/bank.json lacks provenance, review, or valid structure.
import { readFileSync } from "node:fs";
const bank = JSON.parse(readFileSync(new URL("../src/data/bank.json", import.meta.url), "utf8"));
let bad = 0;
for (const q of bank.questions) {
  const errs = [];
  if (!q.id || !q.stem || q.stem.length < 10) errs.push("stem");
  if (!Array.isArray(q.options) || q.options.length < 2) errs.push("options");
  else if (!q.options.some((o) => o.id === q.correctId)) errs.push("correctId");
  if (!q.explanation) errs.push("explanation");
  if (!q.objective) errs.push("objective");
  if (!q.topic) errs.push("topic");
  if (!q.provenance?.author || !q.provenance?.license) errs.push("provenance");
  if (q.provenance && !q.provenance.fixture && !q.provenance.reviewed) errs.push("not reviewed");
  if (errs.length) { bad++; console.error(`question ${q.id ?? "?"}: ${errs.join(", ")}`); }
}
console.log(`bank: ${bank.questions.length} questions, ${bad} invalid`);
process.exit(bad ? 1 : 0);
