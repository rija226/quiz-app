'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import styled from 'styled-components';
import { Button, ErrorText, Form, Input, Label, Small } from '@/components/ui';
import { emailAuth, type AuthState } from './actions';

const PasswordWrap = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  button {
    position: absolute;
    right: 4px;
    bottom: 6px;
    width: ${({ theme }) => theme.size.touch};
    height: ${({ theme }) => theme.size.touch};
    border: 0;
    background: none;
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

export function LoginForm({ register = false }: { register?: boolean }) {
  const [showPassword, setShowPassword] = useState(false);
  const [state, action, pending] = useActionState<AuthState, FormData>(emailAuth, {});

  return (
    <>
      <Form action={action}>
        <input type="hidden" name="mode" value={register ? 'registracija' : 'prijava'} />
        <Label>
          E-pošta
          <Input name="email" type="email" autoComplete="email" placeholder="ime@primjer.hr" required />
        </Label>
        <PasswordWrap>
          <Label>
            Lozinka
            <Input
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={register ? 'new-password' : 'current-password'}
              placeholder="Najmanje 8 znakova"
              minLength={8}
              required
            />
          </Label>
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Sakrij lozinku' : 'Prikaži lozinku'}
          >
            <EyeIcon off={showPassword} />
          </button>
        </PasswordWrap>
        {state.error && <ErrorText role="alert">{state.error}</ErrorText>}
        <Button type="submit" disabled={pending}>
          {register ? 'Registriraj se' : 'Prijavi se'}
        </Button>
      </Form>

      <Small>
        {register ? (
          <>
            Već imaš račun? <Link href="/prijava">Prijavi se</Link>
          </>
        ) : (
          <>
            Nemaš račun? <Link href="/registracija">Registriraj se</Link>
          </>
        )}
        <br />
        Za ulazak ti treba pozivni kod tvoje ekipe.
      </Small>
    </>
  );
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M3 3l18 18" />}
    </svg>
  );
}
