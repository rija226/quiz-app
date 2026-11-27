// Schema and rule checks for data/questions.json.
// Run: npx --yes tsx scripts/validate-questions.ts
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

type Source = { url: string; title: string };
type Group = { id: string; type: string; title: string; solution?: string; acceptedSolutions?: string[]; sources?: Source[] };
type Question = {
  id: string;
  origin: "photo" | "generated";
  photo?: string;
  seenOn: string[];
  round?: string;
  format: "single" | "abc" | "list" | "anagram";
  points?: number;
  groupId?: string;
  options?: string[];
  listItems?: string[];
  category: string;
  tags: string[];
  question: string;
  answer: string;
  acceptedAnswers: string[];
  answerType: "text" | "person" | "place" | "number" | "year";
  numericValue?: number;
  distractors: string[];
  explanation: string;
  clues?: string[];
  difficulty: 1 | 2 | 3;
  derivedFrom?: string;
  verification: { status: "verified" | "conflict" | "needs_review"; sources: Source[]; checkedAt: string; note?: string };
};

const CATEGORIES = ["Geografija", "Povijest", "Sport", "Film i TV", "Glazba", "Znanost", "Književnost", "Umjetnost", "Hrana i piće", "Opće znanje"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Same rules as server-side answer checking: lowercase, strip diacritics and punctuation, collapse spaces. đ -> dj.
export const normalize = (s: string) =>
  s.toLowerCase().replace(/đ/g, "dj").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();

assert.equal(normalize("  Lučić-Baroni! "), "lucic baroni");
assert.equal(normalize("Đakovo"), "djakovo");

const { groups, questions } = JSON.parse(readFileSync("data/questions.json", "utf8")) as { groups: Group[]; questions: Question[] };
const errors: string[] = [];
const err = (id: string, msg: string) => errors.push(`${id}: ${msg}`);
const groupIds = new Set(groups.map((g) => g.id));
const seen = new Set<string>();

for (const g of groups) if (g.solution && !g.sources?.length) err(g.id, "group solution has no source");

for (const q of questions) {
  const id = q.id ?? "(no id)";
  if (seen.has(id)) err(id, "duplicate id");
  seen.add(id);

  for (const f of ["question", "answer", "explanation", "category"] as const) if (!q[f]?.trim()) err(id, `missing ${f}`);
  if (!["photo", "generated"].includes(q.origin)) err(id, "bad origin");
  if (q.origin === "photo" && !q.photo) err(id, "photo question without photo path");
  if (q.origin === "generated" && !questions.some((p) => p.id === q.derivedFrom)) err(id, "generated question needs derivedFrom pointing to an existing question");
  // Generated questions were never asked at a quiz night, so their seenOn is empty.
  if ((q.origin === "photo" && !q.seenOn?.length) || !(q.seenOn ?? []).every((d) => DATE.test(d))) err(id, "bad seenOn");
  const sameAnswer = questions.find((p) => p.id !== id && normalize(p.answer) === normalize(q.answer));
  if (sameAnswer && q.origin === "generated") console.warn(`WARN ${id}: possible duplicate, same answer as ${sameAnswer.id}`);
  if (!CATEGORIES.includes(q.category)) err(id, `unknown category ${q.category}`);
  if (![1, 2, 3].includes(q.difficulty)) err(id, "bad difficulty");
  if (!["single", "abc", "list", "anagram"].includes(q.format)) err(id, "bad format");
  if (q.groupId && !groupIds.has(q.groupId)) err(id, `unknown groupId ${q.groupId}`);

  if ((q.answerType === "number" || q.answerType === "year") && typeof q.numericValue !== "number") err(id, "numericValue required");

  const accepted = new Set([q.answer, ...(q.acceptedAnswers ?? [])].map(normalize));
  if (q.distractors?.length !== 3) err(id, `needs exactly 3 distractors, has ${q.distractors?.length}`);
  for (const d of q.distractors ?? []) if (accepted.has(normalize(d))) err(id, `distractor equals an accepted answer: ${d}`);
  if (new Set(q.distractors?.map(normalize)).size !== q.distractors?.length) err(id, "duplicate distractors");

  // Tragovi: exactly 3 clues, none of which gives away an accepted answer.
  if (q.clues !== undefined) {
    if (q.clues.length !== 3 || q.clues.some((c) => !c.trim())) err(id, "clues must be 3 non-empty strings");
    for (const c of q.clues) for (const a of accepted) if (a.length >= 3 && normalize(c).includes(a)) err(id, `clue gives away the answer: ${c}`);
  }

  if (q.format === "abc") {
    if (!q.options?.length || !q.options.some((o) => accepted.has(normalize(o)))) err(id, "abc options must contain the answer");
  }
  if (q.format === "list") {
    if (!q.listItems?.length) err(id, "list format needs listItems");
    for (const d of q.distractors ?? []) if (q.listItems?.some((i) => normalize(i) === normalize(d))) err(id, `distractor is a list item: ${d}`);
  }

  const v = q.verification;
  if (!v || !["verified", "conflict", "needs_review"].includes(v.status)) err(id, "bad verification.status");
  else {
    if (!DATE.test(v.checkedAt)) err(id, "bad checkedAt");
    if (!v.sources.every((s) => /^https?:\/\//.test(s.url) && s.title)) err(id, "bad source entry");
    const urls = new Set(v.sources.map((s) => s.url));
    // Photo with official answer: 1 source. Generated: 2 independent sources (Wikipedia language versions count as one).
    const independent = new Set(v.sources.map((s) => (/wikipedia\.org/.test(s.url) ? "wikipedia" : new URL(s.url).hostname)));
    if (v.status === "verified") {
      if (q.origin === "photo" && urls.size < 1) err(id, "verified photo question needs >= 1 source");
      if (q.origin === "generated" && independent.size < 2) err(id, "verified generated question needs >= 2 independent sources");
    }
  }
}

const by = (k: (q: Question) => string) => questions.reduce<Record<string, number>>((m, q) => ((m[k(q)] = (m[k(q)] ?? 0) + 1), m), {});
console.log(`${questions.length} questions, ${groups.length} groups`);
console.log("status:", by((q) => q.verification.status));
console.log("category:", by((q) => q.category));
if (errors.length) {
  console.error(`\n${errors.length} error(s):\n` + errors.join("\n"));
  process.exit(1);
}
console.log("OK");
