'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { focusRing, textStyle } from '@/styles/mixins';
import { Icon } from './Icon';

const Hero = styled(Link)`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[4]};
  min-height: ${({ theme }) => theme.size.buttonHero};
  padding: 0 ${({ theme }) => theme.space[6]};
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.gradient.goldButton};
  box-shadow: ${({ theme }) => theme.shadow.goldButton};
  color: ${({ theme }) => theme.colors.text.onGold};
  text-decoration: none;
  transition: transform ${({ theme }) => theme.motion.duration.fast}ms;
  &:hover {
    color: ${({ theme }) => theme.colors.text.onGold};
  }
  &:active {
    transform: scale(0.98);
  }
  ${({ theme }) => theme.media.desktop} {
    min-height: 80px;
  }
  ${focusRing};
  span {
    display: grid;
  }
  strong {
    ${textStyle('displaySm')};
    font-weight: 800;
  }
  small {
    ${textStyle('bodySm')};
    font-weight: 700;
    opacity: 0.75;
  }
`;

/** The big gold "Nastavi učenje" button on the home screen. */
export function HeroButton({ href, title, sub }: { href: string; title: string; sub: string }) {
  return (
    <Hero href={href}>
      <Icon name="play" size={26} />
      <span>
        <strong>{title}</strong>
        <small>{sub}</small>
      </span>
    </Hero>
  );
}
