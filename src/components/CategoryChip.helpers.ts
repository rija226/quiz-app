import { categories, categorySoft } from '@/styles/theme';

/** Color for a category label as stored in questions.json ("Film i TV"); falls back to Opće znanje. */
export function categoryColors(label: string) {
  const color = Object.values(categories).find((c) => c.label === label)?.color ?? categories.opceZnanje.color;
  return { color, soft: categorySoft(color) };
}
