# 04 Komponente

Svaka komponenta koristi samo tokene iz `theme.ts`. Svojstva (props) su prijedlog; nazivi komponenti su engleski, tekstovi hrvatski. Ikone su jednostavne linijske SVG ikone (stroke 2 do 2,4, zaobljeni krajevi), nikad emoji.

## Struktura

### `AppShell`
- Mobitel (do 1023 px): sadržaj + `TabBar` fiksiran na dnu (84 px, uključuje prostor za safe area). Sadržaj ima donji razmak 110 px.
- Desktop (od 1024 px): `Sidebar` (240 px) lijevo, sadržaj do 1100 px u sredini, razmak `clamp(20px, 4vw, 56px)`.
- Ekrani igre (pitanje, kartica, upis) nemaju navigaciju; imaju `RoundTopBar`.

### `TabBar`
`{ active: 'pocetna' | 'igraj' | 'ljestvica' | 'tim' | 'profil' }`
- 5 poveznica: Početna, Igraj, Ljestvica, Tim, Profil. Ikona 24 px + oznaka 11/14 Barlow 700.
- Aktivna: zlatna ikona i tekst, zlatna crtica 24 × 3 px na vrhu, `aria-current="page"`. Ostale: `text.tertiary`.
- Pozadina `rgba(6,10,31,.94)` s linijom `surface.border` na vrhu. `<nav aria-label="Glavna navigacija">`.

### `Sidebar` (desktop)
Logo (vodoravni, 18 px riječi) na vrhu, zatim poveznice od 48 px: Početna, Igraj, Ljestvica, Tim, Profil, Postavke. Aktivna: `gold.soft` pozadina, zlatni tekst. Na dnu kartica „Sljedeći kviz: Srijeda · Još N dana za trening.”

### `ScreenHeader`
`{ title?: string; back?: string; step?: string; action?: ReactNode }`
Gumb natrag 44 × 44 (`surface.base`, zaobljenje 12, `aria-label="Natrag"`), opcionalno „Korak 1 od 2” u sredini, naslov `displayMd` 28/36.

### `RoundTopBar`
`{ index: number; total: number; elapsedSec: number; combo: number; onExit: () => void }`
Redom: gumb ✕ (`aria-label="Završi rundu"`), blok „Pitanje 7 od 20” + `ElapsedTime` desno + `ProgressBar` ispod, pa `ComboCounter`.

## Gumbi

### `Button`
`{ variant: 'primary' | 'secondary' | 'google' | 'danger'; size?: 'md' | 'lg' | 'hero'; disabled?: boolean; icon?: ReactNode }`

| Varijanta | Zadano | Pritisnuto | Onemogućeno |
| --- | --- | --- | --- |
| primary | `gradient.goldButton`, `shadow.goldButton`, tekst `text.onGold`, Barlow Condensed 700 16 | `gold.deep`, unutarnja sjena, scale 0,98 | `surface.border` pozadina, tekst `text.tertiary` |
| secondary | prozirno, rub 2 px `blue.base`, tekst `blue.bright` | `blue.soft` ispuna, scale 0,98 | rub `surface.border`, tekst `text.tertiary` |
| google | bijela pozadina, tekst `#1F1F1F` Barlow 700, službena Googleova oznaka lijevo (prema Googleovim smjernicama za gumb prijave) | | |
| danger | tekst i ikona `state.wrong`, bez pozadine (Odjava) | | |

Visine: md 48, lg 56, hero 72 (početna) ili 80 (desktop). Zaobljenje `pill`. Hero gumb „Nastavi učenje” ima dvije linije: naslov Barlow Condensed 800 18 i podnaslov „18 pitanja · oko 6 minuta” (Barlow 700 12, `#4A3608`).

### `IconButton`
44 × 44, zaobljenje 12, `surface.base`, ikona 20 do 22 px, obavezan `aria-label`.

## Igra

### `AnswerOption`
`{ letter: 'A' | 'B' | 'C' | 'D'; label: string; state: 'default' | 'hover' | 'locked' | 'correct' | 'wrong' | 'disabled'; onPick: () => void }`
`<button>` 64 px visok, puna širina, zaobljenje 16, razmak 14, unutarnji rub 16.
- Lijevo: kvadrat 32 × 32 (zaobljenje 8) sa slovom (Barlow Condensed 800 14). Sredina: tekst Barlow 700 17/22. Desno: ikona stanja.

