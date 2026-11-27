'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { focusRing, textStyle } from '@/styles/mixins';

const Tabs = styled.nav`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  padding: 4px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface.base};
`;

const Tab = styled(Link)<{ $active: boolean }>`
  display: grid;
  place-items: center;
  height: ${({ theme }) => theme.size.touch};
  border-radius: ${({ theme }) => theme.radius.pill};
  ${textStyle('bodyMd')};
  font-weight: 800;
  text-decoration: none;
  background: ${({ theme, $active }) => ($active ? theme.colors.gold.base : 'transparent')};
  color: ${({ theme, $active }) => ($active ? theme.colors.text.onGold : theme.colors.text.secondary)};
  &:hover {
    color: ${({ theme, $active }) => ($active ? theme.colors.text.onGold : theme.colors.gold.base)};
  }
  ${focusRing};
`;

/** Segmented tabs as links, so the selected tab is readable from the URL. */
export function Segmented({ items }: { items: { href: string; label: string; active: boolean }[] }) {
  return (
    <Tabs>
      {items.map((i) => (
        <Tab key={i.href} href={i.href} replace $active={i.active} aria-current={i.active ? 'page' : undefined}>
          {i.label}
        </Tab>
      ))}
    </Tabs>
  );
}
