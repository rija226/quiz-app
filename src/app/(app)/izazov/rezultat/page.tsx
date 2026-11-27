import { redirect } from 'next/navigation';
import { Avatar } from '@/components/Avatar';
import { AnswerReview, ChallengeHero, MyScore } from '@/components/ChallengeParts';
import { LeaderList, LeaderRow } from '@/components/LeaderRow';
import { formatSeconds } from '@/components/Round.helpers';
import { ButtonLink, Card, Lead, Page, Panel, PanelHeader } from '@/components/ui';
import { challengeOverview, myChallengeAnswers } from '@/lib/challenge';
import { requireMember } from '@/lib/profile';

export const dynamic = 'force-dynamic';

export default async function ChallengeResultPage() {
  const { profile } = await requireMember();
  const o = await challengeOverview(profile.id);
  if (!o.me.finished) redirect('/izazov');

  const answers = await myChallengeAnswers(profile.id, o.challenge);
  const total = o.challenge.question_ids.length;
  const rank = o.finished.findIndex((p) => p.user_id === profile.id) + 1;
  const waiting = o.people.filter((p) => !p.finished);
  const hardest = o.hardest && answers.find((a) => a.id === o.hardest!.questionId);

  return (
    <Page $narrow $beam="gold">
      <ChallengeHero week={o.week} title="Izazov završen" />
      <MyScore correct={o.me.correct} total={total} points={o.me.score} rank={rank} perfect={o.me.correct === total} />

      <Panel>
        <PanelHeader>
          <h2>Ekipa ovaj tjedan</h2>
        </PanelHeader>
        <LeaderList>
          {o.finished.map((p, i) => (
            <LeaderRow
              key={p.user_id}
              rank={i + 1}
              me={p.user_id === profile.id}
              row={{ ...p, points: p.score }}
              sub={`${p.correct}/${total} · ukupno ${formatSeconds(p.total_ms / 1000)}`}
            />
          ))}
        </LeaderList>
        {waiting.map((p) => (
          <div key={p.user_id} style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: 0.6 }}>
            <Avatar nickname={p.nickname} color={p.avatar_color} url={p.avatar_url} size={40} />
            <Lead>
              {p.nickname}: još bez rezultata{p.answered ? ` (${p.answered}/${total})` : ''}, ima vremena do srijede.
            </Lead>
          </div>
        ))}
      </Panel>

      {hardest && o.hardest && (
        <Card>
          <Lead>Ekipa je pala ovdje</Lead>
          <strong>{hardest.question}</strong>
          <Lead>
            Znalo je {o.hardest.knew} od {o.hardest.of}. Točno: {hardest.answer}
          </Lead>
        </Card>
      )}

      <Panel>
        <PanelHeader>
          <h2>Tvoji odgovori</h2>
        </PanelHeader>
        <AnswerReview answers={answers} />
      </Panel>

      <ButtonLink href="/ljestvica">Na ljestvicu</ButtonLink>
      <ButtonLink href="/" $variant="secondary">
        Natrag na početnu
      </ButtonLink>
    </Page>
  );
}
