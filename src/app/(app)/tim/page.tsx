import { Avatar } from '@/components/Avatar';
import { CategoryChip } from '@/components/CategoryChip';
import { Heatmap } from '@/components/Heatmap';
import { Lead, Page, Panel, PanelHeader, SideLayout, Title } from '@/components/ui';
import { requireMember } from '@/lib/profile';
import { teamMatrix } from '@/lib/team';

export const dynamic = 'force-dynamic';

export default async function TeamPage() {
  const { profile } = await requireMember();
  const { members, rows } = await teamMatrix();
  const holes = rows.filter((r) => !r.covered);

  return (
    <Page>
      <div style={{ display: 'grid', gap: 8 }}>
        <Title>Pokrivenost tima</Title>
        <Lead>
          Postotak točnih po kategoriji. Kategorija je pokrivena kad netko ima barem 70 %. Najjači u kategoriji ima bijeli rub. Kategorije su
          poredane po tome koliko ih kviz voli.
        </Lead>
      </div>

      <SideLayout>
        <Panel>
          <Heatmap members={members} rows={rows} meId={profile.id} />
        </Panel>

        <Panel>
          <PanelHeader>
            <h2>Tko pokriva što</h2>
          </PanelHeader>
          <Lead>
            Preporuka se računa svaki tjedan kad se izazov zatvori: najprije rupe ({holes.length}), i to najboljem u njima.
          </Lead>
          {members.map((m) => (
            <div key={m.id} style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar nickname={m.nickname} color={m.avatar_color} url={m.avatar_url} size={32} me={m.id === profile.id} />
                <strong>{m.nickname}</strong>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {m.focus_categories.length ? m.focus_categories.map((c) => <CategoryChip key={c} category={c} />) : <Lead>Još bez preporuke.</Lead>}
              </div>
            </div>
          ))}
        </Panel>
      </SideLayout>
    </Page>
  );
}
