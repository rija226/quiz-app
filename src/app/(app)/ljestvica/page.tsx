import Link from 'next/link';
import { Avatar } from '@/components/Avatar';
import { LeaderList, LeaderRow } from '@/components/LeaderRow';
import { Podium } from '@/components/Podium';
import { Segmented } from '@/components/Segmented';
import { Column, Lead, Page, Panel, PanelHeader, SideLayout, Title } from '@/components/ui';
import { leaderboard } from '@/lib/game';
import { requireMember } from '@/lib/profile';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<{ razdoblje?: string }> }) {
  const { profile } = await requireMember();
  const period = (await searchParams).razdoblje === 'ukupna' ? 'ukupna' : 'tjedna';
  const [rows, lastWeek] = await Promise.all([leaderboard(period), leaderboard('prosli')]);
  const winner = lastWeek[0];

  return (
    <Page>
      <header style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'grid', gap: 8 }}>
          <Title>Ljestvica</Title>
          <Lead>
            {period === 'tjedna' ? 'Nova ljestvica kreće u srijedu u 18 h, sat prije kviza.' : 'Svi bodovi od prvog dana.'} Kod jednakih bodova
            bolji je brži.
          </Lead>
        </div>
        <div style={{ width: 'min(100%, 320px)' }}>
          <Segmented
            items={[
              { href: '/ljestvica', label: 'Tjedna', active: period === 'tjedna' },
              { href: '/ljestvica?razdoblje=ukupna', label: 'Ukupna', active: period === 'ukupna' },
            ]}
          />
        </div>
      </header>

      <SideLayout>
        <Column>
          {rows.length ? (
            <>
              <Podium rows={rows.slice(0, 3)} meId={profile.id} />
              {rows.length > 3 && (
                <LeaderList start={4}>
                  {rows.slice(3).map((r, i) => (
                    <LeaderRow key={r.user_id} row={r} rank={i + 4} me={r.user_id === profile.id} />
                  ))}
                </LeaderList>
              )}
            </>
          ) : (
            <Panel>
              <Lead>
                Još nema bodova. <Link href="/igraj">Odigraj rundu</Link> i budi prvi na ljestvici.
              </Lead>
            </Panel>
          )}
        </Column>

        <Panel>
          <PanelHeader>
            <h2>Pobjednik prošlog tjedna</h2>
          </PanelHeader>
          {winner ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Avatar nickname={winner.nickname} color={winner.avatar_color} url={winner.avatar_url} size={48} me={winner.user_id === profile.id} />
              <div>
                <strong>{winner.nickname}</strong>
                <Lead>{winner.points.toLocaleString('hr')} bodova</Lead>
              </div>
            </div>
          ) : (
            <Lead>Prošli tjedan nitko nije igrao.</Lead>
          )}
        </Panel>
      </SideLayout>
    </Page>
  );
}
