import { redirect } from 'next/navigation';
import { Lead, Screen, Step, Title } from '@/components/ui';
import { requireProfile } from '@/lib/profile';
import { NicknameForm } from './NicknameForm';

export default async function WelcomePage() {
  const { profile } = await requireProfile();
  if (!profile.is_member) redirect('/pozivnica');

  return (
    <Screen>
      {!profile.nickname && <Step>Korak 2 od 2</Step>}
      <div style={{ display: 'grid', gap: 12 }}>
        <Title>Kako te zovemo?</Title>
        <Lead>Nadimak i boju vidi cijela ekipa na ljestvici i u izazovima.</Lead>
      </div>
      <NicknameForm nickname={profile.nickname} color={profile.avatar_color} avatarUrl={profile.avatar_url} />
    </Screen>
  );
}
