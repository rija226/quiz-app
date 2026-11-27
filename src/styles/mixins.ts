import { css } from 'styled-components';
import { theme, type TextStyle } from './theme';

/** Primjena tekstualnog stila iz teme: ${textStyle('displayMd')} */
export const textStyle = (name: TextStyle) => {
  const t = theme.text[name] as {
    font: 'display' | 'body';
    size: string;
    line: string;
    weight: number;
    tracking: string;
    upper?: boolean;
    tabular?: boolean;
  };
  return css`
    font-family: ${theme.fonts[t.font]};
    font-size: ${t.size};
    line-height: ${t.line};
    font-weight: ${t.weight};
    letter-spacing: ${t.tracking};
    ${t.upper ? 'text-transform: uppercase;' : ''}
    ${t.tabular ? 'font-variant-numeric: tabular-nums;' : ''}
  `;
};

/** Pozadina ekrana: reflektor + osnovna boja. */
export const screenBackground = (beam: 'blue' | 'gold' = 'blue') => css`
  background: ${beam === 'gold' ? `${theme.gradient.goldBeam}, ` : ''}${theme.gradient.spotlight}, ${theme.colors.bg.base};
`;

/** Vidljiv fokus za tipkovnicu na svim interaktivnim elementima. */
export const focusRing = css`
  &:focus-visible {
    outline: none;
    box-shadow: ${theme.glow.focus};
  }
`;

/** Sakriva element vizualno, ali ga ostavlja čitačima zaslona. */
export const visuallyHidden = css`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
`;
