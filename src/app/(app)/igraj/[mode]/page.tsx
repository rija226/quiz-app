import { notFound } from 'next/navigation';
import { BrzaRunda } from '@/components/BrzaRunda';
import { Flashcards } from '@/components/Flashcards';
import { Godine } from '@/components/Godine';
import { Parovi } from '@/components/Parovi';
import { Procjena } from '@/components/Procjena';
import { Tragovi } from '@/components/Tragovi';
import { Round } from '@/components/Round';
import { ButtonLink, Card, Lead, Screen, Title } from '@/components/ui';
import { pickRound } from '@/lib/game';
import { isMode } from '@/lib/game-rules';
import { requireMember } from '@/lib/profile';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ mode: string }>; searchParams: Promise<{ podrucja?: string }> };

export default async function ModePage({ params, searchParams }: Props) {
  const { mode } = await params;
  if (!isMode(mode)) notFound();
  const { profile } = await requireMember();
  // ?podrucja=1: only the user's focus categories ("Vježbaj svoja područja").
  const focus = (await searchParams).podrucja ? profile.focus_categories : undefined;
  const ids = await pickRound(profile.id, mode, focus);

  if (!ids.length) {
    return (
      <Screen>
        <Title>{mode === 'greske' ? 'Nema grešaka' : 'Nema pitanja'}</Title>
        <Card>
          <Lead>{mode === 'greske' ? 'Trenutno nemaš ništa za ispraviti. Svaka čast.' : 'Još nema pitanja za ovaj način.'}</Lead>
        </Card>
        <ButtonLink href="/igraj" $variant="secondary">
          Natrag
        </ButtonLink>
      </Screen>
    );
  }

  // A new key per visit restarts the round when the user comes back to the same mode.
  if (mode === 'kartice') return <Flashcards key={Date.now()} ids={ids} />;
  if (mode === 'brza') return <BrzaRunda key={Date.now()} ids={ids} />;
  if (mode === 'parovi') return <Parovi key={Date.now()} ids={ids} />;
  if (mode === 'godine') return <Godine key={Date.now()} ids={ids} />;
  if (mode === 'procjena') return <Procjena key={Date.now()} ids={ids} />;
  if (mode === 'tragovi') return <Tragovi key={Date.now()} ids={ids} />;
  return <Round key={Date.now()} mode={mode} ids={ids} />;
}
