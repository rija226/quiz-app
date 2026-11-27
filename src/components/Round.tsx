'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { serveChallengeQuestion, serveQuestion, submitAnswer } from '@/app/(app)/igraj/actions';
import type { EarnedBadge } from '@/lib/badges.data';
import { feedback } from '@/lib/feedback';
import { BadgeCelebration } from './BadgeCelebration';
import type { AnswerResult, ServedQuestion } from '@/lib/game';
import { CategoryChip } from './CategoryChip';
import { AnswerOption, ExplanationCard, GameScreen, Hint, Muted, PointsPopup, QuestionText, RevealRow, RoundTopBar, Scrambled, Stage } from './GameParts';
import { TRUE_FALSE } from '@/lib/game-rules';
import { textStyle } from '@/styles/mixins';
import { beamFor, optionState, sleep, trueFalseCorrect, typedHelp, type Phase } from './Round.helpers';
import { RoundResult, type Answered } from './RoundResult';
import { Button, ErrorText, Input, Label } from './ui';

const LETTERS = ['A', 'B', 'C', 'D'];

const Options = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  ${({ theme }) => theme.media.desktop} {
    grid-template-columns: 1fr 1fr;
    gap: ${({ theme }) => theme.space[4]};
  }
`;

const TypedForm = styled.form`
  display: grid;
  max-width: 640px;
  margin: 0 auto;
  text-align: left;
  gap: ${({ theme }) => theme.space[3]};
`;

/** Točno ili netočno: the answer the player has to judge. */
const Proposal = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[1]};
  padding: ${({ theme }) => theme.space[5]};
  border-radius: ${({ theme }) => theme.radius.xl};
  background: ${({ theme }) => theme.colors.surface.base};
  box-shadow: inset 0 0 0 2px ${({ theme }) => theme.colors.gold.soft};
  small {
    ${textStyle('label')};
    color: ${({ theme }) => theme.colors.gold.base};
  }
  strong {
    ${textStyle('displaySm')};
  }
`;

