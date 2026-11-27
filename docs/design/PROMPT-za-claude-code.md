# Kako ovo predati Claude Codeu

## 1. Dodaj ovo u CLAUDE.md u korijenu projekta

Ako datoteka ne postoji, napravi je s ovim sadržajem. Ako postoji, dodaj blok na kraj.

```markdown
## Dizajn: Opće neznanje

- Dizajn je u docs/design/. Prije svake promjene sučelja pročitaj docs/design/README.md
  i odgovarajuću datoteku (komponente: 04-komponente.md, ekrani: 05-ekrani.md).
- Svi tokeni su u src/styles/theme.ts. Ne upisuj boje, razmake, sjene ni trajanja izravno
  u komponente; koristi props.theme ili mixins iz src/styles/mixins.ts.
- Styling: styled-components. Tema dolazi iz src/lib/styled-registry.tsx.
- Sav tekst u sučelju je na standardnom hrvatskom, doslovno kako piše u 05-ekrani.md.
- Nema odbrojavanja po pitanju; samo proteklo vrijeme.
- Točno/netočno nikad samo bojom: uvijek kvačica ili križić i tekst za čitače zaslona.
- Dodirne površine najmanje 44 × 44 px; kontrast teksta najmanje 4,5:1.
- Svaka animacija ima verziju za smanjeno kretanje (03-animacije.md).
- Pravila bodovanja i ponavljanja su u 06-pravila-igre.md; drži brojke u src/lib/game-rules.ts.
- Kad dizajn nešto ne pokriva, pitaj prije nego što izmisliš novi uzorak.
```

## 2. Prvi prompt

Zalijepi u Claude Code:

```text
U projektu je cijeli dizajn aplikacije „Opće neznanje” u docs/design/, a tema i
postavke za styled-components u src/styles/ i src/lib/. Pročitaj docs/design/README.md
i sve datoteke koje spominje.

Zatim napravi fazu 1 iz README-a:
1. Postavi styled-components za App Router (next.config compiler, StyledRegistry u
   root layoutu, fontovi iz src/styles/fonts.ts, metadata i manifest iz README-a).
2. Napravi AppShell s TabBar (mobitel) i Sidebar (od 1024 px) prema 04-komponente.md.
3. Napravi stranicu /dev/komponente na kojoj su sve komponente iz 04-komponente.md
   u svim stanjima, s podacima iz docs/design/data/seed.json.

Ne diraj bazu ni autentikaciju u ovoj fazi. Kad završiš, napiši što je napravljeno
i što si morao pretpostaviti.
```

## 3. Sljedeći promptovi (jedan po jedan)

```text
Faza 2: napravi ekrane igre iz 05-ekrani.md (6 Ponuđeni odgovori, 7 Upiši odgovor,
8 Kartice, 9 Rezultat runde) s otkrivanjem odgovora točno prema 03-animacije.md
(800 ms zaključano, pa točno/netočno). Za sada s podacima iz seed.json.
```

```text
Faza 3: Početna (4) i Odabir načina igre (5), mobitel i desktop.
```

```text
Faza 4: Ljestvica (11, kartice Tjedna/Ukupna), Tjedni izazov (10a i 10b),
Pokrivenost tima (12) i Profil s bedževima (13), mobitel i desktop gdje je opisano.
```

```text
Faza 5: Prijava (1), Pozivni kod (2), Nadimak i avatar (3), Postavke (14).
Zatim spoji sve na Supabase prema 06-pravila-igre.md: predloži shemu prije izrade.
```
