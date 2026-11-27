'use client';

import { useEffect } from 'react';
import styled from 'styled-components';
import { feedback } from '@/lib/feedback';
import { textStyle } from '@/styles/mixins';
import { CategoryChip } from './CategoryChip';
import { Confetti } from './Confetti';
import { summarize, type Answered } from './RoundResult.helpers';
import { ButtonLink, Card, Screen } from './ui';

export type { Answered };

const Label = styled.p`
  ${textStyle('label')};
  color: ${({ theme }) => theme.colors.gold.base};
  text-align: center;
`;

const Score = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space[1]};
  strong {
    ${textStyle('displayXl')};
  }
  span {
    ${textStyle('displayLg')};
    color: ${({ theme }) => theme.colors.gold.base};
  }
  small {
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

const Stats = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[3]};
  div {
    padding: ${({ theme }) => theme.space[4]};
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ theme }) => theme.colors.surface.base};
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
  b {
    display: block;
    ${textStyle('displaySm')};
    color: ${({ theme }) => theme.colors.text.primary};
  }
`;

const Mistake = styled(Card)`
  gap: ${({ theme }) => theme.space[2]};
  h3 {
    ${textStyle('bodyMd')};
    font-weight: 700;
  }
  p {
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
  .given {
    color: ${({ theme }) => theme.colors.state.wrong};
  }
  .given s {
    text-decoration-thickness: 2px;
  }
  .right {
    color: ${({ theme }) => theme.colors.state.correct};
  }
`;

export function RoundResult({ history, mode, title = 'Runda gotova' }: { history: Answered[]; mode: string; title?: string }) {
  const s = summarize(history);
  const perfect = history.length > 0 && s.mistakes.length === 0;

  useEffect(() => {
    if (perfect) feedback('perfect');
  }, [perfect]);

  return (
    <Screen $beam="gold">
      {perfect && <Confetti />}
      <Label>{title}</Label>
      <Score>
        <strong>
          {s.correct}/{history.length}
        </strong>
        <small>točno</small>
        {mode !== 'kartice' && (
          <>
            <span>+{s.points.toLocaleString('hr')}</span>
            <small>bodova u ovoj rundi</small>
          </>
        )}
      </Score>
      <Stats>
        <div>
          <b>×{s.longest}</b>najduži niz
        </div>
        <div>
          <b>+{s.bonus}</b>bonus za brzinu
        </div>
      </Stats>

      {perfect ? (
        <Card>
          <p>Bez ijedne greške. Svaka čast.</p>
        </Card>
      ) : (
        s.mistakes.length > 0 && (
          <>
            <h2>Greške ({s.mistakes.length})</h2>
            {s.mistakes.map((m, i) => (
              <Mistake key={i}>
                <CategoryChip category={m.category} />
                <h3>{m.question}</h3>
                <p className="given">
                  ✕ Tvoj odgovor: {m.given ? <s>{m.given}</s> : 'Ne znam'}
                </p>
                <p className="right">✓ Točno: {m.result.answer}</p>
                <p>{m.result.explanation}</p>
                {m.result.sources.map((src) => (
                  <p key={src.url}>
                    Izvor:{' '}
                    <a href={src.url} target="_blank" rel="noreferrer">
                      {src.title}
                    </a>
                  </p>
                ))}
              </Mistake>
            ))}
          </>
        )
      )}

      {s.mistakes.length > 0 && (
        <ButtonLink href="/igraj/greske">
          Ponovi greške
        </ButtonLink>
      )}
      <ButtonLink href="/" $variant="secondary">
        Natrag na početnu
      </ButtonLink>
    </Screen>
  );
}
