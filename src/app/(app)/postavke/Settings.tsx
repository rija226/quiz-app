'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Card } from '@/components/ui';
import { feedback, getPrefs, setPrefs, type Prefs } from '@/lib/feedback';
import { textStyle } from '@/styles/mixins';

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]};
  min-height: 72px;
  div {
    flex: 1;
    display: grid;
  }
  strong {
    ${textStyle('bodyLg')};
    font-weight: 700;
  }
  small {
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

const Switch = styled.button`
  position: relative;
  flex: none;
  width: 56px;
  height: ${({ theme }) => theme.size.touch};
  border: 0;
  background: none;
  &::before {
    content: '';
    position: absolute;
    inset: 6px 2px;
    border-radius: ${({ theme }) => theme.radius.pill};
    background: ${({ theme }) => theme.colors.bg.base};
    box-shadow: ${({ theme }) => theme.shadow.border};
    transition: background ${({ theme }) => theme.motion.duration.base}ms;
  }
  &::after {
    content: '';
    position: absolute;
    top: 10px;
    left: 6px;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.text.tertiary};
    transition: transform ${({ theme }) => theme.motion.duration.base}ms;
  }
  &[aria-checked='true']::before {
    background: ${({ theme }) => theme.colors.gold.base};
    box-shadow: none;
  }
  &[aria-checked='true']::after {
    transform: translateX(20px);
    background: ${({ theme }) => theme.colors.text.onGold};
  }
`;

const ITEMS: { key: keyof Prefs; title: string; text: string }[] = [
  { key: 'sound', title: 'Zvuk', text: 'Zvuk otkrivanja, niza i bedževa' },
  { key: 'vibration', title: 'Vibracija', text: 'Kratka vibracija kad se otkrije odgovor' },
];

export function Settings() {
  const [prefs, update] = useState<Prefs | null>(null);
  useEffect(() => update(getPrefs()), []);
  if (!prefs) return null;

  const toggle = (key: keyof Prefs) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    update(next);
    if (next[key]) feedback('correct');
  };

  return (
    <Card>
      {ITEMS.map((i) => (
        <Row key={i.key}>
          <div id={`p-${i.key}`}>
            <strong>{i.title}</strong>
            <small>{i.text}</small>
          </div>
          <Switch type="button" role="switch" aria-checked={prefs[i.key]} aria-labelledby={`p-${i.key}`} onClick={() => toggle(i.key)} />
        </Row>
      ))}
    </Card>
  );
}
