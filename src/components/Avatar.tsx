'use client';

import styled from 'styled-components';
import { avatarLetter } from './Avatar.helpers';

type Props = { nickname: string | null; color: string; url?: string | null; size?: number; me?: boolean };

const Circle = styled.span<{ $color: string; $size: number; $me?: boolean }>`
  display: inline-grid;
  place-items: center;
  flex: none;
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: 50%;
  overflow: hidden;
  background: radial-gradient(circle at 30% 25%, rgba(255, 255, 255, 0.45), transparent 55%), ${({ $color }) => $color};
  color: ${({ theme }) => theme.colors.text.onLight};
  font-family: ${({ theme }) => theme.fonts.display};
  font-weight: 800;
  font-size: ${({ $size }) => Math.round($size * 0.42)}px;
  box-shadow: ${({ theme, $me }) => ($me ? `0 0 0 3px ${theme.colors.bg.base}, 0 0 0 5px ${theme.colors.gold.base}` : 'none')};
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export function Avatar({ nickname, color, url, size = 40, me }: Props) {
  return (
    <Circle role="img" aria-label={nickname ?? 'Avatar'} $color={color} $size={size} $me={me}>
      {url ? <img src={url} alt="" referrerPolicy="no-referrer" /> : avatarLetter(nickname)}
    </Circle>
  );
}
