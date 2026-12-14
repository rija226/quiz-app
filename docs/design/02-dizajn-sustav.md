# 02 Dizajn sustav

Smjer: **večer u TV studiju**. Tamnoplava pozornica, zlatna i električno plava svjetla, meki reflektori odozgo. Sjajno, ali ne kičasto. Sve vrijednosti su u `src/styles/theme.ts`; ovdje je objašnjeno kada se što koristi.

## Boje

### Pozadina i površine

| Token | Vrijednost | Upotreba |
| --- | --- | --- |
| `colors.bg.deep` | `#060A1F` | Okvir stranice, bočni izbornik na desktopu, kod. |
| `colors.bg.base` | `#0B1233` | Zadana pozadina svakog ekrana. |
| `colors.bg.raised` | `#111A42` | Sekcije i ploče na desktopu. |
| `colors.surface.base` | `#16204D` | Kartice, ponuđeni odgovori, polja za unos, retci ljestvice. |
| `colors.surface.hover` | `#1E2A5E` | Prelazak mišem i pritisak, poleđina kartice. |
| `colors.surface.border` | `#2B3874` | Tanke linije, rubovi polja (`shadow.hairline`, `shadow.border`). |

### Naglasci

| Token | Vrijednost | Upotreba |
| --- | --- | --- |
| `colors.gold.base` | `#F7C548` | Glavni gumb, bodovi, pobjede, aktivna kartica i navigacija. |
| `colors.gold.deep` | `#D99A1E` | Pritisnut glavni gumb, kraj zlatnog prijelaza. |
| `colors.gold.soft` | 14 % zlatne | Ispuna oznaka i kartica izazova. |
| `colors.blue.base` | `#3D8BFF` | Fokus, rubovi sekundarnih gumba, sjaj. Ne za sitni tekst. |
| `colors.blue.bright` | `#7CB8FF` | Plavi tekst, poveznice, znak za umetanje u logu. |
| `colors.blue.soft` | 16 % plave | Redak „Ti” na ljestvici, info ispune. |

### Tekst

| Token | Vrijednost | Kontrast na bg.base / surface.base |
| --- | --- | --- |
| `colors.text.primary` | `#F4F6FF` | 17,0 / 14,4 |
| `colors.text.secondary` | `#B4BEE3` | 9,9 / 8,5 |
| `colors.text.tertiary` | `#8A95C2` | 6,2 / 5,3 |
| `colors.text.onGold` | `#1A1300` | 11,5 na zlatnoj |

### Stanja u igri

| Token | Vrijednost | Pravilo |
| --- | --- | --- |
| `colors.state.locked` | `#FF9F1C` | Odabrani odgovor 0,8 s prije otkrivanja, uz ikonu lokota i tekst „Zaključano”. |
| `colors.state.correct` | `#2FD67E` | Uvijek uz kvačicu. |
| `colors.state.wrong` | `#FF5A67` | Uvijek uz križić. |

Meke ispune (`lockedSoft`, `correctSoft`, `wrongSoft`) su ista boja na 16 %. Tekst na ispuni stanja ostaje `text.primary`, nikad u boji stanja.

### Kategorije

| Ključ | Naziv | Boja |
| --- | --- | --- |
| `geografija` | Geografija | `#33D1C0` |
| `povijest` | Povijest | `#D4A373` |
| `sport` | Sport | `#9BE15D` |
| `filmTv` | Film i TV | `#FF6FAE` |
| `glazba` | Glazba | `#B18CFF` |
| `znanost` | Znanost | `#55B8FF` |
| `knjizevnost` | Književnost | `#FF8466` |
| `umjetnost` | Umjetnost | `#E879F9` |
| `hranaPice` | Hrana i piće | `#E9C46A` |
| `opceZnanje` | Opće znanje | `#A9B8E6` |

Oznaka kategorije: tekst i točkica u boji kategorije na ispuni iste boje od 14 % (`categorySoft(hex)`). Kontrast je najmanje 6:1. Uz boju uvijek ide naziv.

### Medalje i toplinska karta

- Medalje: zlato `#F7C548`, srebro `#C9D1EE`, bronca `#D4A373`, uvijek s brojem mjesta.
- Toplinska karta tima (`colors.heat`): 5 razreda od tamnoplave do svijetlozlatne (ispod 40, 40, 55, 70, 85+). Svaka ćelija prikazuje i broj; bijeli rub označava najboljeg u ekipi za tu kategoriju.

## Tipografija

