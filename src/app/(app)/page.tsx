import Link from 'next/link';
import { Avatar } from '@/components/Avatar';
import { HeroButton } from '@/components/HeroButton';
import { LeaderList, LeaderRow } from '@/components/LeaderRow';
import { StatCard, StatGrid } from '@/components/StatCard';
import { Column, Columns, Lead, MobileOnly, Page, Panel, PanelHeader, Title } from '@/components/ui';
import { ChallengeCard, FocusAreas } from '@/components/HomeCards';
import { challengeOverview } from '@/lib/challenge';
import { homeStats, leaderboard } from '@/lib/game';
import { myFocus } from '@/lib/team';
import { daysUntilQuiz } from '@/lib/game-rules';
import { requireMember } from '@/lib/profile';
import { quizSentence, roundMinutes } from './page.helpers';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { profile } = await requireMember();
  const [stats, board, challenge, areas] = await Promise.all([
    homeStats(profile.id),
    leaderboard('tjedna'),
    challengeOverview(profile.id),
    myFocus(profile.id, profile.focus_categories),
  ]);
  const roundSize = Math.min(20, stats.due + stats.fresh);
  const myIndex = board.findIndex((r) => r.user_id === profile.id);

  return (
    <Page>
      <MobileOnly>
        <img src="/brand/ikona.svg" alt="Opće neznanje" width={36} height={36} />
      </MobileOnly>

      <header style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'grid', gap: 8 }}>
          <Title>Bok, {profile.nickname}!</Title>
          <Lead>{quizSentence(daysUntilQuiz(new Date()))}</Lead>
        </div>
        <Link href="/profil" aria-label="Moj profil">
          <Avatar nickname={profile.nickname} color={profile.avatar_color} url={profile.avatar_url} size={44} me />
        </Link>
      </header>

      <Columns>
        <Column>
          <StatGrid>
            <StatCard label="Danas" value={stats.due} text="pitanja za ponoviti" sub={`${stats.due} ponavljanja · ${stats.fresh} novih`} />
            <StatCard label="Niz" value={stats.streak} text="dana zaredom" color="amber" />
          </StatGrid>
          <HeroButton
            href="/igraj/ponudeni"
            title={roundSize ? 'Nastavi učenje' : 'Sve je ponovljeno'}
            sub={roundSize ? `${roundSize} pitanja · oko ${roundMinutes(roundSize)} min` : 'Igraj nasumičnu rundu'}
          />
          <ChallengeCard
            week={challenge.week}
            played={challenge.finished}
            members={challenge.people.length}
            me={challenge.me}
            rank={challenge.finished.findIndex((p) => p.user_id === profile.id) + 1}
            total={challenge.challenge.question_ids.length}
          />
        </Column>

        <Column>
          <Panel>
            <PanelHeader>
              <h2>Tvoja područja</h2>
            </PanelHeader>
            <FocusAreas areas={areas} />
          </Panel>
          <Panel>
            <PanelHeader>
              <h2>Ovaj tjedan</h2>
              <Link href="/ljestvica">Cijela ljestvica</Link>
            </PanelHeader>
            {board.length ? (
              <LeaderList>
                {board.slice(0, 5).map((r, i) => (
                  <LeaderRow key={r.user_id} row={r} rank={i + 1} me={r.user_id === profile.id} />
                ))}
                {myIndex >= 5 && <LeaderRow row={board[myIndex]} rank={myIndex + 1} me />}
              </LeaderList>
            ) : (
              <Lead>Ovaj tjedan još nitko nema bodova. Odigraj rundu i budi prvi na ljestvici.</Lead>
            )}
          </Panel>
        </Column>
      </Columns>
    </Page>
  );
}
