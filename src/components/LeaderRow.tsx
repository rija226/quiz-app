'use client';

import styled from 'styled-components';
import type { LeaderRow as Row } from '@/lib/game';
import { textStyle } from '@/styles/mixins';
import { Avatar } from './Avatar';

const MEDAL = ['gold', 'silver', 'bronze'] as const;

const Item = styled.li<{ $me: boolean; $rank: number }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]};
  min-height: 68px;
  padding: 0 ${({ theme }) => theme.space[4]};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme, $me }) => ($me ? theme.colors.blue.soft : theme.colors.surface.base)};
  box-shadow: ${({ theme, $me, $rank }) =>
    $me ? `inset 0 0 0 2px ${theme.colors.blue.base}` : $rank === 1 ? `inset 0 0 0 1px ${theme.colors.gold.base}` : theme.shadow.hairline};
`;

const Rank = styled.span<{ $rank: number }>`
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  ${textStyle('number')};
  font-size: 13px;
  background: ${({ theme, $rank }) => ($rank <= 3 ? theme.colors.medal[MEDAL[$rank - 1]] : 'transparent')};
  color: ${({ theme, $rank }) => ($rank <= 3 ? theme.colors.text.onLight : theme.colors.text.secondary)};
  box-shadow: ${({ theme, $rank }) => ($rank <= 3 ? 'none' : theme.shadow.hairline)};
`;

const Name = styled.span`
  flex: 1;
  display: grid;
  strong {
    ${textStyle('bodyLg')};
    font-weight: 800;
  }
  small {
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.text.tertiary};
  }
`;

const Points = styled.span<{ $first: boolean }>`
  ${textStyle('displaySm')};
  color: ${({ theme, $first }) => ($first ? theme.colors.gold.base : theme.colors.text.primary)};
`;

export const LeaderList = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export function LeaderRow({ row, rank, me, sub }: { row: Row; rank: number; me: boolean; sub?: string }) {
  return (
    <Item $me={me} $rank={rank}>
      <Rank $rank={rank}>{rank}</Rank>
      <Avatar nickname={row.nickname} color={row.avatar_color} url={row.avatar_url} size={40} me={me} />
      <Name>
        <strong>
          {row.nickname}
          {me && ' (ti)'}
        </strong>
        <small>{sub ?? `${row.correct} točnih`}</small>
      </Name>
      <Points $first={rank === 1}>{row.points.toLocaleString('hr')}</Points>
    </Item>
  );
}
