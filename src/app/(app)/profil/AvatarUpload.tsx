'use client';

import { useRef, useState, useTransition } from 'react';
import { Button, ErrorText } from '@/components/ui';
import { uploadAvatar } from './actions';
import { resizeToSquare } from './AvatarUpload.helpers';

export function AvatarUpload() {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const onChange = (file: File | undefined) => {
    if (!file) return;
    setError(undefined);
    if (!file.type.startsWith('image/')) return setError('Odaberi sliku.');
    if (file.size > 2 * 1024 * 1024) return setError('Slika smije imati najviše 2 MB.');

    startTransition(async () => {
      try {
        const form = new FormData();
        form.set('avatar', new File([await resizeToSquare(file)], 'avatar.webp', { type: 'image/webp' }));
        const result = await uploadAvatar(form);
        if (result.error) setError(result.error);
      } catch {
        setError('Tu sliku ne mogu otvoriti. Probaj drugu.');
      }
      if (input.current) input.current.value = '';
    });
  };

  return (
    <>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => onChange(e.target.files?.[0])} />
      <Button $variant="secondary" type="button" disabled={pending} onClick={() => input.current?.click()}>
        {pending ? 'Učitavam…' : 'Promijeni sliku'}
      </Button>
      {error && <ErrorText role="alert">{error}</ErrorText>}
    </>
  );
}
