import Link from 'next/link';
import { Avatar } from '@/components/Avatar';
import { BadgeGrid } from '@/components/BadgeGrid';
import { Button, Card, Lead, Page, Panel, PanelHeader, Title } from '@/components/ui';
import { BADGES } from '@/lib/badges.data';
import { userBadges } from '@/lib/badges';
import { requireMember } from '@/lib/profile';
import { signOut } from '../../prijava/actions';
import { AvatarUpload } from './AvatarUpload';
import { memberSince } from './page.helpers';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const { profile } = await requireMember();
  const earned = [...(await userBadges(profile.id)).keys()];

  return (
    <Page $narrow>
      <div style={{ display: 'grid', justifyItems: 'center', gap: 12, textAlign: 'center' }}>
        <Avatar nickname={profile.nickname} color={profile.avatar_color} url={profile.avatar_url} size={96} me />
        <Title>{profile.nickname}</Title>
        <Lead>Član od {memberSince(profile.created_at)}</Lead>
      </div>
      <Panel>
        <PanelHeader>
          <h2>Bedževi</h2>
          <span>
            {earned.length} od {BADGES.length}
          </span>
        </PanelHeader>
        <BadgeGrid earned={earned} />
      </Panel>
      <Card>
        <AvatarUpload />
        <Link href="/dobrodoslica">Promijeni nadimak i boju</Link>
        <Link href="/postavke">Postavke (zvuk i vibracija)</Link>
      </Card>
      <form action={signOut} style={{ textAlign: 'center' }}>
        <Button $variant="danger" type="submit">
          Odjava
        </Button>
      </form>
    </Page>
  );
}
