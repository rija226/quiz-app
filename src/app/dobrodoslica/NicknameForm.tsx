'use client';

import { useActionState, useState } from 'react';
import styled from 'styled-components';
import { Avatar } from '@/components/Avatar';
import { Button, ErrorText, Form, Input, Label, Small } from '@/components/ui';
import { colors } from '@/styles/theme';
import { saveNickname, type NicknameState } from './actions';

const COLOR_NAMES = ['zlatna', 'plava', 'narančasta', 'ljubičasta', 'tirkizna', 'zelena', 'ružičasta', 'smeđa'];

const Swatches = styled.div`
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: ${({ theme }) => theme.space[1]};
`;

const Swatch = styled.button<{ $color: string }>`
  height: ${({ theme }) => theme.size.touch};
  border: 0;
  background: none;
  display: grid;
  place-items: center;
  &::before {
    content: '';
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: ${({ $color }) => $color};
  }
  &[aria-pressed='true']::before {
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.bg.base}, 0 0 0 5px ${({ theme }) => theme.colors.text.primary};
  }
`;

type Props = { nickname: string | null; color: string; avatarUrl: string | null };

export function NicknameForm(props: Props) {
  const [nickname, setNickname] = useState(props.nickname ?? '');
  const [color, setColor] = useState(props.color);
  const [state, action, pending] = useActionState<NicknameState, FormData>(saveNickname, {});

  return (
    <Form action={action}>
      <div style={{ display: 'grid', justifyItems: 'center' }}>
        <Avatar nickname={nickname} color={color} url={props.avatarUrl} size={96} me />
      </div>
      <Label>
        Nadimak
        <Input name="nickname" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={16} required $invalid={Boolean(state.error)} />
      </Label>
      <Small style={{ textAlign: 'left' }}>Do 16 znakova. Č, ć, đ, š i ž su dobrodošli.</Small>

      <Label as="div">
        Boja avatara
        <Swatches>
          {colors.avatar.map((c, i) => (
            <Swatch key={c} type="button" $color={c} aria-pressed={c === color} aria-label={`Boja: ${COLOR_NAMES[i]}`} onClick={() => setColor(c)} />
          ))}
        </Swatches>
      </Label>
      <input type="hidden" name="color" value={color} />

      {state.error && <ErrorText role="alert">{state.error}</ErrorText>}
      <Button type="submit" disabled={pending || !nickname.trim()}>
        Kreni
      </Button>
    </Form>
  );
}
