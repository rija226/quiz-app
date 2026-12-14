'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import styled, { css } from 'styled-components';
import { serveBoard, submitBoard } from '@/app/(app)/igraj/actions';
import type { EarnedBadge } from '@/lib/badges.data';
import { feedback } from '@/lib/feedback';
import type { BoardPair, ServedBoard } from '@/lib/game';
import { MODES } from '@/lib/game-rules';
import { focusRing, textStyle } from '@/styles/mixins';
import { BadgeCelebration } from './BadgeCelebration';
import { CategoryChip } from './CategoryChip';
import { GameScreen, Muted, PointsPopup, QuestionText, RoundTopBar, Stage } from './GameParts';
import { assign, boardsOf, nextEmpty, pairedWith, rowState, unassign, type Pairs, type RowState } from './Parovi.helpers';
import { RoundResult, type Answered } from './RoundResult';
import { Button, ErrorText } from './ui';

const LETTERS = ['A', 'B', 'C', 'D'];

const Columns = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[5]};
  text-align: left;
  ${({ theme }) => theme.media.desktop} {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
`;

const List = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
`;

const ListLabel = styled.p`
  ${textStyle('label')};
  color: ${({ theme }) => theme.colors.text.tertiary};
`;

const rowLook: Record<RowState, ReturnType<typeof css>> = {
  idle: css``,
  selected: css`
    box-shadow: inset 0 0 0 2px ${({ theme }) => theme.colors.gold.base};
  `,
  correct: css`
    background: ${({ theme }) => theme.colors.state.correctSoft};
    box-shadow: ${({ theme }) => theme.glow.correct};
  `,
  wrong: css`
    background: ${({ theme }) => theme.colors.state.wrongSoft};
    box-shadow: ${({ theme }) => theme.glow.wrong};
  `,
};

const Row = styled.button<{ $state: RowState }>`
  display: grid;
  grid-template-columns: 32px 1fr;
  align-items: center;
  gap: ${({ theme }) => `${theme.space[1]} ${theme.space[3]}`};
  min-height: ${({ theme }) => theme.size.option};
  padding: ${({ theme }) => `${theme.space[3]} ${theme.space[4]}`};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface.base};
  box-shadow: ${({ theme }) => theme.shadow.hairline};
  text-align: left;
  transition:
    background ${({ theme }) => theme.motion.duration.base}ms,
    box-shadow ${({ theme }) => theme.motion.duration.base}ms;
  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.surface.hover};
  }
  &:disabled {
    cursor: default;
  }
  ${({ $state }) => rowLook[$state]};
  ${focusRing};
  b {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.bg.raised};
    ${textStyle('number')};
  }
  strong {
    ${textStyle('bodyLg')};
    font-weight: 700;
  }
  span {
    grid-column: 2;
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
  .answer {
    color: ${({ theme }) => theme.colors.blue.bright};
  }
`;

const Chip = styled.button<{ $used: boolean }>`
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
  opacity: ${({ $used }) => ($used ? 0.55 : 1)};
  transition: opacity ${({ theme }) => theme.motion.duration.base}ms;
  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.surface.hover};
  }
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
  small {
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.gold.base};
  }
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
  .ok {
    color: ${({ theme }) => theme.colors.state.correct};
  }
  .bad {
    color: ${({ theme }) => theme.colors.state.wrong};
  }
`;

/** Poveži parove: boards of 4 prompts and 4 answers; the server knows the pairing and checks it. */
export function Parovi({ ids }: { ids: string[] }) {
  const router = useRouter();
  const boards = boardsOf(ids);
  const [board, setBoard] = useState(0);
  const [served, setServed] = useState<ServedBoard | null>(null);
  const [pairs, setPairs] = useState<Pairs>({});
  const [selected, setSelected] = useState<string>();
  const [phase, setPhase] = useState<'loading' | 'idle' | 'checking' | 'revealed'>('loading');
  const [results, setResults] = useState<BoardPair[]>([]);
  const [history, setHistory] = useState<Answered[]>([]);
  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const nextButton = useRef<HTMLButtonElement>(null);
  const promptIds = served?.prompts.map((p) => p.id) ?? [];

  useEffect(() => {
    let live = true;
    setPhase('loading');
    setServed(null);
    setPairs({});
    setResults([]);
    serveBoard(boards[board])
      .then((b) => {
        if (!live) return;
        setServed(b);
        setSelected(b.prompts[0].id);
        setPhase('idle');
      })
      .catch(() => setFailed(true));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);

  function choose(answer: string) {
    if (phase !== 'idle') return;
    const target = selected ?? nextEmpty(promptIds, pairs);
    if (!target) return;
    const next = assign(pairs, target, answer);
    setPairs(next);
    setSelected(nextEmpty(promptIds, next, target));
  }

  function pick(id: string) {
    if (phase !== 'idle') return;
    if (pairs[id] && selected === id) {
      setPairs(unassign(pairs, id));
      return;
    }
    setSelected(id);
  }

  async function check() {
    if (phase !== 'idle' || !served || Object.keys(pairs).length < promptIds.length) return;
    setPhase('checking');
    feedback('lock');
    try {
      const r = await submitBoard(served.token, pairs);
      setResults(r.pairs);
      setPhase('revealed');
      feedback(r.pairs.every((p) => p.result.correct) ? 'correct' : 'wrong');
      setHistory((h) => [...h, ...r.pairs.map((p) => ({ question: p.question, category: served.category, given: p.given, result: p.result }))]);
      if (r.newBadges.length) setBadges(r.newBadges);
      setTimeout(() => nextButton.current?.focus(), 50);
    } catch {
      setFailed(true);
    }
  }

  const last = board + 1 >= boards.length;
  const next = () => (last ? setDone(true) : setBoard((b) => b + 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLButtonElement && e.key === 'Enter') return;
      if (phase === 'idle' && /^[1-4]$/.test(e.key) && promptIds[Number(e.key) - 1]) pick(promptIds[Number(e.key) - 1]);
      const letter = LETTERS.indexOf(e.key.toUpperCase());
      if (phase === 'idle' && letter !== -1 && served?.answers[letter]) choose(served.answers[letter]);
      if (e.key === 'Enter') phase === 'revealed' ? next() : check();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const exit = () => {
    if (!history.length || window.confirm('Prekinuti rundu? Odgovoreno do sada se sprema.')) router.push('/igraj');
  };

  if (done) return <RoundResult history={history} mode="parovi" />;

  const beam = phase === 'checking' ? 'locked' : phase === 'revealed' ? (results.every((r) => r.result.correct) ? 'correct' : 'wrong') : 'idle';
  const boardPoints = results.reduce((s, r) => s + r.result.points, 0);
  const resultFor = (id: string) => results.find((r) => r.id === id);

  return (
    <GameScreen $beam={beam}>
      <BadgeCelebration badge={badges[0] ?? null} onClose={() => setBadges((b) => b.slice(1))} />
      <RoundTopBar label="Ploča" index={board} total={boards.length} onExit={exit} timer={{ running: phase === 'idle', limitSec: MODES.parovi.bonusSec, key: board }} />

      {failed && <ErrorText role="alert">Nešto je pošlo po zlu. Osvježi stranicu i nastavi.</ErrorText>}

      {served && (
        <Stage>
          <CategoryChip category={served.category} />
          <QuestionText>Spoji pojmove s odgovorima</QuestionText>

          <Columns>
            <List>
              <ListLabel>Pojmovi</ListLabel>
              {served.prompts.map((p, i) => {
                const r = resultFor(p.id);
                const state = rowState(p.id, selected, r);
                const label = r ? (r.result.correct ? 'točno' : `netočno, točno je ${r.result.answer}`) : pairs[p.id] ? `spojeno s ${pairs[p.id]}` : 'nije spojeno';
                return (
                  <Row key={p.id} type="button" $state={state} disabled={phase !== 'idle'} onClick={() => pick(p.id)} aria-pressed={state === 'selected'} aria-label={`${i + 1}: ${p.prompt}, ${label}`}>
                    <b>{i + 1}</b>
                    <strong>{p.prompt}</strong>
                    {r ? (
                      <span aria-hidden="true">
                        {r.result.correct ? `✓ ${r.result.answer}` : `✕ ${r.given} · točno: ${r.result.answer}`}
                      </span>
                    ) : (
                      <span className={pairs[p.id] ? 'answer' : undefined} aria-hidden="true">
                        {pairs[p.id] ? `→ ${pairs[p.id]}` : selected === p.id ? 'Odaberi odgovor' : '—'}
                      </span>
                    )}
                  </Row>
                );
              })}
            </List>

            {phase !== 'revealed' && (
              <List>
                <ListLabel>Odgovori</ListLabel>
                {served.answers.map((a, i) => {
                  const n = pairedWith(promptIds, pairs, a);
                  return (
                    <Chip key={a} type="button" $used={n !== undefined} disabled={phase !== 'idle'} onClick={() => choose(a)} aria-label={`${LETTERS[i]}: ${a}${n ? `, spojeno s pojmom ${n}` : ''}`}>
                      <b>{LETTERS[i]}</b>
                      <span>{a}</span>
                      {n !== undefined && <small aria-hidden="true">→ {n}</small>}
                    </Chip>
                  );
                })}
              </List>
            )}
          </Columns>

          {phase === 'idle' && <Muted>Odaberi pojam, pa odgovor. Dodirni spojeni pojam još jednom da ga odspojiš.</Muted>}
          {phase !== 'revealed' && (
            <Button type="button" onClick={check} disabled={phase !== 'idle' || Object.keys(pairs).length < promptIds.length}>
              {phase === 'checking' ? 'Provjeravam…' : 'Provjeri'}
            </Button>
          )}

          {phase === 'revealed' && (
            <>
              {boardPoints > 0 && <PointsPopup points={boardPoints} />}
              <Explain aria-live="polite">
                {results.map((r) => (
                  <article key={r.id}>
                    <h3 className={r.result.correct ? 'ok' : 'bad'}>
                      {r.result.correct ? '✓' : '✕'} {r.prompt}: {r.result.answer}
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
                {last ? 'Pogledaj rezultat' : 'Sljedeća ploča'}
              </Button>
            </>
          )}
        </Stage>
      )}
    </GameScreen>
  );
}