- **Naslovni font:** Barlow Condensed (500, 700, 800), za pitanja, bodove, naslove i gumbe.
- **Font za tekst:** Barlow (400 do 800), za sve ostalo.
- Oba se učitavaju s `latin-ext` zbog č ć đ š ž (`src/styles/fonts.ts`).

| Stil | Font | Veličina / redak | Debljina | Gdje |
| --- | --- | --- | --- | --- |
| `displayXl` | Barlow Condensed | 48 / 52 | 800 | Veliki bodovi, „18” pitanja danas |
| `displayLg` | Barlow Condensed | 32 / 40 | 700 | „Točno!”, naslovi na desktopu |
| `displayMd` | Barlow Condensed | 24 / 32 | 700 | Tekst pitanja na mobitelu, naslovi ekrana (28 / 36) |
| `displaySm` | Barlow Condensed | 18 / 24 | 700 | Naslovi sekcija |
| `bodyLg` | Barlow | 17 / 26 | 500 | Objašnjenja, ponuđeni odgovori (700) |
| `bodyMd` | Barlow | 15 / 22 | 500 | Osnovni tekst |
| `bodySm` | Barlow | 13 / 18 | 600 | Pomoćni tekst |
| `label` | Barlow | 12 / 16 | 800, verzal, +8 % | Nadnaslovi („TJEDNI IZAZOV”) |
| `number` | Barlow | 15 / 20 | 700, tablične brojke | Vrijeme, bodovi u tekstu |

Pitanje na desktopu: `clamp(26px, 3vw, 40px)`, visina retka 1,25. Brojevi koji se mijenjaju (vrijeme, bodovi) uvijek s `font-variant-numeric: tabular-nums`. Hrvatski zapis brojeva: razmak za tisućice („1 840”), decimalni zarez, razmak prije znaka postotka („72 %”).

## Razmaci

Baza 4 px: `space = [0, 4, 8, 12, 16, 20, 24, 32, 40, 56, 72]`.

- Rub ekrana na mobitelu: 20 px (`space[5]`), gornji razmak 56 px.
- Unutar kartice: 16 do 24 px. Između kartica: 12 do 20 px.
- Ponuđeni odgovori: 12 px razmaka (mobitel), 16 px (desktop, mreža 2 × 2).

## Zaobljenja

`sm 8` oznake i slova A–D · `md 12` polja i mali gumbi · `lg 16` ponuđeni odgovori i retci · `xl 24` kartice · `pill 999` gumbi, oznake, niz.

## Sjene, sjaj i prijelazi

- `shadow.card`, `shadow.raised` za kartice i obavijesti; `shadow.highlight` daje tanki odsjaj na vrhu.
- `glow.gold | blue | locked | correct | wrong` su dvoslojni: rub od 2 px + meki sjaj. `glow.focus` je fokus za tipkovnicu.
- `gradient.spotlight` je plavi reflektor odozgo na svakom ekranu; `gradient.goldBeam` dodaje zlatni snop na izazovu, rezultatu i profilu.
- Tijekom pitanja reflektor mijenja boju s fazom (`gradient.phase`: idle, locked, correct, wrong).
- Glavni gumb: `gradient.goldButton` + `shadow.goldButton`.

## Raspored

- Mobitel je glavni uređaj (390 px). Donja navigacija 84 px (`size.tabBar`) s 5 kartica.
- Od 1024 px: bočni izbornik 240 px + sadržaj do 1100 px u sredini. Isti ekrani, druga mreža.
- Ekrani na mobitelu se pomiču okomito; navigacija stoji na dnu.
- Bez lažne statusne trake u aplikaciji.

## Pristupačnost (obavezno)

- WCAG AA kontrast za sav tekst; tokeni su provjereni.
- Stanja nikad samo bojom: ikona + tekst (vidljiv ili `aria-label`).
- Dodirne površine najmanje 44 × 44 px, i kad je ikona manja.
- Pravi elementi: `<button>`, `<a href>`, `<input>` s `<label>`; prekidači s `role="switch"` i `aria-checked`; kartice ljestvice s `role="tablist"`/`role="tab"`/`aria-selected`.
- Gumbi samo s ikonom imaju `aria-label` (npr. „Završi rundu”, „Natrag”, „Zatvori”).
- Otkrivanje odgovora i objašnjenje u `aria-live="polite"` području.
- Napredak runde kao `role="progressbar"` s `aria-valuenow`.
- Sve animacije poštuju smanjeno kretanje.
