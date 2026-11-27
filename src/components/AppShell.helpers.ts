import type { IconName } from './Icon';

export const NAV: { href: string; label: string; icon: IconName; mobile: boolean }[] = [
  { href: '/', label: 'Početna', icon: 'home', mobile: true },
  { href: '/igraj', label: 'Igraj', icon: 'play', mobile: true },
  { href: '/ljestvica', label: 'Ljestvica', icon: 'trophy', mobile: true },
  { href: '/tim', label: 'Tim', icon: 'team', mobile: true },
  { href: '/profil', label: 'Profil', icon: 'user', mobile: true },
  { href: '/postavke', label: 'Postavke', icon: 'gear', mobile: false },
];

/** Game screens have no navigation. */
export const isGameScreen = (path: string) => path.startsWith('/igraj/') || path === '/izazov/igraj';

export const isActive =(path: string, href: string) => (href === '/' ? path === '/' : path.startsWith(href));

export const quizCountdown = (days: number) =>
  days === 0 ? 'Večeras je kviz. Zadnji krug ponavljanja?' : `Još ${days} ${days === 1 ? 'dan' : 'dana'} za trening.`;
