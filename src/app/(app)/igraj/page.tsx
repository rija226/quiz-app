import { ModeCard, ModeList } from '@/components/ModeCard';
import { Lead, Page, Title } from '@/components/ui';
import { homeStats } from '@/lib/game';
import { requireMember } from '@/lib/profile';

export default async function PlayPage() {
  const { profile } = await requireMember();
  const stats = await homeStats(profile.id);

  return (
    <Page>
      <div style={{ display: 'grid', gap: 12 }}>
        <Title>Kako želiš igrati?</Title>
        <Lead>Sva pitanja su s vaših fotografija sa srijede.</Lead>
      </div>
      <ModeList>
        <ModeCard href="/igraj/ponudeni" icon="grid" tone="blue" title="Ponuđeni odgovori" text="Četiri odgovora, jedan točan." badge={stats.due ? `${stats.due} danas` : undefined} />
        <ModeCard href="/igraj/upisi" icon="pen" tone="coral" title="Upiši odgovor" text="Bez pomoći, kao u srijedu." />
        <ModeCard href="/igraj/tocno" icon="check" tone="green" title="Točno ili netočno" text="Jedan ponuđeni odgovor. Je li točan?" />
        <ModeCard href="/igraj/brza" icon="bolt" tone="electric" title="Brza runda" text="60 sekundi. Niz točnih množi bodove." />
        <ModeCard href="/igraj/parovi" icon="link" tone="violet" title="Poveži parove" text="Četiri pojma, četiri odgovora. Spoji ih." />
        <ModeCard href="/igraj/godine" icon="timeline" tone="teal" title="Poredaj po godini" text="Pet događaja. Što je bilo prije?" />
        <ModeCard href="/igraj/procjena" icon="target" tone="pink" title="Procjena broja" text="Koliko? Kada? Što bliže, to više bodova." />
        <ModeCard href="/igraj/tragovi" icon="search" tone="electric" title="Tragovi" text="Tri traga, od najtežeg. Što prije pogodiš, više bodova." />
        <ModeCard href="/igraj/kartice" icon="cards" tone="bronze" title="Kartice" text="Okreni, sjeti se, budi iskren." />
        <ModeCard href="/igraj/greske" icon="cross" tone="red" title="Moje greške" text="Samo ono što si promašio." badge={stats.mistakes ? String(stats.mistakes) : undefined} danger />
        <ModeCard href="/izazov" icon="trophy" tone="gold" title="Tjedni izazov" text="20 pitanja, ista za cijelu ekipu." />
      </ModeList>
    </Page>
  );
}
