import { redirect } from 'next/navigation';
import { Button, Lead, Small, Screen, Step, Title } from '@/components/ui';
import { requireProfile } from '@/lib/profile';
import { signOut } from '../prijava/actions';
import { InviteForm } from './InviteForm';

export default async function InvitePage() {
  const { profile } = await requireProfile();
  if (profile.is_member) redirect('/');

  return (
    <Screen>
      <Step>Korak 1 od 2</Step>
      <div style={{ display: 'grid', gap: 12 }}>
        <Title>Upiši pozivni kod</Title>
        <Lead>Kod ti je poslao netko iz ekipe. Aplikacija je privatna, pa bez koda nema ulaska.</Lead>
      </div>
      <InviteForm />
      <Small>Nemaš kod? Svatko iz ekipe ga može kopirati u Postavkama.</Small>
      <form action={signOut} style={{ textAlign: 'center' }}>
        <Button $variant="danger" type="submit">
          Odjava
        </Button>
      </form>
    </Screen>
  );
}
