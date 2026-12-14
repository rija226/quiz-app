'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { serveQuestion, submitAnswer } from '@/app/(app)/igraj/actions';
import type { EarnedBadge } from '@/lib/badges.data';
import { feedback } from '@/lib/feedback';
import type { AnswerResult, ServedQuestion } from '@/lib/game';
import { MODES } from '@/lib/game-rules';
import { focusRing, textStyle } from '@/styles/mixins';
import { BadgeCelebration } from './BadgeCelebration';
import { CategoryChip } from './CategoryChip';
import { ExplanationCard, GameScreen, Muted, PointsPopup, QuestionText, RevealRow, RoundTopBar, Stage } from './GameParts';
import { estimateLabel, formatValue, offLine, parseValue, startValue } from './Procjena.helpers';
import { beamFor, type Phase } from './Round.helpers';
import { RoundResult, type Answered } from './RoundResult';
import { Button, ErrorText, Input, Label } from './ui';

const Dial = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[4]};
  padding: ${({ theme }) => theme.space[5]};
  border-radius: ${({ theme }) => theme.radius.xl};
  background: ${({ theme }) => theme.colors.surface.base};
  text-align: center;
  output {
    ${textStyle('displayXl')};
    color: ${({ theme }) => theme.colors.gold.base};
  }
`;

const Slider = styled.input`
  width: 100%;
  height: ${({ theme }) => theme.size.touch};
  accent-color: ${({ theme }) => theme.colors.gold.base};
  cursor: pointer;
  ${focusRing};
`;

const Ends = styled.div`
  display: flex;
  justify-content: space-between;
  ${textStyle('bodySm')};
  color: ${({ theme }) => theme.colors.text.tertiary};
`;

const Row = styled.form`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: end;
  gap: ${({ theme }) => theme.space[3]};
  text-align: left;
`;

const Outcome = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space[1]};
  ${textStyle('bodyLg')};
  strong {
    ${textStyle('displaySm')};
  }
  span {
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

/** Procjena broja: slider or typed number; the server scores by how close the estimate is. */
export function Procjena({ ids }: { ids: string[] }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [q, setQ] = useState<ServedQuestion | null>(null);
  const [value, setValue] = useState(0);
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<Phase>('loading');
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [history, setHistory] = useState<Answered[]>([]);
  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const nextButton = useRef<HTMLButtonElement>(null);
  const isYear = q?.answerType === 'year';

  useEffect(() => {
    let live = true;
    setPhase('loading');
    setQ(null);
    setResult(null);
    serveQuestion(ids[step], 'procjena')
      .then((served) => {
        if (!live || !served.range) return;
        const v = startValue(served.range);
        setQ(served);
        setValue(v);
        setText(String(v));
        setPhase('idle');
      })
      .catch(() => setFailed(true));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  async function check() {
    if (phase !== 'idle' || !q) return;
    setPhase('locked');
    feedback('lock');
    try {
      const r = await submitAnswer(q.token, String(value));
      setResult(r);
      setPhase('revealed');
      feedback(r.points > 0 ? 'correct' : 'wrong');
      setHistory((h) => [...h, { question: q.question, category: q.category, given: formatValue(value, isYear), result: r }]);
      if (r.newBadges.length) setBadges(r.newBadges);
      setTimeout(() => nextButton.current?.focus(), 50);
    } catch {
      setFailed(true);
    }
  }

  const last = step + 1 >= ids.length;
  const next = () => (last ? setDone(true) : setStep((s) => s + 1));

  const exit = () => {
    if (!history.length || window.confirm('Prekinuti rundu? Odgovoreno do sada se sprema.')) router.push('/igraj');
  };

  if (done) return <RoundResult history={history} mode="procjena" />;

  const range = q?.range;
  const e = result?.estimate;

  return (
    <GameScreen $beam={phase === 'revealed' && e ? (e.closeness > 0 ? 'correct' : 'wrong') : beamFor(phase, null)}>
      <BadgeCelebration badge={badges[0] ?? null} onClose={() => setBadges((b) => b.slice(1))} />
      <RoundTopBar label="Pitanje" index={step} total={ids.length} onExit={exit} timer={{ running: phase === 'idle', limitSec: MODES.procjena.bonusSec, key: step }} />

      {failed && <ErrorText role="alert">Nešto je pošlo po zlu. Osvježi stranicu i nastavi.</ErrorText>}

      {q && range && (
        <Stage>
          <CategoryChip category={q.category} />
          <QuestionText>{q.question}</QuestionText>

          <Dial>
            <output htmlFor="procjena-slider" aria-live="polite">
              {formatValue(value, isYear)}
            </output>
            <Slider
              id="procjena-slider"
              type="range"
              min={range.min}
              max={range.max}
              step={range.step}
              value={value}
              disabled={phase !== 'idle'}
              aria-label={isYear ? 'Godina' : 'Broj'}
              onChange={(ev) => {
                setValue(Number(ev.target.value));
                setText(ev.target.value);
              }}
            />
            <Ends aria-hidden="true">
              <span>{formatValue(range.min, isYear)}</span>
              <span>{formatValue(range.max, isYear)}</span>
            </Ends>
          </Dial>

          {phase !== 'revealed' && (
            <Row
              onSubmit={(ev) => {
                ev.preventDefault();
                check();
              }}
            >
              <Label>
                Ili upiši {isYear ? 'godinu' : 'broj'}
                <Input
                  inputMode="numeric"
                  value={text}
                  disabled={phase !== 'idle'}
                  onChange={(ev) => {
                    setText(ev.target.value);
                    setValue((v) => parseValue(ev.target.value, v, range));
                  }}
                  onBlur={() => setText(String(value))}
                />
              </Label>
              <Button type="submit" disabled={phase !== 'idle'}>
                {phase === 'locked' ? 'Provjeravam…' : 'Provjeri'}
              </Button>
            </Row>
          )}
          {phase === 'idle' && <Muted>Što bliže, to više bodova. Pun iznos samo za pogodak u broj.</Muted>}

          {phase === 'revealed' && result && e && (
            <>
              {result.points > 0 && <PointsPopup points={result.points} />}
              <Outcome aria-live="polite">
                <strong>Točno: {formatValue(e.answer, isYear)}</strong>
                <span>
                  Tvoja procjena: {e.given === null ? '—' : formatValue(e.given, isYear)} · {offLine(e, isYear)}
                </span>
                <span>{result.points > 0 ? `${Math.round(e.closeness * 100)} % bodova` : result.repeatThisWeek ? 'Već bodovano ovaj tjedan' : 'Predaleko za bodove'}</span>
              </Outcome>
              <RevealRow>
                <ExplanationCard correct={e.closeness > 0} label={estimateLabel(e, result.correct)} info={result} showAnswer={false} />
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
