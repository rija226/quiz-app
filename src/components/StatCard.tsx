'use client';

import styled from 'styled-components';
import { textStyle } from '@/styles/mixins';

const Box = styled.div<{ $color: 'gold' | 'amber' }>`
  display: grid;
  gap: ${({ theme }) => theme.space[1]};
  padding: ${({ theme }) => theme.space[4]};
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.surface.base};
  box-shadow: ${({ theme }) => theme.shadow.hairline};
  span {
    ${textStyle('label')};
    color: ${({ theme }) => theme.colors.text.tertiary};
  }
  strong {
    ${textStyle('displayLg')};
    font-size: 40px;
    line-height: 44px;
    color: ${({ theme, $color }) => ($color === 'gold' ? theme.colors.gold.base : theme.colors.state.locked)};
  }
  small {
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

export const StatGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[3]};
`;

export function StatCard({ label, value, text, sub, color = 'gold' }: { label: string; value: string | number; text: string; sub?: string; color?: 'gold' | 'amber' }) {
  return (
    <Box $color={color}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{text}</small>
      {sub && <small>{sub}</small>}
    </Box>
  );
}