| Stanje | Pozadina | Rub i sjaj | Kvadrat slova | Desno |
| --- | --- | --- | --- | --- |
| default | `surface.base` | 2 px `surface.border` (inset) | 8 % bijele | ništa |
| hover | `surface.hover` | 2 px `blue.base` | 25 % plave | ništa |
| locked | `state.lockedSoft` | `glow.locked` | jantarni, slovo `onGold` | lokot + „ZAKLJUČANO” (11 px, 800, verzal, jantarno) |
| correct | `state.correctSoft` | `glow.correct` | zeleni, slovo `onCorrect` | zeleni krug 28 px s kvačicom |
| wrong | `state.wrongSoft` | `glow.wrong` | crveni, slovo `onWrong` | crveni krug 28 px s križićem |
| disabled | `surface.base` | kao default | kao default | ništa; opacity 0,45 |

`aria-label`: „C: Canberra” + „, zaključano” / „, točno” / „, netočno”. Nakon zaključavanja svi su `disabled`. Prijelazi 200 ms.

### `AnswerInput` (upiši odgovor)
`{ value; onChange; state: 'default' | 'focus' | 'correct' | 'wrong'; help: string }`
Oznaka „Tvoj odgovor” (13/18, 700, `text.secondary`), polje 60 px (56 u komponentama), zaobljenje 12, Barlow 700 18.
- default: `surface.base`, rub `shadow.border`, placeholder „Ime i prezime”.
- focus: `glow.focus`.
- correct: `correctSoft`, `glow.correct` (sjaj 24 px), kvačica u zelenom krugu desno u polju, pomoćni tekst zeleno („Prihvaćeno i bez kvačica.”).
- wrong: `wrongSoft`, `glow.wrong`, križić desno, pomoćni tekst crveno („Nije to. Ide u Moje greške.”).
- Zadani pomoćni tekst: „Dovoljno je prezime. Kvačice nisu obavezne.”
Unutar `<form>`; Enter šalje. Gumb „Provjeri” je onemogućen dok je polje prazno.

### `Flashcard`
`{ side: 'front' | 'back'; question; answer; detail; category; source; onFlip }`
Cijela kartica je `<button>` (`aria-label` „Okreni karticu i pokaži odgovor” / „Okreni na pitanje”), visina 440 px na mobitelu, zaobljenje 28.
- Prednja: `surface.base` s plavim reflektorom, oznaka kategorije gore, pitanje Barlow Condensed 700 28/38 u sredini, dolje ikona okretanja + „Dodirni karticu za odgovor”.
- Stražnja: `surface.hover` sa zlatnim reflektorom, `glow.gold` rub, „ODGOVOR” (label), odgovor Barlow Condensed 800 72 zlatno, objašnjenje 16/24, izvor (`blue.bright`).

### `ProgressBar`
Visina 8 (desktop 10), zaobljenje pill, staza `surface.hover`, ispuna zlatni prijelaz (`gold.deep → gold.base`) sa sjajem 10 px. `role="progressbar"`, `aria-valuemin/max/now`, `aria-label="Napredak runde"`.

### `ElapsedTime`
Ikona štoperice 14 px + „0:14” (Barlow 600 12, `text.tertiary`, tablične brojke). Samo broji naprijed, nikad unatrag, nikad crveno. `aria-label="Proteklo vrijeme"`.

### `ComboCounter`
`{ value: number }` Oznaka visine 36 (desktop 44), pill: ikona munje + „×3” Barlow Condensed 800 14. Stilovi po razinama u `03-animacije.md`.

### `PointsPopup`
`{ points: number }` „+120” Barlow Condensed 800 30 (desktop 36), zlatno, `text-shadow` sjaj. Ispod (u kartici objašnjenja) razrada: „+100 točno · +20 brzina”. Samo za oči (`aria-hidden`); isti podatak je u objašnjenju.

### `ExplanationCard`
`{ verdict: 'correct' | 'wrong'; points?: string; answer?: string; text: string; source: { name: string; url: string } }`
`surface.base`, rub `shadow.hairline`, zaobljenje 20, razmak 16. Gornji red: „✓ Točno!” zeleno ili „✕ Netočno” crveno (Barlow Condensed 800 16) lijevo, bodovi desno (`text.secondary` 12). Za upis: „Točan odgovor: Ivo Andrić” (odgovor zlatno). Tekst 15/22. Poveznica „Izvor: …” s ikonom vanjske poveznice, najmanje 32 px visine. `aria-live="polite"`.

## Ekipa i napredak

### `Avatar`
`{ letter: string; color: string; size: 24 | 28 | 32 | 36 | 40 | 44 | 56 | 80 | 96 | 112; me?: boolean }`
Krug u boji člana s mekim odsjajem (`radial-gradient` bijele 45 % gore lijevo), slovo Barlow Condensed 800 na 42 % veličine u `text.onLight`. Moj avatar (`me`): prsten 3 px `bg.base` + 2 px zlatni. `role="img"`, `aria-label` s nadimkom.

### `AvatarStack`
Avatari se preklapaju 8 do 10 px, svaki s prstenom 3 px boje pozadine.

