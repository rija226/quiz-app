import type { ReactNode } from 'react';
import { AppShell } from '@/components/AppShell';
import { requireMember } from '@/lib/profile';

export default async function MemberLayout({ children }: { children: ReactNode }) {
  await requireMember();
  return <AppShell>{children}</AppShell>;
}
