/**
 * Opće neznanje: tema za styled-components.
 * Izvor istine za boje, tipografiju, razmake, sjene, sjaj i animacije.
 * Svaka vrijednost odgovara tokenu na platnu dizajna (stranica „Dizajn sustav”).
 * Ne dodaji boje izvan teme; ako treba nova, prvo je dodaj ovdje.
 */

export const colors = {
  bg: {
    deep: '#060A1F', // okvir stranice, iza reflektora
    base: '#0B1233', // zadana pozadina ekrana
    raised: '#111A42', // ploče, bočni izbornik, sekcije
  },
  surface: {
    base: '#16204D', // kartice, ponuđeni odgovori
    hover: '#1E2A5E', // prelazak mišem, pritisak
    border: '#2B3874', // tanke linije, rubovi polja
  },
  text: {
    primary: '#F4F6FF', // 17,0:1 na bg.base
    secondary: '#B4BEE3', // 9,9:1 na bg.base
    tertiary: '#8A95C2', // 6,2:1 na bg.base, 5,3:1 na surface.base
    onGold: '#1A1300', // tekst na zlatnim gumbima, 11,5:1
    onLight: '#0B1233', // tekst na avatarima i svijetlim ćelijama
  },
  gold: {
    base: '#F7C548', // glavni gumbi, bodovi, pobjede
    light: '#FFD66B', // vrh prijelaza na glavnom gumbu
    deep: '#D99A1E', // pritisnuto, kraj prijelaza
    onLight: '#A86F0C', // zlatna na svijetloj podlozi (logo)
    soft: 'rgba(247,197,72,.14)',
  },
  blue: {
    base: '#3D8BFF', // fokus, sjaj, ikone, rubovi (ne za sitni tekst)
    bright: '#7CB8FF', // plavi tekst i poveznice
    deep: '#2E5FD0', // prijelaz u ikoni aplikacije
    soft: 'rgba(61,139,255,.16)',
  },
  state: {
    locked: '#FF9F1C',
    lockedSoft: 'rgba(255,159,28,.16)',
    correct: '#2FD67E',
    correctSoft: 'rgba(47,214,126,.16)',
    onCorrect: '#06210F',
    wrong: '#FF5A67',
    wrongSoft: 'rgba(255,90,103,.16)',
    onWrong: '#2A0509',
  },
  medal: {
    gold: '#F7C548',
    silver: '#C9D1EE',
    bronze: '#D4A373',
  },
  /** Ljestvica za toplinsku kartu tima (5 razreda, tekst prolazi AA u svakom). */
  heat: [
    { min: 0, bg: '#1E2A5E', fg: '#F4F6FF', label: '<40' },
    { min: 40, bg: '#5A4A2E', fg: '#F4F6FF', label: '40' },
    { min: 55, bg: '#8A6A22', fg: '#F4F6FF', label: '55' },
    { min: 70, bg: '#D9A43A', fg: '#1A1300', label: '70' },
    { min: 85, bg: '#FFD66B', fg: '#1A1300', label: '85+' },
  ],
  /** Boje avatara koje član može odabrati. */
  avatar: ['#F7C548', '#4F8BFF', '#FF7A59', '#A77BFF', '#2EC4B6', '#9BE15D', '#FF6FAE', '#D4A373'],
} as const;

/** Kategorije kviza. Ključ je stabilan ID u bazi, label je tekst u sučelju. */
export const categories = {
  geografija: { label: 'Geografija', color: '#33D1C0' },
  povijest: { label: 'Povijest', color: '#D4A373' },
  sport: { label: 'Sport', color: '#9BE15D' },
  filmTv: { label: 'Film i TV', color: '#FF6FAE' },
  glazba: { label: 'Glazba', color: '#B18CFF' },
  znanost: { label: 'Znanost', color: '#55B8FF' },
  knjizevnost: { label: 'Književnost', color: '#FF8466' },
  umjetnost: { label: 'Umjetnost', color: '#E879F9' },
  hranaPice: { label: 'Hrana i piće', color: '#E9C46A' },
  opceZnanje: { label: 'Opće znanje', color: '#A9B8E6' },
} as const;

export type CategoryKey = keyof typeof categories;

/** Ispuna oznake kategorije: ista boja na 14 % neprozirnosti. */
export const categorySoft = (hex: string, alpha = 0.14) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
};

export const fonts = {
  // Varijable postavlja next/font u src/styles/fonts.ts
  display: "var(--font-display), 'Unbounded', system-ui, sans-serif",
  body: "var(--font-body), 'Manrope', system-ui, sans-serif",
  mono: "ui-monospace, 'JetBrains Mono', monospace",
} as const;

