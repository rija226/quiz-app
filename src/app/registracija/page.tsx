import { Lead, Screen, Title } from '@/components/ui';
import { LoginForm } from '../prijava/LoginForm';

export default function RegisterPage() {
  return (
    <Screen>
      <div style={{ display: 'grid', gap: 12 }}>
        <Title>Novi račun</Title>
        <Lead>Upiši e-poštu i lozinku. Nakon toga ti treba pozivni kod ekipe.</Lead>
      </div>
      <LoginForm register />
    </Screen>
  );
}
