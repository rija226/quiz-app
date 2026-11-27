// Server-side checking of a typed answer (rules in CLAUDE.md, "Answer variants and answer checking").

export type CheckableQuestion = {
  answer: string;
  acceptedAnswers: string[];
  distractors: string[];
  answerType: 'text' | 'person' | 'place' | 'number' | 'year';
  numericValue?: number;
};

/** Lowercase, no punctuation or extra spaces, no diacritics. đ gives two variants: "dj" and "d". */
export function normalizeVariants(s: string): string[] {
  const base = s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const fold = (x: string) => x.normalize('NFD').replace(/\p{M}/gu, '');
  return [...new Set([fold(base.replace(/đ/g, 'dj')), fold(base.replace(/đ/g, 'd'))])];
}

export function levenshtein(a: string, b: string) {
  const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

export function checkTypedAnswer(input: string, q: CheckableQuestion): { correct: boolean; typo?: boolean } {
  const inputs = normalizeVariants(input).filter(Boolean);
  if (!inputs.length) return { correct: false };

  let accepted = [q.answer, ...q.acceptedAnswers].flatMap(normalizeVariants);
  if (q.answerType === 'person') accepted = [...accepted, ...accepted.map((a) => a.split(' ').at(-1)!)];
  if (inputs.some((i) => accepted.includes(i))) return { correct: true };

  if (q.answerType === 'number' || q.answerType === 'year') {
    const n = Number(inputs[0].replace(/\s/g, ''));
    return { correct: q.numericValue !== undefined && n === q.numericValue };
  }

  let best = Infinity;
  for (const c of accepted) {
    if (c.length < 4) continue;
    const limit = c.length <= 8 ? 1 : 2;
    for (const i of inputs) {
      const d = levenshtein(i, c);
      if (d <= limit) best = Math.min(best, d);
    }
  }
  if (best === Infinity) return { correct: false };

  const distractors = q.distractors.flatMap(normalizeVariants);
  if (distractors.some((d) => inputs.some((i) => levenshtein(i, d) <= best))) return { correct: false };
  return { correct: true, typo: true };
}
