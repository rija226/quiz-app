'use client';

import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import styled, { css } from 'styled-components';
import type { AnswerResult, Reveal } from '@/lib/game';
import { focusRing, textStyle } from '@/styles/mixins';
import { Icon } from './Icon';
import { formatSeconds, pointsLine, type OptionState } from './Round.helpers';

export const GameScreen = styled.main<{ $beam: 'idle' | 'locked' | 'correct' | 'wrong' }>`
  position: relative;
  min-height: 100dvh;
  max-width: 560px;
  margin: 0 auto;
  padding: ${({ theme }) => `${theme.space[5]} ${theme.space[5]} ${theme.space[8]}`};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[6]};
  &::before {
    content: '';
    position: fixed;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: radial-gradient(ellipse 90% 40% at 50% -6%, ${({ theme, $beam }) => theme.gradient.phase[$beam]}, transparent 70%),
      ${({ theme }) => theme.colors.bg.base};
    transition: background ${({ theme }) => theme.motion.duration.slow}ms;
  }
  ${({ theme }) => theme.media.desktop} {
    max-width: ${({ theme }) => theme.size.content};
    padding: ${({ theme }) => `${theme.space[7]} clamp(20px, 4vw, 56px) ${theme.space[9]}`};
    gap: 48px;
  }
`;

/** Centered question area, up to 880 px on desktop. */
export const Stage = styled.div`
  width: 100%;
  max-width: 880px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[6]};
  ${({ theme }) => theme.media.desktop} {
    align-items: center;
    text-align: center;
    > * {
      width: 100%;
    }
    > span:first-child {
      width: auto;
      align-self: center;
    }
  }
`;

/** After answering: explanation and the next button side by side on desktop. */
export const RevealRow = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[4]};
  text-align: left;
  ${({ theme }) => theme.media.desktop} {
    grid-template-columns: 1fr 260px;
    align-items: end;
    button {
      height: 64px;
    }
  }
`;

export const QuestionText = styled.h1`
  ${textStyle('displayMd')};
  ${({ theme }) => theme.media.desktop} {
    max-width: 820px;
    font-size: clamp(22px, 2vw, 28px);
    line-height: 1.35;
  }
`;

export const Hint = styled.p`
  ${textStyle('bodySm')};
  color: ${({ theme }) => theme.colors.gold.base};
`;

export const Scrambled = styled.p`
  ${textStyle('displaySm')};
  letter-spacing: 0.3em;
  color: ${({ theme }) => theme.colors.blue.bright};
  word-break: break-all;
`;

export const Muted = styled.p`
  ${textStyle('bodySm')};
  color: ${({ theme }) => theme.colors.text.tertiary};
  text-align: center;
`;

// ---------------------------------------------------------------- top bar

const Bar = styled.header`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]};
`;

const Exit = styled.button`
  display: grid;
  place-items: center;
  width: ${({ theme }) => theme.size.touch};
  height: ${({ theme }) => theme.size.touch};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface.base};
  ${focusRing};
`;

const Progress = styled.div`
  flex: 1;
  display: grid;
  gap: 6px;
  ${textStyle('bodySm')};
  div:first-child {
    display: flex;
    justify-content: space-between;
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

const Track = styled.div`
  height: 6px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: ${({ theme }) => theme.colors.surface.base};
  overflow: hidden;
  span {
    display: block;
    height: 100%;
    background: ${({ theme }) => theme.colors.gold.base};
    transition: width ${({ theme }) => theme.motion.duration.slow}ms;
  }
`;

const Combo = styled(motion.span)`
  min-width: 44px;
  height: ${({ theme }) => theme.size.touch};
  display: grid;
  place-items: center;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.gold.soft};
  color: ${({ theme }) => theme.colors.gold.base};
  ${textStyle('number')};
`;

type TopBarProps = { label: string; index: number; total: number; onExit: () => void; combo?: number; timer?: { running: boolean; limitSec: number; key: number } };

export function RoundTopBar({ label, index, total, onExit, combo, timer }: TopBarProps) {
  return (
    <Bar>
      <Exit type="button" aria-label="Završi rundu" onClick={onExit}>
        <Icon name="close" />
      </Exit>
      <Progress>
        <div>
          <span>
            {label} {index + 1} od {total}
          </span>
          {timer && <Elapsed key={timer.key} running={timer.running} limitSec={timer.limitSec} />}
        </div>
        <Track>
          <span style={{ width: `${(index / total) * 100}%` }} />
        </Track>
      </Progress>
      {combo !== undefined && (
        <Combo key={combo} initial={{ scale: 1.3 }} animate={{ scale: 1 }} aria-label={`Niz ${combo}`}>
          ×{combo}
        </Combo>
      )}
    </Bar>
  );
}

const BonusDot = styled.span<{ $left: number }>`
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 6px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.gold.base};
  opacity: ${({ $left }) => 0.25 + 0.75 * $left};
`;

/** Subtle elapsed time; the dot fades as the speed bonus runs out. No countdown. */
function Elapsed({ running, limitSec }: { running: boolean; limitSec: number }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!running) return;
    const started = Date.now() - seconds * 1000;
    const id = setInterval(() => setSeconds((Date.now() - started) / 1000), 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  return (
    <span aria-hidden="true">
      <BonusDot $left={Math.max(0, 1 - seconds / limitSec)} />
      {formatSeconds(seconds)}
    </span>
  );
}

// ---------------------------------------------------------------- answer option

const optionLook = {
  default: css``,
  locked: css`
    background: ${({ theme }) => theme.colors.state.lockedSoft};
    box-shadow: ${({ theme }) => theme.glow.locked};
  `,
  correct: css`
    background: ${({ theme }) => theme.colors.state.correctSoft};
    box-shadow: ${({ theme }) => theme.glow.correct};
  `,
  wrong: css`
    background: ${({ theme }) => theme.colors.state.wrongSoft};
    box-shadow: ${({ theme }) => theme.glow.wrong};
  `,
  disabled: css`
    opacity: 0.55;
  `,
};

const Option = styled.button<{ $state: OptionState }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[3]};
  min-height: ${({ theme }) => theme.size.option};
  padding: ${({ theme }) => `${theme.space[3]} ${theme.space[4]}`};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface.base};
  box-shadow: ${({ theme }) => theme.shadow.hairline};
  text-align: left;
  ${textStyle('bodyLg')};
  font-weight: 700;
  transition:
    background ${({ theme }) => theme.motion.duration.base}ms,
    box-shadow ${({ theme }) => theme.motion.duration.base}ms,
    opacity ${({ theme }) => theme.motion.duration.base}ms;
  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.surface.hover};
  }
  &:disabled {
    cursor: default;
  }
  ${({ $state }) => optionLook[$state]};
  ${focusRing};
  b {
    display: grid;
    place-items: center;
    flex: none;
    width: 32px;
    height: 32px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.bg.raised};
    ${textStyle('number')};
  }
  span {
    flex: 1;
  }
