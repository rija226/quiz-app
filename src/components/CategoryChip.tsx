'use client';

import styled from 'styled-components';
import { textStyle } from '@/styles/mixins';
import { categoryColors } from './CategoryChip.helpers';

const Chip = styled.span<{ $color: string; $soft: string }>`
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: ${({ theme }) => theme.space[2]};
  height: 28px;
  padding: 0 ${({ theme }) => theme.space[3]};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ $soft }) => $soft};
  color: ${({ $color }) => $color};
  ${textStyle('bodySm')};
  font-weight: 700;
  &::before {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: currentColor;
  }
`;

export function CategoryChip({ category }: { category: string }) {
  const { color, soft } = categoryColors(category);
  return (
    <Chip $color={color} $soft={soft}>
      {category}
    </Chip>
  );
}
