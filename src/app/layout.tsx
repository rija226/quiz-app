import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { fontVariables } from '@/styles/fonts';
import { StyledRegistry } from '@/lib/styled-registry';

export const metadata: Metadata = {
  title: 'Opće neznanje',
  description: 'Privatni trening za srijedni pub kviz.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icons/favicon.ico', sizes: 'any' },
      { url: '/brand/ikona.svg', type: 'image/svg+xml' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#0B1233', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hr" className={fontVariables}>
      <body>
        <StyledRegistry>{children}</StyledRegistry>
      </body>
    </html>
  );
}
