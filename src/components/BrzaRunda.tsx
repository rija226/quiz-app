'use client';

import { motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { serveQuestion, startRun, submitAnswer } from '@/app/(app)/igraj/actions';
import type { EarnedBadge } from '@/lib/badges.data';
import { feedback } from '@/lib/feedback';
import type { AnswerResult, ServedQuestion } from '@/lib/game';
import { BRZA } from '@/lib/game-rules';
import { focusRing, textStyle } from '@/styles/mixins';
import { motion as tokens } from '@/styles/theme';
import { BadgeCelebration } from './BadgeCelebration';
import { comboRules, multiplierLabel, nextMultiplier, secondsLeft } from './BrzaRunda.helpers';
import { CategoryChip } from './CategoryChip';
import { AnswerOption, GameScreen, Hint, Muted, QuestionText, Scrambled, Stage } from './GameParts';
import { Icon } from './Icon';
import { beamFor, formatSeconds, optionState, sleep, type Phase } from './Round.helpers';
import { RoundResult, type Answered } from './RoundResult';
import { Button, ButtonLink, Card, ErrorText, Lead, Title } from './ui';

const LETTERS = ['A', 'B', 'C', 'D'];

const Options = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[3]};
  ${({ theme }) => theme.media.desktop} {
    grid-template-columns: 1fr 1fr;
    gap: ${({ theme }) => theme.space[4]};
  }
