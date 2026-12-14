'use client';

import { motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { nextClue, serveQuestion, submitAnswer } from '@/app/(app)/igraj/actions';
import type { EarnedBadge } from '@/lib/badges.data';
import { feedback } from '@/lib/feedback';
import type { AnswerResult, ServedQuestion } from '@/lib/game';
import { clueMultiplier, MODES } from '@/lib/game-rules';
import { textStyle } from '@/styles/mixins';
import { BadgeCelebration } from './BadgeCelebration';
import { CategoryChip } from './CategoryChip';
import { ExplanationCard, GameScreen, Muted, PointsPopup, QuestionText, RevealRow, RoundTopBar, Stage } from './GameParts';
import { beamFor, typedHelp, type Phase } from './Round.helpers';
import { RoundResult, type Answered } from './RoundResult';
import { nextLabel, times, usedLabel, worthNow } from './Tragovi.helpers';
import { Button, ErrorText, Input, Label } from './ui';

const Clues = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  margin: 0;
  padding: 0;
  list-style: none;
  text-align: left;
`;

const Clue = styled(motion.li)`
  display: flex;
  gap: ${({ theme }) => theme.space[3]};
  padding: ${({ theme }) => theme.space[4]};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface.base};
  box-shadow: ${({ theme }) => theme.shadow.hairline};
  ${textStyle('bodyLg')};
  b {
    display: grid;
    place-items: center;
    flex: none;
    width: 32px;
    height: 32px;
    border-radius: ${({ theme }) => theme.radius.sm};
    background: ${({ theme }) => theme.colors.gold.soft};
    color: ${({ theme }) => theme.colors.gold.base};
    ${textStyle('number')};
  }
`;

const Worth = styled.p`
  ${textStyle('bodySm')};
  color: ${({ theme }) => theme.colors.gold.base};
`;

const Form = styled.form`
  display: grid;
  max-width: 640px;
  width: 100%;
  margin: 0 auto;
  text-align: left;
  gap: ${({ theme }) => theme.space[3]};
`;

const Buttons = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[3]};
`;

/** Tragovi: guess from clues, hardest first; the server counts what was revealed and scores by it. */
export function Tragovi({ ids }: { ids: string[] }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [q, setQ] = useState<ServedQuestion | null>(null);
  const [clues, setClues] = useState<string[]>([]);
  const [question, setQuestion] = useState<string>();
  const [revealed, setRevealed] = useState(1);
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState('');
  const [phase, setPhase] = useState<Phase>('loading');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [history, setHistory] = useState<Answered[]>([]);
  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const nextButton = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let live = true;
    setPhase('loading');
    setQ(null);
    setResult(null);
    setText('');
    setQuestion(undefined);
    setRevealed(1);
    serveQuestion(ids[step], 'tragovi')
      .then((served) => {
        if (!live) return;
        setQ(served);
        setClues(served.clues ?? []);
        setPhase('idle');
        setTimeout(() => input.current?.focus(), 50);
      })
      .catch(() => setFailed(true));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  async function more() {
    if (phase !== 'idle' || !q || busy || revealed > 3) return;
    setBusy(true);
    try {
      const r = await nextClue(q.token);
      setClues(r.clues);
      setRevealed(r.revealed);
      setQuestion(r.question);
      input.current?.focus();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  async function answer(given: string) {
    if (phase !== 'idle' || !q || busy) return;
    setChosen(given);
    setPhase('locked');
    try {
      const r = await submitAnswer(q.token, given);
      setResult(r);
      setPhase('revealed');
      feedback(r.correct ? 'correct' : 'wrong');
      setHistory((h) => [...h, { question: r.question ?? '', category: q.category, given, result: r }]);
      if (r.newBadges.length) setBadges(r.newBadges);
      setTimeout(() => nextButton.current?.focus(), 50);
    } catch {
      setFailed(true);
    }
  }

  const last = step + 1 >= ids.length;
  const next = () => (last ? setDone(true) : setStep((s) => s + 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === 'revealed' && e.key === 'Enter' && document.activeElement !== nextButton.current) next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const exit = () => {
    if (!history.length || window.confirm('Prekinuti rundu? Odgovoreno do sada se sprema.')) router.push('/igraj');
  };

  if (done) return <RoundResult history={history} mode="tragovi" />;

  // After answering, show every clue and the question, so the reveal teaches the whole fact.
  const shownClues = result?.clues ?? clues;
  const shownQuestion = result?.question ?? question;

  return (
    <GameScreen $beam={beamFor(phase, result)}>
      <BadgeCelebration badge={badges[0] ?? null} onClose={() => setBadges((b) => b.slice(1))} />
      <RoundTopBar label="Pitanje" index={step} total={ids.length} onExit={exit} timer={{ running: phase === 'idle', limitSec: MODES.tragovi.bonusSec, key: step }} />

      {failed && <ErrorText role="alert">Nešto je pošlo po zlu. Osvježi stranicu i nastavi.</ErrorText>}

      {q && (
        <Stage>
          <CategoryChip category={q.category} />
          <QuestionText>{shownQuestion ?? 'Pogodi iz tragova'}</QuestionText>

          <Clues aria-live="polite">
            {shownClues.map((c, i) => (
              <Clue key={c} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <b>{i + 1}</b>
                <span>{c}</span>
              </Clue>
            ))}
          </Clues>

          {phase !== 'revealed' && (
            <Form
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) answer(text);
              }}
            >
              <Worth>{worthNow(revealed)}</Worth>
              <Label>
                Tvoj odgovor
                <Input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder={q.answerType === 'person' ? 'Ime i prezime' : 'Odgovor'} disabled={phase !== 'idle'} autoComplete="off" />
              </Label>
              <Muted style={{ textAlign: 'left' }}>{typedHelp(null, '', q.answerType)}</Muted>
              <Buttons>
                {revealed <= 3 ? (
                  <Button $variant="secondary" type="button" disabled={phase !== 'idle' || busy} onClick={more}>
                    {nextLabel(revealed)}
                  </Button>
                ) : (
                  <Button $variant="secondary" type="button" disabled={phase !== 'idle'} onClick={() => answer('')}>
                    Ne znam
                  </Button>
                )}
                <Button type="submit" disabled={phase !== 'idle' || !text.trim()}>
                  Provjeri
                </Button>
              </Buttons>
            </Form>
          )}

          {phase === 'revealed' && result && (
            <>
              {result.points > 0 && <PointsPopup points={result.points} />}
              <Muted>
                {result.correct
                  ? `Pogođeno ${usedLabel(result.revealed ?? 1)} · ${times(clueMultiplier(result.revealed ?? 1))}`
                  : typedHelp(result, chosen, q.answerType)}
              </Muted>
              <RevealRow>
                <ExplanationCard correct={result.correct} info={result} result={result} showAnswer />
                <Button ref={nextButton} type="button" onClick={next}>
                  {last ? 'Pogledaj rezultat' : 'Sljedeće pitanje'}
                </Button>
              </RevealRow>
            </>
          )}
        </Stage>
      )}
    </GameScreen>
  );
}
