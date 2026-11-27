'use client';

import styled from 'styled-components';
import { BADGES } from '@/lib/badges.data';
import { Icon, type IconName } from './Icon';

const Tile = styled.span<{ $earned: boolean; $size: number }>`
  position: relative;
  display: grid;
  place-items: center;
  flex: none;
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: ${({ $size }) => Math.round($size * 0.3)}px;
  background: ${({ theme, $earned }) => ($earned ? theme.gradient.goldTile : theme.colors.surface.base)};
  box-shadow: ${({ theme, $earned }) => ($earned ? `${theme.shadow.highlight}, ${theme.glow.gold}` : theme.shadow.border)};
  color: ${({ theme, $earned }) => ($earned ? theme.colors.text.onGold : theme.colors.text.tertiary)};
  opacity: ${({ $earned }) => ($earned ? 1 : 0.8)};
`;

const Lock = styled.span`
  position: absolute;
  right: -4px;
  bottom: -4px;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.bg.raised};
  box-shadow: ${({ theme }) => theme.shadow.hairline};
`;

export function BadgeTile({ code, earned, size = 80 }: { code: string; earned: boolean; size?: number }) {
  const badge = BADGES.find((b) => b.code === code);
  return (
    <Tile $earned={earned} $size={size} aria-hidden="true">
      <Icon name={(badge?.icon ?? 'star') as IconName} size={Math.round(size * 0.46)} />
      {!earned && (
        <Lock>
          <Icon name="lock" size={14} />
        </Lock>
      )}
    </Tile>
  );
}
