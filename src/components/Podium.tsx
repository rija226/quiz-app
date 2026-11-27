'use client';

import styled from 'styled-components';
import type { LeaderRow } from '@/lib/game';
import { textStyle } from '@/styles/mixins';
import { Avatar } from './Avatar';

const MEDAL = ['gold', 'silver', 'bronze'] as const;
const HEIGHT = [80, 112, 60]; // 2nd, 1st, 3rd (mobile); desktop is taller
const ORDER = [1, 0, 2];

const Stage = styled.ol`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  align-items: end;
  gap: ${({ theme }) => theme.space[3]};
  max-width: 620px;
  width: 100%;
  margin: 0 auto;
  padding: 0;
  list-style: none;
`;

const Place = styled.li`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space[2]};
  text-align: center;
  min-width: 0;
  strong {
    ${textStyle('bodyMd')};
    font-weight: 800;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  small {
    ${textStyle('number')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

const Block = styled.div<{ $medal: (typeof MEDAL)[number]; $h: number; $first: boolean }>`
  width: 100%;
  height: ${({ $h }) => $h}px;
  display: grid;
  place-items: start center;
  padding-top: ${({ theme }) => theme.space[2]};
  border-radius: 14px 14px 0 0;
  background: linear-gradient(180deg, ${({ theme, $medal }) => theme.colors.medal[$medal]}, ${({ theme }) => theme.colors.surface.base});
  box-shadow: ${({ theme, $first }) => ($first ? theme.glow.gold : 'none')};
  color: ${({ theme }) => theme.colors.text.onLight};
  ${textStyle('displaySm')};
  ${({ theme }) => theme.media.desktop} {
    height: ${({ $h }) => Math.round($h * 1.2)}px;
  }
`;

/** Top three as a podium: 2nd, 1st, 3rd. */
export function Podium({ rows, meId }: { rows: LeaderRow[]; meId: string }) {
  return (
    <Stage aria-label="Prva tri mjesta">
      {ORDER.filter((i) => rows[i]).map((i) => (
        <Place key={rows[i].user_id} style={{ gridColumn: ORDER.indexOf(i) + 1, gridRow: 1 }}>
          <Avatar nickname={rows[i].nickname} color={rows[i].avatar_color} url={rows[i].avatar_url} size={i === 0 ? 64 : 52} me={rows[i].user_id === meId} />
          <strong>{rows[i].nickname}</strong>
          <small>{rows[i].points.toLocaleString('hr')}</small>
          <Block $medal={MEDAL[i]} $h={HEIGHT[ORDER.indexOf(i)]} $first={i === 0} aria-label={`${i + 1}. mjesto`}>
            {i + 1}
          </Block>
        </Place>
      ))}
    </Stage>
  );
}
