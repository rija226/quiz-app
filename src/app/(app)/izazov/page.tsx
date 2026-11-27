import { redirect } from 'next/navigation';
import { Avatar } from '@/components/Avatar';
import { ChallengeHero, RuleList, WhoPlayed } from '@/components/ChallengeParts';
import { ButtonLink, Lead, Page, Small } from '@/components/ui';
import { challengeOverview } from '@/lib/challenge';
import { requireMember } from '@/lib/profile';

export const dynamic = 'force-dynamic';

export default async function ChallengeIntroPage() {
  const { profile } = await requireMember();
  const o = await challengeOverview(profile.id);
  if (o.me.finished) redirect('/izazov/rezultat');
  const total = o.challenge.question_ids.length;

  return (
    <Page $narrow $beam="gold">
      <ChallengeHero week={o.week} title="Tjedni izazov" text="Ista pitanja za cijelu ekipu. Tko pobijedi, nosi titulu do sljedeće srijede." />
      <RuleList
        rules={[
          `${total} pitanja, ista za cijelu ekipu`,
          'Pola ponuđenih odgovora, pola upisivanja',
          'Bez odbrojavanja, brzina donosi mali bonus',
          'Zatvara se u srijedu u 18 h, sat prije kviza',
        ]}
      />
      <WhoPlayed>
        <Lead>
          Odigralo je {o.finished.length} od {o.people.length}. Rezultate vidiš kad završiš.
        </Lead>
        <ul>
          {o.people.map((p) => (
            <li key={p.user_id} data-done={p.finished || undefined} data-me={p.user_id === profile.id || undefined}>
              <Avatar nickname={p.nickname} color={p.avatar_color} url={p.avatar_url} size={44} me={p.user_id === profile.id} />
              <span>{p.nickname}</span>
            </li>
          ))}
        </ul>
      </WhoPlayed>
      <ButtonLink href="/izazov/igraj">{o.me.answered ? `Nastavi izazov (${o.me.answered}/${total})` : 'Kreni u izazov'}</ButtonLink>
      <Small>Igra se jednom. Ako izađeš, nastavljaš gdje si stao.</Small>
    </Page>
  );
}
