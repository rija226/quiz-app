import type { AnswerResult } from '@/lib/game';

/** 1886 -> "1886." for years, 1338 -> "1.338" for numbers. */
export const formatValue = (v: number, isYear: boolean) => (isYear ? `${v}.` : v.toLocaleString('hr'));

/** Starting value of the slider: the middle of the range, on a step. */
export const startValue = ({ min, max, step }: { min: number; max: number; step: number }) => Math.round((min + max) / 2 / step) * step;

/** Clamp to the slider range; empty or invalid text keeps the previous value. */
export function parseValue(text: string, fallback: number, range: { min: number; max: number }) {
  const n = Number(text.replace(/\s/g, '').replace(/\./g, '').replace(',', '.'));
  if (text.trim() === '' || !Number.isFinite(n)) return fallback;
  return Math.min(range.max, Math.max(range.min, Math.round(n)));
}

/** Heading of the result card: graded by closeness, never by colour alone. */
export function estimateLabel(e: NonNullable<AnswerResult['estimate']>, correct: boolean) {
  if (e.off === 0) return '✓ Pogodak!';
  if (correct) return '✓ Vrlo blizu';
  return e.closeness > 0 ? '≈ Blizu' : '✕ Predaleko';
}

/** "Promašaj: 16 godina" / "Pogodak u broj!" */
export function offLine(e: NonNullable<AnswerResult['estimate']>, isYear: boolean) {
  if (e.off === 0) return 'Pogodak u broj!';
  if (!isYear) return `Promašaj: ${e.off.toLocaleString('hr')}`;
  const n = e.off;
  const word = n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'godine' : 'godina';
  return `Promašaj: ${n} ${word}`;
}
