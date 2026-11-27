import { redirect } from 'next/navigation';
import { Round } from '@/components/Round';
import { challengeOverview } from '@/lib/challenge';
import { requireMember } from '@/lib/profile';

export const dynamic = 'force-dynamic';

export default async function ChallengePlayPage() {
  const { profile } = await requireMember();
  const o = await challengeOverview(profile.id);
  if (o.me.finished) redirect('/izazov/rezultat');
  return <Round key={Date.now()} challenge={{ total: o.challenge.question_ids.length }} />;
}
