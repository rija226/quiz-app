'use client';

import { Reorder, useDragControls } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import styled, { css } from 'styled-components';
import { serveTimeline, submitTimeline } from '@/app/(app)/igraj/actions';
import type { EarnedBadge } from '@/lib/badges.data';
import { feedback } from '@/lib/feedback';
import type { ServedTimeline, TimelineItem } from '@/lib/game';
import { MODES } from '@/lib/game-rules';
import { focusRing, textStyle } from '@/styles/mixins';
import { BadgeCelebration } from './BadgeCelebration';
import { CategoryChip } from './CategoryChip';
import { move, timelinesOf } from './Godine.helpers';
import { GameScreen, Muted, PointsPopup, QuestionText, RoundTopBar, Stage } from './GameParts';
import { Icon } from './Icon';
import { RoundResult, type Answered } from './RoundResult';
import { Button, ErrorText } from './ui';

const Ends = styled.p`
  ${textStyle('label')};
  color: ${({ theme }) => theme.colors.text.tertiary};
  text-align: left;
`;

const List = styled(Reorder.Group)`
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  margin: 0;
  padding: 0;
  list-style: none;
`;

const look = {
  idle: css``,
  correct: css`
    background: ${({ theme }) => theme.colors.state.correctSoft};
    box-shadow: ${({ theme }) => theme.glow.correct};
  `,
  wrong: css`
    background: ${({ theme }) => theme.colors.state.wrongSoft};
    box-shadow: ${({ theme }) => theme.glow.wrong};
  `,
};

