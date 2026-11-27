import Link from 'next/link';
import { Page, Small, Step, Title } from '@/components/ui';
import { Settings } from './Settings';

export default function SettingsPage() {
  return (
    <Page $narrow>
      <Link href="/profil">← Profil</Link>
      <Title>Postavke</Title>
      <Step>Igra</Step>
      <Settings />
      <Small>Postavke se spremaju odmah, na ovom uređaju.</Small>
    </Page>
  );
}