`;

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

const Clock = styled.div<{ $low: boolean }>`
  flex: 1;
  display: grid;
  gap: 6px;
  div:first-child {
    display: flex;
    justify-content: space-between;
    ${textStyle('bodySm')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
  strong {
    ${textStyle('number')};
    color: ${({ theme, $low }) => ($low ? theme.colors.state.wrong : theme.colors.text.primary)};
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
    background: ${({ theme }) => theme.colors.blue.bright};
  }
`;

const Combo = styled(motion.span)`
  min-width: 56px;
  height: ${({ theme }) => theme.size.touch};
  padding: 0 ${({ theme }) => theme.space[2]};
  display: grid;
  place-items: center;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.gold.soft};
  color: ${({ theme }) => theme.colors.gold.base};
  ${textStyle('number')};
`;

const Seconds = styled.p`
  display: grid;
  justify-items: center;
  strong {
    ${textStyle('displayXl')};
    font-size: clamp(96px, 20vw, 160px);
    line-height: 1;
    color: ${({ theme }) => theme.colors.blue.bright};
  }
  span {
    ${textStyle('label')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

/** Brza runda: 60 seconds of multiple choice, the server keeps time and the combo. */
export function BrzaRunda({ ids }: { ids: string[] }) {
  const router = useRouter();
  const [run, setRun] = useState<{ token: string; startedAt: number } | null>(null);
  const [now, setNow] = useState(0);
  const [step, setStep] = useState(0);
  const [q, setQ] = useState<ServedQuestion | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [chosen, setChosen] = useState('');
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [streak, setStreak] = useState(0);
  const [history, setHistory] = useState<Answered[]>([]);
  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const left = run ? secondsLeft(run.startedAt, now) : BRZA.seconds;

  useEffect(() => {
    if (!run || done) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [run, done]);

  // Time is up: an answer already on its way still counts (the server allows a short grace).
  useEffect(() => {
    if (run && left <= 0 && phase !== 'locked') setDone(true);
  }, [run, left, phase]);

  useEffect(() => {
    if (!run || done) return;
    if (step >= ids.length) return setDone(true);
    let live = true;
    setPhase('loading');
    setQ(null);
    setResult(null);
    setChosen('');
    serveQuestion(ids[step], 'brza', run.token)
      .then((served) => {
        if (!live) return;
        setQ(served);
        setPhase('idle');
      })
      .catch(() => live && setDone(true));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, step]);

  async function start() {
    try {
      const token = await startRun();
      setNow(Date.now());
      setRun({ token, startedAt: Date.now() });
    } catch {
      setFailed(true);
    }
  }

  async function answer(given: string) {
    if (phase !== 'idle' || !q) return;
    setChosen(given);
    setPhase('locked');
    try {
      const r = await submitAnswer(q.token, given);
      setResult(r);
      setPhase('revealed');
      feedback(r.correct ? 'correct' : 'wrong');
      setStreak((s) => (r.correct ? s + 1 : 0));
      setHistory((h) => [...h, { question: q.question, category: q.category, given, result: r }]);
      if (r.newBadges.length) setBadges((b) => [...b, ...r.newBadges]);
      await sleep(tokens.duration.reveal);
      setStep((s) => s + 1);
    } catch {
      setDone(true);
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === 'idle' && q?.options && /^[1-4]$/.test(e.key)) answer(q.options[Number(e.key) - 1]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (done) {
    return (
      <>
        <BadgeCelebration badge={badges[0] ?? null} onClose={() => setBadges((b) => b.slice(1))} />
        <RoundResult history={history} mode="brza" title="Vrijeme je isteklo" />
      </>
    );
  }

  if (!run) {
    return (
      <GameScreen $beam="idle">
        <Stage>
          <Title>Brza runda</Title>
          <Seconds>
            <strong>{BRZA.seconds}</strong>
            <span>sekundi</span>
          </Seconds>
          <Card>
            <Lead>Odgovori na što više pitanja. Točni odgovori zaredom množe bodove: {comboRules()}.</Lead>
          </Card>
          {failed && <ErrorText role="alert">Nešto je pošlo po zlu. Pokušaj ponovno.</ErrorText>}
          <Button type="button" onClick={start} autoFocus>
            Kreni
          </Button>
          <ButtonLink href="/igraj" $variant="secondary">
            Natrag
          </ButtonLink>
        </Stage>
      </GameScreen>
    );
  }

  const exit = () => {
    if (!history.length || window.confirm('Prekinuti rundu? Odgovoreno do sada se sprema.')) router.push('/igraj');
  };
  const correct = history.filter((h) => h.result.correct).length;

  return (
    <GameScreen $beam={beamFor(phase, result)}>
      <Bar>
        <Exit type="button" aria-label="Završi rundu" onClick={exit}>
          <Icon name="close" />
        </Exit>
        <Clock $low={left <= 10}>
          <div>
            <span>Točno: {correct}</span>
            <strong aria-label={`Preostalo ${Math.ceil(left)} sekundi`}>{formatSeconds(Math.ceil(left))}</strong>
          </div>
          <Track>
            <span style={{ width: `${(left / BRZA.seconds) * 100}%` }} />
          </Track>
        </Clock>
        <Combo key={nextMultiplier(streak)} initial={{ scale: 1.3 }} animate={{ scale: 1 }} aria-label={`Niz ${streak}, sljedeći točan ${multiplierLabel(nextMultiplier(streak))}`}>
          {multiplierLabel(nextMultiplier(streak))}
        </Combo>
      </Bar>

      {q && (
        <Stage>
          <CategoryChip category={q.category} />
          <QuestionText>{q.question}</QuestionText>
          {q.hint && <Hint>{q.hint}</Hint>}
          {q.scrambled && <Scrambled aria-label="Izmiješana slova">{q.scrambled}</Scrambled>}
          {q.options && (
            <Options>
              {q.options.map((o, i) => (
                <AnswerOption key={o} letter={LETTERS[i]} text={o} state={optionState(o, chosen, phase, result?.answer)} onClick={() => answer(o)} />
              ))}
            </Options>
          )}
          {phase === 'revealed' && result && (
            <Muted aria-live="polite">{result.correct ? (result.points ? `+${result.points}` : 'Točno') : `Točno je: ${result.answer}`}</Muted>
          )}
        </Stage>
      )}
    </GameScreen>
  );
}
