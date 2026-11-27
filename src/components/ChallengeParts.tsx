'use client';

import styled from 'styled-components';
import { textStyle } from '@/styles/mixins';
import { CategoryChip } from './CategoryChip';
import { Confetti } from './Confetti';
import { Icon } from './Icon';

const Hero = styled.header`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space[3]};
  text-align: center;
  > span:first-child {
    ${textStyle('label')};
    color: ${({ theme }) => theme.colors.gold.base};
  }
  h1 {
    ${textStyle('displayLg')};
  }
  p {
    ${textStyle('bodyMd')};
    color: ${({ theme }) => theme.colors.text.secondary};
    max-width: 420px;
  }
`;

const Trophy = styled.span`
  display: grid;
  place-items: center;
  width: 96px;
  height: 96px;
  border-radius: ${({ theme }) => theme.radius.xl};
  background: ${({ theme }) => theme.gradient.goldTile};
  box-shadow: ${({ theme }) => theme.glow.gold};
  color: ${({ theme }) => theme.colors.text.onGold};
`;

export function ChallengeHero({ week, title, text }: { week: number; title: string; text?: string }) {
  return (
    <Hero>
      <span>{week}. tjedan</span>
      <Trophy aria-hidden="true">
        <Icon name="trophy" size={46} />
      </Trophy>
      <h1>{title}</h1>
      {text && <p>{text}</p>}
    </Hero>
  );
}

const Rules = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  margin: 0;
  padding: 0;
  list-style: none;
  li {
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.space[3]};
    ${textStyle('bodyMd')};
  }
  li span {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.blue.soft};
    color: ${({ theme }) => theme.colors.blue.bright};
  }
`;

export function RuleList({ rules }: { rules: string[] }) {
  return (
    <Rules>
      {rules.map((r) => (
        <li key={r}>
          <span aria-hidden="true">
            <Icon name="check" size={18} />
          </span>
          {r}
        </li>
      ))}
    </Rules>
  );
}

export const WhoPlayed = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space[4]};
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.space[4]};
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    position: relative;
    display: grid;
    justify-items: center;
    gap: ${({ theme }) => theme.space[1]};
    ${textStyle('bodySm')};
    opacity: 0.55;
  }
  li[data-done],
  li[data-me] {
    opacity: 1;
  }
  li[data-done]::after {
    content: '✓';
    position: absolute;
    top: -4px;
    right: -4px;
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.state.correct};
    color: ${({ theme }) => theme.colors.state.onCorrect};
    font-size: 12px;
    font-weight: 800;
  }
`;

const Score = styled.section`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space[4]};
  padding: ${({ theme }) => theme.space[6]};
  border-radius: ${({ theme }) => theme.radius.xl};
  background: ${({ theme }) => theme.colors.surface.base};
  box-shadow: inset 0 0 0 2px ${({ theme }) => theme.colors.gold.base};
  p {
    ${textStyle('label')};
    color: ${({ theme }) => theme.colors.text.tertiary};
  }
  strong {
    ${textStyle('displayXl')};
  }
  strong small {
    ${textStyle('displaySm')};
    color: ${({ theme }) => theme.colors.text.tertiary};
  }
  div > span {
    ${textStyle('bodyMd')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

const Medal = styled.span<{ $rank: number }>`
  display: grid;
  place-items: center;
  flex: none;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  ${textStyle('displayMd')};
  background: ${({ theme, $rank }) => ($rank === 1 ? theme.colors.medal.gold : $rank === 2 ? theme.colors.medal.silver : $rank === 3 ? theme.colors.medal.bronze : theme.colors.surface.hover)};
  color: ${({ theme, $rank }) => ($rank <= 3 ? theme.colors.text.onLight : theme.colors.text.primary)};
`;

export function MyScore({ correct, total, points, rank, perfect }: { correct: number; total: number; points: number; rank: number; perfect: boolean }) {
  return (
    <Score>
      {perfect && <Confetti />}
      <div>
        <p>Tvoj rezultat</p>
        <strong>
          {correct}
          <small>/{total}</small>
        </strong>
        <br />
        <span>
          {points.toLocaleString('hr')} bodova · {rank}. mjesto za sada
        </span>
      </div>
      <Medal $rank={rank} aria-label={`${rank}. mjesto`}>
        {rank}
      </Medal>
    </Score>
  );
}

const Review = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.space[4]};
  margin: 0;
  padding: 0;
  list-style: none;
  li {
    display: grid;
    gap: ${({ theme }) => theme.space[2]};
    padding: ${({ theme }) => theme.space[4]};
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ theme }) => theme.colors.surface.base};
    box-shadow: ${({ theme }) => theme.shadow.hairline};
  }
  h3 {
    ${textStyle('bodyMd')};
    font-weight: 700;
  }
  p {
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
  .ok {
    color: ${({ theme }) => theme.colors.state.correct};
  }
  .bad {
    color: ${({ theme }) => theme.colors.state.wrong};
  }
`;

type Answer = { id: string; category: string; question: string; answer: string; explanation: string; sources: { url: string; title: string }[]; given: string; correct: boolean; points: number };

export function AnswerReview({ answers }: { answers: Answer[] }) {
  return (
    <Review>
      {answers.map((a) => (
        <li key={a.id}>
          <CategoryChip category={a.category} />
          <h3>{a.question}</h3>
          <p className={a.correct ? 'ok' : 'bad'}>
            {a.correct ? '✓' : '✕'} Tvoj odgovor: {a.given || 'Ne znam'}
            {a.correct && a.points ? ` · +${a.points}` : ''}
          </p>
          {!a.correct && <p className="ok">✓ Točno: {a.answer}</p>}
          <p>{a.explanation}</p>
          {a.sources.map((s) => (
            <p key={s.url}>
              Izvor:{' '}
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.title}
              </a>
            </p>
          ))}
        </li>
      ))}
    </Review>
  );
}
