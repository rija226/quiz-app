'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { theme } from '@/styles/theme';

const COLORS = [theme.colors.gold.base, theme.colors.blue.base, theme.colors.state.correct, ...theme.colors.avatar.slice(2, 5)];

/** Short burst of falling confetti; nothing with reduced motion. */
export function Confetti() {
  const reduce = useReducedMotion();
  const [pieces] = useState(() =>
    Array.from({ length: 48 }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.4,
      spin: (Math.random() - 0.5) * 720,
      drift: (Math.random() - 0.5) * 120,
      color: COLORS[i % COLORS.length],
    })),
  );
  if (reduce) return null;
  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: theme.zIndex.celebration }}>
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          style={{ position: 'absolute', top: -20, left: `${p.left}%`, width: 8, height: 14, borderRadius: 2, background: p.color }}
          initial={{ y: 0, x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: '110vh', x: p.drift, rotate: p.spin, opacity: [1, 1, 0] }}
          transition={{ duration: 2.4, delay: p.delay, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}
