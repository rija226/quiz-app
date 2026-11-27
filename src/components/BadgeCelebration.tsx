'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import styled from 'styled-components';
import type { EarnedBadge } from '@/lib/badges.data';
import { feedback } from '@/lib/feedback';
import { textStyle } from '@/styles/mixins';
import { BadgeTile } from './BadgeTile';
import { Confetti } from './Confetti';
import { Button } from './ui';

const Backdrop = styled(motion.div)`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.celebration};
  display: grid;
  place-items: center;
  padding: ${({ theme }) => theme.space[5]};
  background: ${({ theme }) => theme.colors.bg.deep}d9;
`;

const Box = styled(motion.div)`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.space[4]};
  max-width: 360px;
  padding: ${({ theme }) => theme.space[7]};
  border-radius: ${({ theme }) => theme.radius.xl};
  background: ${({ theme }) => theme.colors.surface.base};
  box-shadow: ${({ theme }) => theme.glow.gold};
  text-align: center;
  p {
    ${textStyle('label')};
    color: ${({ theme }) => theme.colors.gold.base};
  }
  h2 {
    ${textStyle('displayMd')};
  }
  small {
    ${textStyle('bodyMd')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`;

/** Short celebration for a newly earned badge. */
export function BadgeCelebration({ badge, onClose }: { badge: EarnedBadge | null; onClose: () => void }) {
  useEffect(() => {
    if (badge) feedback('perfect');
  }, [badge]);

  return (
    <AnimatePresence>
      {badge && (
        <Backdrop initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} role="dialog" aria-modal="true" aria-label={`Novi bedž: ${badge.title}`}>
          <Confetti />
          <Box initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 16 }}>
            <p>Novi bedž</p>
            <BadgeTile code={badge.code} earned size={96} />
            <h2>{badge.title}</h2>
            <small>{badge.text}</small>
            <Button type="button" onClick={onClose} autoFocus>
              Super
            </Button>
          </Box>
        </Backdrop>
      )}
    </AnimatePresence>
  );
}
