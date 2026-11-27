import { theme } from '@/styles/theme';

/** Heat class for an accuracy percentage; null (too few answers) uses the lowest class. */
export function heatClass(value: number | null) {
  const steps = theme.colors.heat;
  if (value === null) return { bg: theme.colors.surface.base, fg: theme.colors.text.tertiary };
  return [...steps].reverse().find((s) => value >= s.min) ?? steps[0];
}
