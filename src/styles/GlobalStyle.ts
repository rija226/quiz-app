'use client';

import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  html { -webkit-text-size-adjust: 100%; color-scheme: dark; }

  body {
    margin: 0;
    min-height: 100dvh;
    background: ${({ theme }) => theme.gradient.spotlight}, ${({ theme }) => theme.colors.bg.base};
    background-attachment: fixed;
    color: ${({ theme }) => theme.colors.text.primary};
    font-family: ${({ theme }) => theme.fonts.body};
    font-size: 15px;
    line-height: 22px;
    -webkit-font-smoothing: antialiased;
  }

  h1, h2, h3, h4, p { margin: 0; }

  a { color: ${({ theme }) => theme.colors.blue.bright}; }
  a:hover { color: ${({ theme }) => theme.colors.gold.base}; }

  button, input, select, textarea { font: inherit; color: inherit; }
  button { cursor: pointer; }
  button:disabled { cursor: not-allowed; }

  :focus-visible {
    outline: none;
    box-shadow: ${({ theme }) => theme.glow.focus};
  }

  ::selection { background: ${({ theme }) => theme.colors.gold.base}; color: ${({ theme }) => theme.colors.text.onGold}; }

  /* Smanjeno kretanje: bez pokreta, skaliranja i konfeta. Boje i vremena ostaju. */
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 150ms !important;
      transition-property: opacity, background-color, color, box-shadow !important;
      scroll-behavior: auto !important;
    }
  }

  /* Isto ponašanje kad korisnik uključi „Smanjeno kretanje” u Postavkama. */
  html[data-reduced-motion='true'] *, html[data-reduced-motion='true'] *::before, html[data-reduced-motion='true'] *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 150ms !important;
    transition-property: opacity, background-color, color, box-shadow !important;
  }
`;