### `CategoryChip`
`{ category: CategoryKey; size?: 'sm' | 'md'; selectable?: boolean; selected?: boolean }`
- Statična: visina 28 (sm) ili 36 (md), točkica 8 px + naziv, boja kategorije na `categorySoft`.
- Odabirna (`<button aria-pressed>`, visina 44): odabrano = puna boja kategorije, tamni tekst i kvačica; neodabrano = prozirno, rub `surface.border`, ikona plusa.

### `LeaderRow`
`{ rank; name; letter; color; score: string; sub: string; variant: 'top' | 'me' | 'other' }`
Visina 68, zaobljenje 16, razmak 12. Krug mjesta 30 px: 1. zlatni, 2. srebrni, 3. brončani (tamni broj), ostali prozirni s rubom. Zatim `Avatar` 40, nadimak (Barlow 800 16) + podnaslov (12, `text.tertiary`, npr. „19 točnih · niz 6”), bodovi desno (Barlow Condensed 700 18, prvo mjesto zlatno).
- me: `blue.soft` pozadina, rub 2 px `blue.base`, oznaka „TI” (plava pilula).
- top 1: tanki zlatni rub.

### `Podium`
Tri stupca (2., 1., 3.). Iznad stupca: kruna (samo 1.), avatar (64 / 52), nadimak, bodovi. Stupci visine 112 / 80 / 60 (desktop 132 / 96 / 72), zaobljenje 14 gore, prijelaz boje medalje, broj mjesta na vrhu stupca. 1. ima zlatni sjaj.

### `Badge`
`{ id; title; earned: boolean; progress?: string }` Blok 104 × 132.
- Osvojen: pločica 80 × 80, zaobljenje 24, `gradient.goldTile`, odsjaj i zlatni sjaj, ikona 38 px u `text.onGold`.
- Zaključan: `surface.base` s rubom, ikona `text.tertiary` na 70 %, lokot u krugu 26 px u donjem desnom kutu, ispod naslova napredak („64/100 dana”).
- Naziv 12/15 Barlow 700 centriran. `aria-label` „Niz od 7, osvojeno” / „Stotka, zaključano, 64/100 dana”.
- Ikone: koraci = zastavica, stotka = „100”, niz = plamen, savršen izazov = zvijezda, pobjednik tjedna = kruna, specijalist = meta, lovac na greške = povećalo s križićem, brzi prsti = munja.

### `StatCard`
`surface.base`, zaobljenje 16 do 20, nadnaslov (label, `text.tertiary`), velika vrijednost (Barlow Condensed 800 22 do 48 u boji značenja), opis 12 do 15.

### `Heatmap`
CSS grid: stupac kategorija 100 px + 5 stupaca članova. Zaglavlje: avatar 28 + nadimak 10 px. Ćelija 34 px, zaobljenje 8, boja iz `colors.heat`, broj (Barlow 800 12) uvijek vidljiv; najbolji u kategoriji ima bijeli unutarnji rub 2 px. Uloge `table/row/columnheader/rowheader/cell` s opisom „Postotak točnih odgovora po članu i kategoriji”. Ispod legenda s 5 razreda („manje … više”).

## Unos i postavke

### `CodeInput` (pozivni kod)
6 polja 64 px visine u mreži, Barlow Condensed 800 24, velika slova, `maxlength=1`, `aria-label` „Znak 1 od 6”. Lijepljenje cijelog koda popuni sva polja. Ispravan kod: zeleni rubovi + „✓ Kod je ispravan”. Pogrešan: crveni rubovi + „Taj kod ne postoji. Provjeri s ekipom.”

### `Toggle`
`<button role="switch" aria-checked>`, dodirna površina 56 × 44, staza 52 × 32. Uključeno: zlatna staza, tamni kružić sa zlatnom kvačicom desno. Isključeno: `bg.base` staza s rubom, sivi kružić lijevo. Povezan s oznakom preko `aria-labelledby`.

### `SegmentedTabs`
`role="tablist"`, pozadina `surface.base`, unutarnji razmak 4, kartice 44 px. Aktivna: zlatna ispuna, tekst `text.onGold` Barlow 800 14. Neaktivna: prozirna, `text.secondary`.

### `Toast`
`role="status"`, `surface.hover`, rub + `shadow.raised`, zaobljenje 16, najmanje 64 px. Lijevo krug 32 px (uspjeh zeleni ✓, info plavi i, greška crveni !), naslov 15/20 800 + tekst 13/18, desno gumb ✕ 44 × 44 (`aria-label="Zatvori"`). Pri vrhu ekrana, nestaje nakon 4 s.
Primjeri: „Bedž otključan: Niz od 7 · Sedam dana zaredom. Tako se trenira.”, „Novi tjedni izazov je spreman · 20 pitanja, isti za cijelu ekipu.”, „Nema veze s internetom · Odgovor je spremljen i poslat će se kasnije.”
