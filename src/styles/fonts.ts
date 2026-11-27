import { Manrope, Unbounded } from 'next/font/google';

// Oba fonta moraju imati latin-ext zbog č ć đ š ž.
export const fontDisplay = Unbounded({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

export const fontBody = Manrope({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-body',
  display: 'swap',
});

/** Stavi na <html className={fontVariables}> u app/layout.tsx. */
export const fontVariables = `${fontDisplay.variable} ${fontBody.variable}`;
