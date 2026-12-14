# Opće neznanje: dizajn za izradu

Privatna web aplikacija za trening srijednog pub kviza (ekipa od 4 do 5 ljudi). Ovaj folder je cijeli dizajn pretočen u datoteke koje Claude Code može čitati: tokeni, komponente, ekrani, tekstovi i pravila igre.

Izvorno platno dizajna: https://claude.ai/artifact/D4AbKDnSXQP6cm2No8WCzd
Platno je privatno i Claude Code ga ne može otvoriti, zato je sve što treba za izradu zapisano ovdje.

## Sadržaj paketa

```
docs/design/
  README.md                 ovaj dokument: postavljanje i redoslijed izrade
  01-brend.md               ime, logo, ikona aplikacije, pravila upotrebe
  02-dizajn-sustav.md       boje, tipografija, razmaci, zaobljenja, sjene, sjaj, pristupačnost
  03-animacije.md           otkrivanje odgovora, okret kartice, bodovi, niz, konfeti, bedž, smanjeno kretanje
  04-komponente.md          sve komponente sa stanjima i svojstvima (props)
  05-ekrani.md              svih 14 ekrana: ruta, raspored, stanja, tekstovi
  06-pravila-igre.md        bodovanje, ponavljanje u razmacima, tjedni izazov, ljestvice, bedževi
  PROMPT-za-claude-code.md  prvi prompt i blok za CLAUDE.md
  data/seed.json            kategorije, bedževi, primjer pitanja i primjer ekipe
src/styles/
  theme.ts                  tema za styled-components (izvor istine za sve tokene)
  styled.d.ts               tipovi teme za props.theme
  mixins.ts                 textStyle(), screenBackground(), focusRing, visuallyHidden
  fonts.ts                  Barlow Condensed + Barlow preko next/font (latin-ext)
  GlobalStyle.ts            osnovni stilovi i smanjeno kretanje
src/lib/
  styled-registry.tsx       styled-components za App Router (SSR) + ThemeProvider
  answer-match.ts           provjera upisanog odgovora (bez kvačica, jedan tipfeler)
public/
  manifest.webmanifest      PWA manifest (hr, tamnoplava tema)
  brand/                    logo u 5 varijanti i ikona kao SVG krivulje
  icons/                    favicon.ico, apple-touch-icon, 192, 512, maskable
```

## Postavljanje u projektu

Pretpostavka je Next.js s App Routerom, TypeScriptom i mapom `src/`. Ako projekt nema `src/`, premjesti `src/styles` i `src/lib` u korijen i prilagodi alias.

1. Instaliraj styled-components: `npm i styled-components`
2. U `next.config` uključi kompajler:
   ```ts
   const nextConfig = { compiler: { styledComponents: true } };
   export default nextConfig;
   ```
3. Provjeri da `tsconfig.json` ima alias `"@/*": ["./src/*"]`.
4. Root layout (`src/app/layout.tsx`):
   ```tsx
   import type { Metadata, Viewport } from 'next';
   import type { ReactNode } from 'react';
   import { fontVariables } from '@/styles/fonts';
   import { StyledRegistry } from '@/lib/styled-registry';

   export const metadata: Metadata = {
     title: 'Opće neznanje',
     description: 'Privatni trening za srijedni pub kviz.',
     manifest: '/manifest.webmanifest',
     icons: {
       icon: [{ url: '/icons/favicon.ico', sizes: 'any' }, { url: '/brand/ikona.svg', type: 'image/svg+xml' }],
       apple: '/icons/apple-touch-icon.png',
     },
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
   ```
5. Postavka „Smanjeno kretanje” postavlja `document.documentElement.dataset.reducedMotion = 'true'`; `GlobalStyle` to već poštuje, kao i sistemsku postavku.

## Redoslijed izrade

1. **Temelji:** tema, fontovi, `GlobalStyle`, `AppShell` (mobilno: donja navigacija; od 1024 px: bočni izbornik).
2. **Komponente** iz `04-komponente.md`, svaka sa svim stanjima. Najprije `Button`, `AnswerOption`, `Avatar`, `CategoryChip`, `ProgressBar`, `LeaderRow`.
3. **Igra:** ponuđeni odgovori s dramatičnim otkrivanjem, upiši odgovor, kartice, rezultat runde.
4. **Početna** i odabir načina igre.
5. **Ekipa:** ljestvica (Tjedna i Ukupna), tjedni izazov, pokrivenost tima, profil s bedževima.
6. **Prijava, pozivni kod, nadimak i avatar, postavke.**
7. **Desktop** prikaz za početnu, pitanje i ljestvicu (isti ekrani, raspored od 1024 px).

## Pravila koja se ne krše

- Sav tekst u sučelju je na standardnom hrvatskom (točno, tjedan, tko, što). Tekstovi su doslovno u `05-ekrani.md`.
- Nema odbrojavanja po pitanju. Samo diskretno proteklo vrijeme; brži odgovor donosi mali bonus.
- Točno i netočno nikad nisu samo boja: uvijek kvačica ili križić (i tekst za čitače zaslona).
- Dodirne površine najmanje 44 × 44 px. Kontrast teksta najmanje 4,5:1 (svi tokeni već prolaze).
- Boje, razmaci, sjene i trajanja dolaze isključivo iz `theme.ts`.
- Sjaj (glow) samo u trenucima igre i za fokus. U mirovanju ništa ne svijetli.
- Svaka animacija ima verziju za smanjeno kretanje (`03-animacije.md`).
- Aplikacija je privatna: bez pozivnog koda nema ulaska. Nema administratorskog sučelja; pitanja dodaje agent.

## Što ovaj dizajn ne pokriva

- Shemu baze (Supabase) i API. Potrebni podaci su opisani u `06-pravila-igre.md` i `data/seed.json`.
- Unos pitanja s fotografija; to radi agent izvan aplikacije.
- Zvukove (samo kada se sviraju, ne i same datoteke).