/** Tekstualni stilovi: [font, veličina, visina retka, debljina, razmak slova]. */
export const text = {
  displayXl: { font: 'display', size: '48px', line: '52px', weight: 800, tracking: '-0.01em' }, // veliki bodovi
  displayLg: { font: 'display', size: '32px', line: '40px', weight: 700, tracking: '0' }, // „Točno!”, naslovi stranica
  displayMd: { font: 'display', size: '24px', line: '32px', weight: 700, tracking: '0' }, // tekst pitanja na mobitelu
  displaySm: { font: 'display', size: '18px', line: '24px', weight: 700, tracking: '0' }, // naslovi sekcija
  bodyLg: { font: 'body', size: '17px', line: '26px', weight: 500, tracking: '0' },
  bodyMd: { font: 'body', size: '15px', line: '22px', weight: 500, tracking: '0' },
  bodySm: { font: 'body', size: '13px', line: '18px', weight: 600, tracking: '0' },
  label: { font: 'body', size: '12px', line: '16px', weight: 800, tracking: '0.08em', upper: true },
  number: { font: 'body', size: '15px', line: '20px', weight: 700, tracking: '0', tabular: true },
} as const;

export type TextStyle = keyof typeof text;

/** Razmaci na bazi 4 px. Rub ekrana space[5], unutar kartice space[6], između kartica space[4]. */
export const space = ['0px', '4px', '8px', '12px', '16px', '20px', '24px', '32px', '40px', '56px', '72px'] as const;

export const radius = {
  sm: '8px', // oznake, slova A–D
  md: '12px', // polja za unos, mali gumbi
  lg: '16px', // ponuđeni odgovori, retci ljestvice
  xl: '24px', // kartice
  pill: '999px', // gumbi, oznake, niz
} as const;

export const shadow = {
  card: '0 8px 24px rgba(0,0,0,.35)',
  raised: '0 16px 40px rgba(0,0,0,.45)',
  highlight: 'inset 0 1px 0 rgba(255,255,255,.06)',
  hairline: 'inset 0 0 0 1px #2B3874',
  border: 'inset 0 0 0 2px #2B3874',
  goldButton: 'inset 0 1px 0 rgba(255,255,255,.5), 0 8px 24px rgba(247,197,72,.3)',
} as const;

/** Sjaj samo za trenutke u igri i fokus. U mirovanju ništa ne svijetli. */
export const glow = {
  gold: '0 0 0 2px #F7C548, 0 0 28px rgba(247,197,72,.45)',
  blue: '0 0 0 2px #3D8BFF, 0 0 28px rgba(61,139,255,.45)',
  focus: '0 0 0 2px #3D8BFF, 0 0 0 6px rgba(61,139,255,.25)',
  locked: '0 0 0 2px #FF9F1C, 0 0 32px rgba(255,159,28,.55)',
  correct: '0 0 0 2px #2FD67E, 0 0 32px rgba(47,214,126,.5)',
  wrong: '0 0 0 2px #FF5A67, 0 0 32px rgba(255,90,103,.45)',
} as const;

export const gradient = {
  /** Plavi reflektor odozgo, na svakom ekranu. */
  spotlight: 'radial-gradient(ellipse 90% 40% at 50% -6%, rgba(61,139,255,.32), transparent 70%)',
  /** Zlatni snop za izazov, rezultat i profil. */
  goldBeam: 'radial-gradient(ellipse 80% 35% at 50% 2%, rgba(247,197,72,.22), transparent 70%)',
  /** Reflektor mijenja boju s fazom pitanja. */
  phase: {
    idle: 'rgba(61,139,255,.32)',
    locked: 'rgba(255,159,28,.30)',
    correct: 'rgba(47,214,126,.28)',
    wrong: 'rgba(255,90,103,.26)',
  },
  goldButton: 'linear-gradient(180deg, #FFD66B, #F7C548 45%, #E5AE2E)',
  goldTile: 'linear-gradient(160deg, #F7C548, #D99A1E)',
  appIcon: 'radial-gradient(circle at 50% 0%, #2E5FD0 0%, #121C4E 55%, #070B22 100%)',
} as const;

export const motion = {
  duration: {
    fast: 120,
    base: 200,
    slow: 320,
    reveal: 450,
    lock: 800, // koliko dugo odgovor stoji zaključan prije otkrivanja
    celebrate: 1200,
  },
  easing: {
    standard: 'cubic-bezier(.2,.8,.2,1)',
    pop: 'cubic-bezier(.34,1.56,.64,1)',
    exit: 'cubic-bezier(.4,0,1,1)',
  },
} as const;

export const size = {
  touch: '44px', // najmanja dodirna površina
  option: '64px', // visina ponuđenog odgovora
  input: '56px',
  button: '56px',
  buttonHero: '72px', // „Nastavi učenje”
  tabBar: '84px',
  sidebar: '240px',
  phone: '390px',
  content: '1100px',
} as const;

export const breakpoint = {
  tablet: '768px',
  desktop: '1024px',
  wide: '1280px',
} as const;

export const media = {
  tablet: `@media (min-width: ${breakpoint.tablet})`,
  desktop: `@media (min-width: ${breakpoint.desktop})`,
  wide: `@media (min-width: ${breakpoint.wide})`,
  reducedMotion: '@media (prefers-reduced-motion: reduce)',
} as const;

export const zIndex = {
  tabBar: 20,
  sheet: 30,
  toast: 40,
  celebration: 50,
} as const;

export const theme = {
  colors,
  categories,
  fonts,
  text,
  space,
  radius,
  shadow,
  glow,
  gradient,
  motion,
  size,
  breakpoint,
  media,
  zIndex,
} as const;

export type AppTheme = typeof theme;
export default theme;
