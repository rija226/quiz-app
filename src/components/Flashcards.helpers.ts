/** "Za 1 dan", "Za 3 dana", "Za 14 dana" (Croatian plural), "Opet danas" for 0. */
export function knewLabel(days: number) {
  if (days === 0) return 'Opet danas';
  const one = days % 10 === 1 && days % 100 !== 11;
  return `Za ${days} ${one ? 'dan' : 'dana'}`;
}
