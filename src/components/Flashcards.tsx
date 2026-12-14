'use client';

import { motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { flipCard, gradeCard, serveQuestion } from '@/app/(app)/igraj/actions';
import type { EarnedBadge } from '@/lib/badges.data';
import { feedback } from '@/lib/feedback';
import { BadgeCelebration } from './BadgeCelebration';
import type { Reveal, ServedQuestion } from '@/lib/game';
import { textStyle } from '@/styles/mixins';
import { CategoryChip } from './CategoryChip';
import { GameScreen, Hint, Muted, QuestionText, RoundTopBar, Scrambled } from './GameParts';
import { Button, ButtonLink, Card, ErrorText, Screen, Title } from './ui';
import { knewLabel } from './Flashcards.helpers';

const Face = styled(motion.section)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[4]};
  min-height: 320px;
  padding: ${({ theme }) => theme.space[6]};
  border-radius: ${({ theme }) => theme.radius.xl};
  background: ${({ theme }) => theme.colors.surface.base};
  box-shadow: ${({ theme }) => `${theme.shadow.raised}, ${theme.shadow.highlight}`};
`;

const CardStage = styled.div`
  width: 100%;
  max-width: 640px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[6]};
`;

const Answer = styled.p`
  ${textStyle('displayMd')};
  color: ${({ theme }) => theme.colors.gold.base};
`;

const Grades = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.space[3]};
  button {
    height: 72px;
    flex-direction: column;
    gap: 0;
  }
  small {
    ${textStyle('bodySm')};
    font-family: ${({ theme }) => theme.fonts.body};
  }
`;

const NotKnew = styled(Button)`
  background: ${({ theme }) => theme.colors.state.wrongSoft};
  box-shadow: inset 0 0 0 2px ${({ theme }) => theme.colors.state.wrong};
  color: ${({ theme }) => theme.colors.text.primary};
`;

type Phase = 'loading' | 'front' | 'back' | 'busy';

export function Flashcards({ ids }: { ids: string[] }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [q, setQ] = useState<ServedQuestion | null>(null);
  const [back, setBack] = useState<(Reveal & { knewDays: number }) | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [knew, setKnew] = useState(0);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const [badges, setBadges] = useState<EarnedBadge[]>([]);
  const celebration = <BadgeCelebration badge={badges[0] ?? null} onClose={() => setBadges((b) => b.slice(1))} />;

  useEffect(() => {
    let live = true;
    setPhase('loading');
    setQ(null);
    setBack(null);
    serveQuestion(ids[index], 'kartice')
      .then((s) => {
        if (!live) return;
        setQ(s);
        setPhase('front');
      })
      .catch(() => setFailed(true));
    return () => {
      live = false;
    };
  }, [ids, index]);

  async function flip() {
    if (phase !== 'front' || !q) return;
    setPhase('busy');
    try {
      setBack(await flipCard(q.token));
      setPhase('back');
    } catch {
      setFailed(true);
    }
  }

  async function grade(k: boolean) {
    if (phase !== 'back' || !q) return;
    setPhase('busy');
    try {
      const earned = await gradeCard(q.token, k);
      if (earned.length) setBadges(earned);
      feedback(k ? 'correct' : 'wrong');
      if (k) setKnew((n) => n + 1);
      if (index + 1 < ids.length) setIndex(index + 1);
      else setDone(true);
    } catch {
      setFailed(true);
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' && phase === 'front' && !(document.activeElement instanceof HTMLButtonElement)) {
        e.preventDefault();
        flip();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (done) {
    return (
      <Screen $beam="gold">
        {celebration}
        <Title>Kartice gotove</Title>
        <Card>
          <p>
            Znao si {knew} od {ids.length}. Kartice ne donose bodove, ali ulaze u ponavljanje i niz dana.
          </p>
        </Card>
        <ButtonLink href="/">
          Natrag na početnu
        </ButtonLink>
      </Screen>
    );
  }

  return (
    <GameScreen $beam="idle">
      {celebration}
      <RoundTopBar label="Kartica" index={index} total={ids.length} onExit={() => router.push('/igraj')} />
      {failed && <ErrorText role="alert">Nešto je pošlo po zlu. Osvježi stranicu i nastavi.</ErrorText>}
      <CardStage>
      {q && (
        <Face key={`${index}-${back ? 'b' : 'f'}`} initial={{ rotateY: 90, opacity: 0.4 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
          <CategoryChip category={q.category} />
          <QuestionText>{q.question}</QuestionText>
          {q.hint && <Hint>{q.hint}</Hint>}
          {q.scrambled && <Scrambled>{q.scrambled}</Scrambled>}
          {back && (
            <>
              <Answer>{back.answer}</Answer>
              <Muted style={{ textAlign: 'left' }}>{back.explanation}</Muted>
              {back.sources.map((s) => (
                <Muted key={s.url} style={{ textAlign: 'left' }}>
                  Izvor:{' '}
                  <a href={s.url} target="_blank" rel="noreferrer">
                    {s.title}
                  </a>
                </Muted>
              ))}
            </>
          )}
        </Face>
      )}
      {q && !back && (
        <Button $variant="secondary" type="button" onClick={flip} disabled={phase !== 'front'}>
          Okreni karticu
        </Button>
      )}
      {back && (
        <Grades>
          <NotKnew type="button" onClick={() => grade(false)} disabled={phase !== 'back'}>
            ✕ Nisam znao<small>Opet danas</small>
          </NotKnew>
          <Button type="button" onClick={() => grade(true)} disabled={phase !== 'back'}>
            ✓ Znao sam<small>{knewLabel(back.knewDays)}</small>
          </Button>
        </Grades>
      )}
      <Muted>Budi iskren: ponavljanje se prilagođava tvom odgovoru.</Muted>
      </CardStage>
    </GameScreen>
  );
}
