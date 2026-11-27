import { Lead, Screen } from '@/components/ui';
import { LoginForm } from './LoginForm';

export default function LoginPage() {
  return (
    <Screen>
      <div style={{ textAlign: 'center', display: 'grid', gap: 12, justifyItems: 'center' }}>
        <img src="/brand/logo.svg" alt="Opće neznanje" width={260} />
        <Lead>Trening za srijedu. Ovaj put nismo zadnji.</Lead>
      </div>
      <LoginForm />
    </Screen>
  );
}