const Row = styled(Reorder.Item)<{ $state: keyof typeof look }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[2]};
  min-height: ${({ theme }) => theme.size.option};
  padding: ${({ theme }) => theme.space[2]};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface.base};
  box-shadow: ${({ theme }) => theme.shadow.hairline};
  text-align: left;
  touch-action: pan-y;
  ${({ $state }) => look[$state]};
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
  div {
    flex: 1;
    display: grid;
    gap: 2px;
  }
  strong {
    ${textStyle('bodyLg')};
    font-weight: 700;
  }
  span {
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

const Tool = styled.button`
  display: grid;
  place-items: center;
  flex: none;
  width: ${({ theme }) => theme.size.touch};
  height: ${({ theme }) => theme.size.touch};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.bg.raised};
  color: ${({ theme }) => theme.colors.text.secondary};
  ${textStyle('bodyLg')};
  &:disabled {
    opacity: 0.35;
  }
  ${focusRing};
`;

const Grip = styled(Tool)`
  cursor: grab;
  touch-action: none;
  background: transparent;
`;

const Explain = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.space[4]};
  padding: ${({ theme }) => theme.space[5]};
  border-radius: ${({ theme }) => theme.radius.xl};
  background: ${({ theme }) => theme.colors.surface.base};
  text-align: left;
  article {
    display: grid;
    gap: ${({ theme }) => theme.space[1]};
  }
  h3 {
    ${textStyle('bodyMd')};
    font-weight: 700;
  }
  p,
  li {
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
`;

type ItemProps = {
  id: string;
  index: number;
  total: number;
  prompt: string;
  result?: TimelineItem;
  locked: boolean;
  onMove: (delta: -1 | 1) => void;
};

/** One event: drag by the grip, or move with the arrows. After checking it shows its year and ✓ or ✕. */
function Event({ id, index, total, prompt, result, locked, onMove }: ItemProps) {
  const controls = useDragControls();
  const state = result ? (result.result.correct ? 'correct' : 'wrong') : 'idle';
  return (
    <Row value={id} $state={state} dragListener={false} dragControls={controls} drag={locked ? false : 'y'} aria-label={`${index + 1}. ${prompt}${result ? `, ${result.year}., ${result.result.correct ? 'točno mjesto' : 'krivo mjesto'}` : ''}`}>
      {!locked && (
        <Grip type="button" aria-label={`Povuci: ${prompt}`} onPointerDown={(e) => controls.start(e)} tabIndex={-1}>
          <Icon name="grip" />
        </Grip>
      )}
      <b>{index + 1}</b>
      <div>
        <strong>{prompt}</strong>
        {result && (
          <span aria-hidden="true">
            {result.result.correct ? '✓' : '✕'} {result.year}.
          </span>
        )}
      </div>
      {!locked && (
        <>
          <Tool type="button" aria-label={`Pomakni gore: ${prompt}`} disabled={index === 0} onClick={() => onMove(-1)}>
            ↑
          </Tool>
          <Tool type="button" aria-label={`Pomakni dolje: ${prompt}`} disabled={index === total - 1} onClick={() => onMove(1)}>
            ↓
          </Tool>
        </>
      )}
    </Row>
  );
}

/** Poredaj po godini: put 5 events in order, oldest first; the server knows the years and checks the order. */
export function Godine({ ids }: { ids: string[] }) {
  const router = useRouter();
  const boards = timelinesOf(ids);
  const [board, setBoard] = useState(0);
  const [served, setServed] = useState<ServedTimeline | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [phase, setPhase] = useState<'loading' | 'idle' | 'checking' | 'revealed'>('loading');
  const [results, setResults] = useState<TimelineItem[]>([]);
  const [history, setHistory] = useState<Answered[]>([]);
  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const nextButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let live = true;
    setPhase('loading');
    setServed(null);
    setResults([]);
    serveTimeline(boards[board])
      .then((t) => {
        if (!live) return;
        setServed(t);
        setOrder(t.items.map((i) => i.id));
        setPhase('idle');
      })
      .catch(() => setFailed(true));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);

  async function check() {
    if (phase !== 'idle' || !served) return;
    setPhase('checking');
    feedback('lock');
    try {
      const r = await submitTimeline(served.token, order);
      setResults(r.items);
      setPhase('revealed');
      feedback(r.items.every((i) => i.result.correct) ? 'correct' : 'wrong');
      setHistory((h) => [
        ...h,
        ...r.items.map((i) => ({ question: i.question, category: i.category, given: `${i.placed + 1}. mjesto`, result: i.result })),
      ]);
      if (r.newBadges.length) setBadges(r.newBadges);
      setTimeout(() => nextButton.current?.focus(), 50);
    } catch {
      setFailed(true);
    }
  }

  const last = board + 1 >= boards.length;
  const next = () => (last ? setDone(true) : setBoard((b) => b + 1));

  const exit = () => {
    if (!history.length || window.confirm('Prekinuti rundu? Odgovoreno do sada se sprema.')) router.push('/igraj');
  };

  if (done) return <RoundResult history={history} mode="godine" />;

  const prompt = (id: string) => served?.items.find((i) => i.id === id)?.prompt ?? '';
  const resultFor = (id: string) => results.find((r) => r.id === id);
  const beam = phase === 'checking' ? 'locked' : phase === 'revealed' ? (results.every((r) => r.result.correct) ? 'correct' : 'wrong') : 'idle';
  const boardPoints = results.reduce((s, r) => s + r.result.points, 0);
  const correctOrder = [...results].sort((a, b) => a.year - b.year);

  return (
    <GameScreen $beam={beam}>
      <BadgeCelebration badge={badges[0] ?? null} onClose={() => setBadges((b) => b.slice(1))} />
      <RoundTopBar label="Niz" index={board} total={boards.length} onExit={exit} timer={{ running: phase === 'idle', limitSec: MODES.godine.bonusSec, key: board }} />

      {failed && <ErrorText role="alert">Nešto je pošlo po zlu. Osvježi stranicu i nastavi.</ErrorText>}

      {served && (
        <Stage>
          <QuestionText>Poredaj od najstarijeg prema najnovijem</QuestionText>
          <div style={{ display: 'grid', gap: 8 }}>
            <Ends>Najstarije</Ends>
            <List axis="y" values={order} onReorder={phase === 'idle' ? setOrder : () => undefined} forwardedAs="ol">
              {order.map((id, i) => (
                <Event key={id} id={id} index={i} total={order.length} prompt={prompt(id)} result={resultFor(id)} locked={phase !== 'idle'} onMove={(d) => setOrder((o) => move(o, id, d))} />
              ))}
            </List>
            <Ends>Najnovije</Ends>
          </div>

          {phase === 'idle' && <Muted>Povuci događaj za ručku ili ga pomakni strelicama.</Muted>}
          {phase !== 'revealed' && (
            <Button type="button" onClick={check} disabled={phase !== 'idle'}>
              {phase === 'checking' ? 'Provjeravam…' : 'Provjeri'}
            </Button>
          )}

          {phase === 'revealed' && (
            <>
              {boardPoints > 0 && <PointsPopup points={boardPoints} />}
              <Explain aria-live="polite">
                {correctOrder.map((r) => (
                  <article key={r.id}>
                    <CategoryChip category={r.category} />
                    <h3>
                      {r.year}. · {r.prompt}
                    </h3>
                    <p>{r.result.explanation}</p>
                    <ul>
                      {r.result.sources.map((s) => (
                        <li key={s.url}>
                          Izvor:{' '}
                          <a href={s.url} target="_blank" rel="noreferrer">
                            {s.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </Explain>
              <Button ref={nextButton} type="button" onClick={next}>
                {last ? 'Pogledaj rezultat' : 'Sljedeći niz'}
              </Button>
            </>
          )}
        </Stage>
      )}
    </GameScreen>
  );
}
