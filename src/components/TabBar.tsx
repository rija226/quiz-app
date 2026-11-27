'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styled from 'styled-components';
import { focusRing } from '@/styles/mixins';
import { isActive, NAV } from './AppShell.helpers';
import { Icon } from './Icon';

const TABS = NAV.filter((n) => n.mobile);

const Bar = styled.div`
  ${({ theme }) => theme.media.desktop} {
    display: none;
  }
`;

const Nav = styled.nav`
  position: fixed;
  inset: auto 0 0;
  z-index: ${({ theme }) => theme.zIndex.tabBar};
  display: grid;
  grid-template-columns: repeat(${TABS.length}, 1fr);
  padding: 6px 8px calc(6px + env(safe-area-inset-bottom));
  background: ${({ theme }) => theme.colors.bg.deep}f0;
  border-top: 1px solid ${({ theme }) => theme.colors.surface.border};
  backdrop-filter: blur(8px);
`;

const Tab = styled(Link)<{ $active: boolean }>`
  position: relative;
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 8px 0;
  font-size: 11px;
  line-height: 14px;
  font-weight: 700;
  text-decoration: none;
  color: ${({ theme, $active }) => ($active ? theme.colors.gold.base : theme.colors.text.tertiary)};
  &:hover {
    color: ${({ theme }) => theme.colors.gold.base};
  }
  &::before {
    content: '';
    position: absolute;
    top: -6px;
    width: 24px;
    height: 3px;
    border-radius: 2px;
    background: ${({ theme, $active }) => ($active ? theme.colors.gold.base : 'transparent')};
  }
  ${focusRing};
`;

/** Bottom navigation on mobile (the desktop sidebar lives in AppShell). */
export function TabBar() {
  const path = usePathname();
  return (
    <Bar>
      <div style={{ height: 96 }} />
      <Nav aria-label="Glavna navigacija">
        {TABS.map((t) => (
          <Tab key={t.href} href={t.href} $active={isActive(path, t.href)} aria-current={isActive(path, t.href) ? 'page' : undefined}>
            <Icon name={t.icon} size={24} />
            {t.label}
          </Tab>
        ))}
      </Nav>
    </Bar>
  );
}
