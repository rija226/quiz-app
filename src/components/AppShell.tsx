'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import styled from 'styled-components';
import { daysUntilQuiz } from '@/lib/game-rules';
import { focusRing, textStyle } from '@/styles/mixins';
import { isActive, isGameScreen, NAV, quizCountdown } from './AppShell.helpers';
import { Icon } from './Icon';
import { TabBar } from './TabBar';

const Shell = styled.div`
  ${({ theme }) => theme.media.desktop} {
    display: grid;
    grid-template-columns: ${({ theme }) => theme.size.sidebar} 1fr;
    min-height: 100dvh;
  }
`;

const Side = styled.aside`
  display: none;
  ${({ theme }) => theme.media.desktop} {
    position: sticky;
    top: 0;
    height: 100dvh;
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.space[2]};
    padding: ${({ theme }) => `${theme.space[7]} ${theme.space[4]}`};
    background: ${({ theme }) => theme.colors.bg.raised};
    border-right: 1px solid ${({ theme }) => theme.colors.surface.border};
  }
`;

const Logo = styled(Link)`
  display: block;
  margin: 0 ${({ theme }) => theme.space[3]} ${({ theme }) => theme.space[7]};
  ${focusRing};
  img {
    display: block;
    width: 168px;
    height: auto;
  }
`;

const Item = styled(Link)<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]};
  height: 48px;
  padding: 0 ${({ theme }) => theme.space[3]};
  border-radius: ${({ theme }) => theme.radius.md};
  ${textStyle('bodyMd')};
  font-weight: 700;
  text-decoration: none;
  color: ${({ theme, $active }) => ($active ? theme.colors.gold.base : theme.colors.text.secondary)};
  background: ${({ theme, $active }) => ($active ? theme.colors.gold.soft : 'transparent')};
  &:hover {
    color: ${({ theme }) => theme.colors.gold.base};
    background: ${({ theme, $active }) => ($active ? theme.colors.gold.soft : theme.colors.surface.base)};
  }
  ${focusRing};
`;

const NextQuiz = styled.div`
  margin-top: auto;
  padding: ${({ theme }) => theme.space[4]};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface.base};
  ${textStyle('bodySm')};
  color: ${({ theme }) => theme.colors.text.secondary};
  strong {
    display: block;
    ${textStyle('bodyMd')};
    font-weight: 800;
    color: ${({ theme }) => theme.colors.text.primary};
  }
`;

/** Sidebar on desktop, bottom tab bar on mobile, no navigation inside a game round. */
export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  if (isGameScreen(path)) return <>{children}</>;

  return (
    <Shell>
      <Side>
        <Logo href="/" aria-label="Opće neznanje, početna">
          <img src="/brand/logo.svg" alt="" />
        </Logo>
        <nav aria-label="Glavna navigacija" style={{ display: 'grid', gap: 4 }}>
          {NAV.map((n) => (
            <Item key={n.href} href={n.href} $active={isActive(path, n.href)} aria-current={isActive(path, n.href) ? 'page' : undefined}>
              <Icon name={n.icon} />
              {n.label}
            </Item>
          ))}
        </nav>
        <NextQuiz>
          <strong>Sljedeći kviz: srijeda</strong>
          {quizCountdown(daysUntilQuiz(new Date()))}
        </NextQuiz>
      </Side>
      <div>
        {children}
        <TabBar />
      </div>
    </Shell>
  );
}
