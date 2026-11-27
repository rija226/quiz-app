'use client';

import { useActionState } from 'react';
import styled from 'styled-components';
import { Button, ErrorText, Form, Input, Label } from '@/components/ui';
import { joinTeam, type InviteState } from './actions';

const CodeInput = styled(Input)`
  height: 64px;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 0.5em;
  font-family: ${({ theme }) => theme.fonts.display};
  font-weight: 800;
  font-size: 24px;
`;

export function InviteForm() {
  const [state, action, pending] = useActionState<InviteState, FormData>(joinTeam, {});
  return (
    <Form action={action}>
      <Label>
        Kod ekipe (6 znakova)
        <CodeInput
          name="code"
          maxLength={6}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          required
          $invalid={Boolean(state.error)}
        />
      </Label>
      {state.error && <ErrorText role="alert">{state.error}</ErrorText>}
      <Button type="submit" disabled={pending}>
        Pridruži se ekipi
      </Button>
    </Form>
  );
}
