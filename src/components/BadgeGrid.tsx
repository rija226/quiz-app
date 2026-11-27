'use client';

import styled from 'styled-components';
import { BADGES } from '@/lib/badges.data';
import { textStyle } from '@/styles/mixins';
import { BadgeTile } from './BadgeTile';

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: ${({ theme }) => theme.space[4]};
  margin: 0;
  padding: 0;
  list-style: none;
  li {
    display: grid;
    justify-items: center;
    gap: ${({ theme }) => theme.space[2]};
    text-align: center;
  }
  strong {
    ${textStyle('bodySm')};
    font-weight: 700;
  }
  small {
    font-size: 11px;
    line-height: 14px;
    color: ${({ theme }) => theme.colors.text.tertiary};
  }
`;

export function BadgeGrid({ earned }: { earned: string[] }) {
  const sorted = [...BADGES].sort((a, b) => Number(earned.includes(b.code)) - Number(earned.includes(a.code)));
  return (
    <Grid>
      {sorted.map((b) => {
        const has = earned.includes(b.code);
        return (
          <li key={b.code} aria-label={`${b.title}, ${has ? 'osvojeno' : 'zaključano'}: ${b.text}`}>
            <BadgeTile code={b.code} earned={has} />
            <strong>{b.title}</strong>
            <small>{b.text}</small>
          </li>
        );
      })}
    </Grid>
  );
}
