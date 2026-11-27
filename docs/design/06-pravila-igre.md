# 06 Pravila igre

Pravila koja dizajn pretpostavlja. Brojke su početni prijedlog i lako se mijenjaju; drži ih na jednom mjestu (npr. `src/lib/game-rules.ts`).

## Vrijeme

- Vremenska zona za sve: **Europe/Zagreb**.
- Nema vremenskog ograničenja po pitanju. Mjeri se proteklo vrijeme od prikaza pitanja do odgovora (samo za bonus i statistiku).
- „Tjedan” traje od srijede 00:00 do utorka 23:59. Broj tjedna je ISO broj tjedna u kojem tjedan počinje („48. tjedan”).
- „Do srijede još N dana”: broj dana do sljedeće srijede.

## Bodovi

| Što | Bodovi |
| --- | --- |
| Točan odgovor (ponuđeni ili upisani) | +100 |
| Bonus za brzinu, ponuđeni odgovori | +20 do 15 s, +10 do 30 s, inače 0 |
| Bonus za brzinu, upiši odgovor | +15 do 20 s, +5 do 40 s, inače 0 |
| Netočan odgovor ili „Ne znam” | 0 (bez negativnih bodova) |
| Kartice | 0 bodova (samo ponavljanje i niz dana) |

- **Niz u rundi** (combo) broji točne odgovore zaredom unutar runde. Prikazuje se kao „×N” i ne mijenja bodove; služi za osjećaj i statistiku (najduži niz u rezultatu runde).
- **Niz dana** (streak): dan se računa ako je odigrana barem jedna runda ili 10 kartica. Propušten dan vraća niz na 0.

## Ponavljanje u razmacima

Svako pitanje ima kutiju 0 do 6 i datum sljedećeg ponavljanja po igraču.

| Kutija | Sljedeće ponavljanje |
| --- | --- |
| 0 (novo ili pogrešno) | sutra |
| 1 | za 2 dana |
| 2 | za 4 dana |
| 3 | za 7 dana |
| 4 | za 14 dana |
| 5 | za 30 dana |
| 6 | za 60 dana |

- Točno (ili „Znao sam”): kutija +1 (najviše 6).
- Netočno, „Ne znam” ili „Nisam znao”: kutija 0, pitanje ide u **Moje greške**.
- Pitanje izlazi iz Mojih grešaka kad se u tom načinu točno odgovori dva puta zaredom.
- „Danas za ponoviti” = pitanja kojima je datum ponavljanja danas ili ranije, plus do 6 novih dnevno. Prikaz: „12 ponavljanja · 6 novih”.
- Gumb „Znao sam” pokazuje stvarni sljedeći interval („Za 4 dana”).
- Pitanja iz „Tvojih područja” dobivaju dvostruku težinu pri odabiru novih.
- Kategorije s rupom u znanju (vidi dolje) dobivaju više novih pitanja svim članovima.

## Runda

- Zadano 20 pitanja (kartice 15). Runda „Nastavi učenje” uzima današnja pitanja; ako ih ima manje od 20, završava ranije.
- Filtar kategorija u „Igraj” vrijedi za sve načine osim tjednog izazova.
- Prekinuta runda sprema sve odgovorene odgovore.

## Tjedni izazov

- 20 pitanja iz svih 10 kategorija (2 po kategoriji), miješano ponuđeni i upisani, isti redoslijed za sve.
- Objavljuje se u srijedu u 00:00, zatvara u utorak u 23:59.
- Igra se jednom. Ako igrač izađe, nastavlja na sljedećem neodgovorenom pitanju.
- Rezultati ostalih skriveni su dok igrač ne završi. Na uvodu se vidi samo tko je odigrao.
- Poredak: bodovi, pa manje ukupnog vremena.
- Pobjednik (1. mjesto nakon zatvaranja) dobiva bedž „Pobjednik tjedna” i karticu na desktop ljestvici.
- „Ekipa je pala ovdje” = pitanje s najmanje točnih među onima koji su odigrali; ide svima u ponavljanje (kutija 0).
- „Podsjeti” šalje obavijest članu koji nije odigrao (najviše jednom dnevno po članu).

## Ljestvice

- **Tjedna:** zbroj bodova iz svih načina (osim kartica) u tekućem tjednu, uključujući izazov. Nova kreće u srijedu.
- **Ukupna:** zbroj svih bodova od prvog dana. Podnaslov „Pobjednik tjedna ×N”.
- Podnaslov u tjednoj: broj točnih i trenutni niz; za mene razlika do mjesta iznad („25 bodova do 3. mjesta”).
- Jednaki bodovi: bolji je onaj s više točnih, pa onaj tko je ranije dosegao rezultat.

## Bedževi

| ID | Naziv | Uvjet | Napredak koji se prikazuje |
| --- | --- | --- | --- |
| `prvi-koraci` | Prvi koraci | Prva odigrana runda | |
| `stotka` | Stotka | 100 dana s barem jednom rundom | „64/100 dana” |
| `niz-7` | Niz od 7 | Niz dana od 7 | „5/7 dana” |
| `savrsen-izazov` | Savršen izazov | 20/20 u tjednom izazovu | „najbolje 18/20” |
| `pobjednik-tjedna` | Pobjednik tjedna | 1. mjesto u tjednom izazovu | |
| `specijalist` | Specijalist | 85 % točnih u jednoj kategoriji uz barem 50 odgovora | „72 od 85 %” |
| `lovac-na-greske` | Lovac na greške | 50 pitanja izbačeno iz Mojih grešaka | „32/50” |
| `brzi-prsti` | Brzi prsti | 10 točnih odgovora brže od 5 sekundi | „7/10” |

Bedž se dodjeljuje jednom. Pri osvajanju: obavijest, proslava bedža i kartica na rezultatu runde.

## Pokrivenost tima

- Vrijednost ćelije = postotak točnih odgovora člana u kategoriji (ponuđeni + upisani + izazov), zaokružen. Ispod 10 odgovora ćelija prikazuje „–”.
- Najbolji član u kategoriji dobiva bijeli rub (više njih ako su izjednačeni).
- **Rupa u znanju:** kategorija u kojoj je najbolji član ispod 50 %.
- **Tvoja područja:** svaki član bira do 3 kategorije za koje „odgovara” ekipi. Prikazuju se na Početnoj (s postotkom) i na Timu.

## Provjera upisanog odgovora

`src/lib/answer-match.ts`: bez obzira na velika i mala slova, kvačice nisu obavezne (đ = d), interpunkcija se zanemaruje, prihvaća se bilo koji odgovor s popisa `accepted`, a kod odgovora od 6 i više znakova dopušten je jedan tipfeler.

## Podaci koje pitanje treba imati

```ts
type Question = {
  id: string;
  category: CategoryKey;          // ključ iz theme.categories
  text: string;                   // „Koji je glavni grad Australije?”
  answer: string;                 // službeni odgovor za prikaz
  accepted: string[];             // prihvaćeni odgovori za upis, npr. ['Ivo Andrić', 'Andrić']
  options?: [string, string, string, string]; // za ponuđene, s točnim među njima
  correctIndex?: 0 | 1 | 2 | 3;
  explanation: string;            // 1 do 2 rečenice
  source: { name: string; url: string }; // provjereni izvor
  origin: 'fotografija' | 'generirano'; // s kviza ili izmišljeno po uzoru
  quizDate?: string;              // srijeda s koje je fotografija
};
```

Pitanja dodaje agent izvan aplikacije (nema administratorskog sučelja) i svako mora imati provjereni izvor. Primjeri su u `data/seed.json`.
