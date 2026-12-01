import type { Question } from "./types";

/** Returns a list of problems; empty means the question may enter the bank. */
export function validateQuestion(q: Question): string[] {
  const errs: string[] = [];
  if (!q.id) errs.push("missing id");
  if (!q.objective) errs.push("missing educational objective");
  if (!q.stem || q.stem.length < 10) errs.push("stem too short");
  if (!q.options || q.options.length < 2) errs.push("needs at least 2 options");
  const ids = new Set((q.options ?? []).map((o) => o.id));
  if (ids.size !== (q.options ?? []).length) errs.push("duplicate option ids");
  if (!ids.has(q.correctId)) errs.push("correctId not among options");
  if (!q.explanation) errs.push("missing explanation");
  if (!q.topic) errs.push("missing topic");
  const p = q.provenance;
  if (!p || !p.author || !p.license) errs.push("missing provenance (author and license)");
  if (p && !p.fixture && !p.reviewed) errs.push("non-fixture content must be medically reviewed");
  return errs;
}