const TwoOptions = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[3]};
`;

const Buttons = styled.div`
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: ${({ theme }) => theme.space[3]};
`;

/** A practice round over `ids`, or the weekly challenge (the server picks each next question). */
type Props = { mode: 'ponudeni' | 'greske' | 'upisi' | 'tocno'; ids: string[]; challenge?: never } | { challenge: { total: number }; mode?: never; ids?: never };

export function Round(props: Props) {
  const router = useRouter();
  const challenge = Boolean(props.challenge);
  const [step, setStep] = useState(0);
  const [index, setIndex] = useState(0);
  const [total, setTotal] = useState(props.ids?.length ?? props.challenge!.total);
  const [q, setQ] = useState<ServedQuestion | null>(null);
  const trueFalse = props.mode === 'tocno';
  const typed = q ? !q.options && !trueFalse : props.mode === 'upisi';
  const choices = trueFalse ? [...TRUE_FALSE] : q?.options;
  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const [phase, setPhase] = useState<Phase>('loading');
  const [chosen, setChosen] = useState('');
  const [text, setText] = useState('');
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [combo, setCombo] = useState(0);
  const [history, setHistory] = useState<Answered[]>([]);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const nextButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let live = true;
    setPhase('loading');
    setResult(null);
    setChosen('');
    setText('');
    const load = props.challenge
      ? serveChallengeQuestion().then((next) => {
          if (!next) return null;
          setIndex(next.index);
          setTotal(next.total);
          return next.question;
        })
      : serveQuestion(props.ids[step], props.mode);
    load
      .then((served) => {
        if (!live) return;
        if (!served) return router.replace('/izazov/rezultat');
        setQ(served);
        setPhase('idle');
      })
      .catch(() => setFailed(true));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  async function answer(given: string) {
    if (phase !== 'idle' || !q) return;
    setChosen(given);
    setPhase('locked');
    if (!typed) feedback('lock');
    try {
      const [r] = await Promise.all([submitAnswer(q.token, given), sleep(typed ? 0 : 800)]);
      setResult(r);
      setPhase('revealed');
      feedback(r.correct ? 'correct' : 'wrong');
      setCombo((c) => (r.correct ? c + 1 : 0));
      setHistory((h) => [
        ...h,
        { question: q.question, category: q.category, given: q.proposal ? `„${q.proposal}” – ${given.toLowerCase()}` : given, result: r },
      ]);
      if (r.newBadges.length) setBadges(r.newBadges);
      setTimeout(() => nextButton.current?.focus(), 50);
    } catch {
      setFailed(true);
    }
  }

  const last = challenge ? Boolean(result?.challengeFinished) : step + 1 >= total;
  const next = () => {
    if (challenge && last) return router.push('/izazov/rezultat');
    if (last) return setDone(true);
    setStep((s) => s + 1);
    if (!challenge) setIndex((i) => i + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === 'idle' && !typed && choices && /^[1-4]$/.test(e.key) && choices[Number(e.key) - 1]) answer(choices[Number(e.key) - 1]);
      if (phase === 'revealed' && e.key === 'Enter' && document.activeElement !== nextButton.current) next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const exit = () => {
    if (challenge) return router.push('/izazov');
    if (!history.length || window.confirm('Prekinuti rundu? Odgovoreno do sada se sprema.')) router.push('/igraj');
  };

  if (done) return <RoundResult history={history} mode={props.mode ?? 'izazov'} />;

  return (
    <GameScreen $beam={beamFor(phase, result)}>
      <BadgeCelebration badge={badges[0] ?? null} onClose={() => setBadges((b) => b.slice(1))} />
      <RoundTopBar
        label="Pitanje"
        index={index}
        total={total}
        onExit={exit}
        combo={combo}
        timer={{ running: phase === 'idle', limitSec: typed ? 45 : 30, key: index }}
      />

      {failed && <ErrorText role="alert">Nešto je pošlo po zlu. Osvježi stranicu i nastavi.</ErrorText>}

      {q && (
        <Stage>
          <CategoryChip category={q.category} />
          <QuestionText>{q.question}</QuestionText>
          {q.hint && <Hint>{q.hint}</Hint>}
          {q.scrambled && <Scrambled aria-label="Izmiješana slova">{q.scrambled}</Scrambled>}

          {trueFalse && q.proposal && (
            <>
              <Proposal>
                <small>Ponuđeni odgovor</small>
                <strong>{q.proposal}</strong>
              </Proposal>
              <TwoOptions>
                {TRUE_FALSE.map((o, i) => (
                  <AnswerOption key={o} letter={String(i + 1)} text={o} state={optionState(o, chosen, phase, trueFalseCorrect(q.proposal!, result))} onClick={() => answer(o)} />
                ))}
              </TwoOptions>
            </>
          )}

          {!typed && !trueFalse && q.options && (
            <Options>
              {q.options.map((o, i) => (
                <AnswerOption key={o} letter={LETTERS[i]} text={o} state={optionState(o, chosen, phase, result?.answer)} onClick={() => answer(o)} />
              ))}
            </Options>
          )}

          {typed && (
            <TypedForm
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) answer(text);
              }}
            >
              <Label>
                Tvoj odgovor
                <Input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={q.answerType === 'person' ? 'Ime i prezime' : 'Odgovor'}
                  disabled={phase !== 'idle'}
                  autoFocus
                  autoComplete="off"
                  $invalid={phase === 'revealed' && !result?.correct}
                />
              </Label>
              <Muted style={{ textAlign: 'left' }}>{typedHelp(phase === 'revealed' ? result : null, chosen, q.answerType)}</Muted>
              {phase !== 'revealed' && (
                <Buttons>
                  <Button $variant="secondary" type="button" disabled={phase !== 'idle'} onClick={() => answer('')}>
                    Ne znam
                  </Button>
                  <Button type="submit" disabled={phase !== 'idle' || !text.trim()}>
                    Provjeri
                  </Button>
                </Buttons>
              )}
            </TypedForm>
          )}

          {phase === 'idle' && !typed && <Muted>Nema žurbe. Brži odgovor donosi mali bonus.</Muted>}
          {phase === 'locked' && !typed && <Muted>Zaključano. Otkrivamo…</Muted>}

          {phase === 'revealed' && result && (
            <>
              {result.points > 0 && <PointsPopup points={result.points} />}
              <RevealRow>
                <ExplanationCard correct={result.correct} info={result} result={result} showAnswer={typed || trueFalse} />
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