`;

const MARK = { correct: '✓', wrong: '✕' } as const;
const SR = { correct: 'točan odgovor', wrong: 'tvoj odgovor, netočno', locked: 'zaključano', default: '', disabled: '' };

export function AnswerOption({ letter, text, state, onClick }: { letter: string; text: string; state: OptionState; onClick: () => void }) {
  return (
    <Option type="button" $state={state} disabled={state !== 'default'} onClick={onClick} aria-label={`${letter}: ${text}${SR[state] ? `, ${SR[state]}` : ''}`}>
      <b>{letter}</b>
      <span>{text}</span>
      {(state === 'correct' || state === 'wrong') && <strong aria-hidden="true">{MARK[state]}</strong>}
    </Option>
  );
}

// ---------------------------------------------------------------- explanation

const Explain = styled(motion.section)<{ $correct: boolean }>`
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  padding: ${({ theme }) => theme.space[5]};
  border-radius: ${({ theme }) => theme.radius.xl};
  background: ${({ theme }) => theme.colors.surface.base};
  box-shadow: inset 0 0 0 2px ${({ theme, $correct }) => ($correct ? theme.colors.state.correct : theme.colors.state.wrong)};
  header {
    display: flex;
    justify-content: space-between;
    gap: ${({ theme }) => theme.space[3]};
    ${textStyle('displaySm')};
    color: ${({ theme, $correct }) => ($correct ? theme.colors.state.correct : theme.colors.state.wrong)};
  }
  header small {
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.text.secondary};
    text-align: right;
  }
  p {
    ${textStyle('bodyMd')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    ${textStyle('bodySm')};
  }
`;

/** `label` replaces the "✓ Točno!" / "✕ Netočno" heading (Procjena broja grades by closeness). */
export function ExplanationCard({ correct, info, result, showAnswer, label }: { correct: boolean; info: Reveal; result?: AnswerResult; showAnswer: boolean; label?: string }) {
  return (
    <Explain $correct={correct} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32 }} aria-live="polite">
      <header>
        <span>{label ?? (correct ? '✓ Točno!' : '✕ Netočno')}</span>
        {result && <small>{result.correct ? pointsLine(result) : 'Ide u Moje greške'}</small>}
      </header>
      {showAnswer && (
        <p>
          <strong>Točan odgovor: {info.answer}</strong>
        </p>
      )}
      <p>{info.explanation}</p>
      {info.sources.length > 0 && (
        <ul>
          {info.sources.map((s) => (
            <li key={s.url}>
              Izvor:{' '}
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      )}
    </Explain>
  );
}

const Popup = styled(motion.div)`
  align-self: center;
  ${textStyle('displayLg')};
  color: ${({ theme }) => theme.colors.gold.base};
  text-shadow: 0 0 24px ${({ theme }) => theme.colors.gold.deep};
  pointer-events: none;
`;

export function PointsPopup({ points }: { points: number }) {
  return (
    <Popup initial={{ opacity: 0, y: 12, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 18 }}>
      +{points}
    </Popup>
  );
}
