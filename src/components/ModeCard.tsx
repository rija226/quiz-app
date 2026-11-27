'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { focusRing, textStyle } from '@/styles/mixins';
import { theme } from '@/styles/theme';
import { Icon, type IconName } from './Icon';

const TONES = {
  blue: theme.colors.blue.base,
  coral: theme.categories.knjizevnost.color,
  bronze: theme.colors.medal.bronze,
  red: theme.colors.state.wrong,
  gold: theme.colors.gold.base,
  green: theme.colors.state.correct,
  electric: theme.colors.blue.bright,
  violet: theme.categories.glazba.color,
  teal: theme.categories.geografija.color,
  pink: theme.categories.filmTv.color,
};

export const ModeList = styled.nav`
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  ${({ theme }) => theme.media.desktop} {
    grid-template-columns: 1fr 1fr;
    gap: ${({ theme }) => theme.space[4]};
  }
`;

const Card = styled(Link)`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[4]};
  min-height: 88px;
  padding: ${({ theme }) => theme.space[4]};
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.surface.base};
  box-shadow: ${({ theme }) => theme.shadow.hairline};
  color: ${({ theme }) => theme.colors.text.primary};
  text-decoration: none;
  &:hover {
    color: inherit;
    background: ${({ theme }) => theme.colors.surface.hover};
  }
  ${({ theme }) => theme.media.desktop} {
    min-height: 112px;
    padding: ${({ theme }) => theme.space[6]};
  }
  ${focusRing};
`;

const Tile = styled.span<{ $color: string }>`
  display: grid;
  place-items: center;
  flex: none;
  width: 48px;
  height: 48px;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ $color }) => $color}29;
  color: ${({ $color }) => $color};
`;

const Body = styled.span`
  flex: 1;
  display: grid;
  gap: 2px;
  strong {
    ${textStyle('displaySm')};
    font-size: 16px;
  }
  span {
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

const Pill = styled.span<{ $danger?: boolean }>`
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radius.pill};
  ${textStyle('bodySm')};
  font-weight: 800;
  background: ${({ theme, $danger }) => ($danger ? theme.colors.state.wrongSoft : theme.colors.gold.soft)};
  color: ${({ theme, $danger }) => ($danger ? theme.colors.state.wrong : theme.colors.gold.base)};
`;

type Props = { href: string; icon: IconName; tone: keyof typeof TONES; title: string; text: string; badge?: string; danger?: boolean };

export function ModeCard({ href, icon, tone, title, text, badge, danger }: Props) {
  return (
    <Card href={href}>
      <Tile $color={TONES[tone]}>
        <Icon name={icon} />
      </Tile>
      <Body>
        <strong>{title}</strong>
        <span>{text}</span>
      </Body>
      {badge ? <Pill $danger={danger}>{badge}</Pill> : <Icon name="chevron" />}
    </Card>
  );
}
