'use client';

import { MotionConfig } from 'motion/react';
import { useServerInsertedHTML } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { ServerStyleSheet, StyleSheetManager, ThemeProvider } from 'styled-components';
import { GlobalStyle } from '@/styles/GlobalStyle';
import { theme } from '@/styles/theme';

/**
 * styled-components za Next.js App Router: skuplja stilove na serveru
 * i daje temu svim komponentama. Omotaj {children} u app/layout.tsx.
 * U next.config dodaj: compiler: { styledComponents: true }.
 */
export function StyledRegistry({ children }: { children: ReactNode }) {
  const [sheet] = useState(() => new ServerStyleSheet());

  useServerInsertedHTML(() => {
    const styles = sheet.getStyleElement();
    sheet.instance.clearTag();
    return <>{styles}</>;
  });

  const content = (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeProvider>
  );

  if (typeof window !== 'undefined') return content;

  return <StyleSheetManager sheet={sheet.instance}>{content}</StyleSheetManager>;
}
