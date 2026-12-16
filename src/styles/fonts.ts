import { Roboto } from 'next/font/google';

// Jedan varijabilni font za cijelo sučelje. Mora imati latin-ext zbog č ć đ š ž.
const roboto = Roboto({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-roboto',
  display: 'swap',
});

/** Stavi na <html className={fontVariables}> u app/layout.tsx. */
export const fontVariables = roboto.variable;
