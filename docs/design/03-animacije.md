# 03 Animacije

Drama samo kad se otkriva odgovor. Sve ostalo je mirno i brzo. Trajanja i krivulje su u `theme.motion`.

| Token | Vrijednost |
| --- | --- |
| `duration.fast` | 120 ms |
| `duration.base` | 200 ms |
| `duration.slow` | 320 ms |
| `duration.reveal` | 450 ms |
| `duration.lock` | 800 ms |
| `duration.celebrate` | 1200 ms |
| `easing.standard` | `cubic-bezier(.2,.8,.2,1)` |
| `easing.pop` | `cubic-bezier(.34,1.56,.64,1)` |
| `easing.exit` | `cubic-bezier(.4,0,1,1)` |

## 1. Otkrivanje odgovora (ponuđeni odgovori)

| Vrijeme | Što se događa |
| --- | --- |
| 0 ms | Dodir. Odabrani odgovor prelazi u stanje `locked`, ostali u `disabled` (opacity 0,45). Svi gumbi se onemoguće. |
| 0 do 800 ms | Jantarni rub i sjaj (`glow.locked`), dva meka pulsa sjaja. Lokot i tekst „Zaključano”. Reflektor ekrana postaje jantaran. Ispod odgovora: „Zaključano. Otkrivamo…” |
| 800 ms | Odabrani prelazi u `correct` (kvačica) ili `wrong` (križić) za 200 ms, `easing.standard`. Zvuk i kratka vibracija ako su uključeni. |
| 1000 ms | Ako je netočno, točan odgovor prelazi u `correct` i zasvijetli (450 ms). |
| 1000 ms | Ako je točno: skočni bodovi „+120” iznad odabranog odgovora, niz raste. |
| 1250 ms | Kartica s objašnjenjem i izvorom klizne odozdo (320 ms), pa gumb „Sljedeće pitanje”. |

Odgovor se zaključava prvim dodirom; nema potvrde ni poništavanja. Rezultat se šalje na server odmah pri dodiru, a 800 ms je samo prikaz.

**Smanjeno kretanje:** jantarni rub bez pulsa, isto vrijeme od 800 ms, zatim promjena boje i ikone pretapanjem od 150 ms, bez skaliranja. Objašnjenje se pojavi pretapanjem, bez klizanja.

## 2. Okretanje kartice

`rotateY(0 → 180deg)`, 320 ms, `easing.standard`, `perspective: 1000px`, obje strane `backface-visibility: hidden`. Dodir bilo gdje na kartici okreće je (i gumb „Okreni karticu”).

**Smanjeno:** pretapanje strana 150 ms, bez 3D okreta.

## 3. Skočni bodovi

„+120” u Unbounded 800, zlatno, sa sjajem teksta. Ulaz 200 ms `easing.pop` (scale 0,6 → 1,15 → 1, translateY 12 → 0 px), lebdi 900 ms dižući se do −24 px, izlaz 200 ms do −36 px uz nestajanje.

**Smanjeno:** pojavi se na mjestu i nestane nakon 1 s.

## 4. Brojač niza

Oznaka s ikonom munje (SVG) i tekstom „×N niz”. Pri svakom povećanju: scale 1 → 1,28 → 1, 240 ms, `easing.pop`.

- ×0 do ×2: tiho (površina, bez sjaja).
- ×3 i ×4: zlatni rub i sjaj (`glow.gold`).
- ×5 i više: zlatno-jantarni prijelaz, jači sjaj, ikona plamena i tekst „u vatri”.
- Netočan odgovor vraća niz na ×0 bez animacije.

**Smanjeno:** broj se promijeni bez skaliranja.

## 5. Konfeti

Samo za: 20/20 u tjednom izazovu, pobjedu tjedna i novi bedž na ekranu rezultata. 40 komadića (8 × 12 px, zaobljenje 2 px) u bojama zlatna, plava, zelena, ružičasta, ljubičasta, krem i tirkizna; padaju 2,2 s uz rotaciju do 540°, ukupno `duration.celebrate`. Ne prekrivaju gumbe (pointer-events: none).

**Smanjeno:** bez konfeta, samo naslov i obavijest.

## 6. Proslava bedža

Zlatna pločica bedža: scale 0,5 → 1,12 → 1 (400 ms, `easing.pop`), iza nje zrake (`repeating-conic-gradient` zlatne na 22 %) koje se polako okreću (8 s po krugu, linearno) dok je proslava na ekranu. Prati je obavijest „Bedž otključan: …”.

**Smanjeno:** bedž se pretopi za 200 ms, zrake stoje.

## 7. Ostale tranzicije

- Promjene stanja gumba i polja: `background`, `box-shadow`, `opacity` 200 ms.
- Pritisak gumba: scale 0,98, 120 ms.
- Prekidač: kružić klizne 200 ms.
- Obavijest (toast): ulaz odozgo 200 ms, sama nestaje nakon 4 s.

## Zvuk i vibracija

Ovise o Postavkama (oba uključena po zadanom). Zvukovi: otkrivanje točnog, otkrivanje netočnog, povećanje niza od ×3, bedž. Vibracija: 30 ms na otkrivanju, 2 × 30 ms za bedž. Bez zvuka pri zaključavanju.

## Smanjeno kretanje: kako se uključuje

1. Sistemska postavka `prefers-reduced-motion: reduce`.
2. Prekidač „Smanjeno kretanje” u Postavkama (postavlja `html[data-reduced-motion="true"]`).

Logika i vremena (800 ms zaključavanja) ostaju ista; nestaju samo pokret, skaliranje, rotacija i konfeti. Za to služi hook `useReducedMotion()` koji čita oba izvora.
