# 05 Ekrani

Mobitel 390 px je osnova; desktop (od 1024 px) je opisan na kraju. Tekstovi u navodnicima su doslovni. Podaci u primjerima (nadimci, bodovi, „Fenjeraši”, kod NE7Q2K, 48. tjedan) su izmišljeni za prikaz i dolaze iz baze.

Primjer ekipe: Profa (P, `#4F8BFF`), Šimba (Š, `#FF7A59`), Mačka (M, `#A77BFF`), Đura (Đ, `#2EC4B6`), Ćiro (Ć, `#F7C548`, ulogirani korisnik).

Zajedničko za sve ekrane: pozadina `screenBackground()` (plavi reflektor), rub 20 px, gornji razmak 56 px.

---

## 1. Prijava · `/prijava`

Odozgo prema dolje (razmak 28):
1. Vodoravni logo (riječi 30 px), centriran. Ispod: „Trening za srijedu. Ovaj put nismo zadnji.” (Barlow 600 15, `text.secondary`).
2. (Google prijava je izbačena; samo e-pošta i lozinka. Registracija je zaseban ekran `/registracija` s istim poljima.)
4. Polje „E-pošta” (placeholder „ime@primjer.hr”, `type=email`, `autocomplete=email`).
5. Polje „Lozinka” (placeholder „Najmanje 8 znakova”) s gumbom oka desno (`aria-label` „Prikaži lozinku” / „Sakrij lozinku”).
6. Poveznica desno: „Zaboravljena lozinka?”
7. `Button primary`: „Prijavi se”.
8. Dno: „Nemaš račun? **Registriraj se**” i „Za ulazak ti treba pozivni kod tvoje ekipe.”

Greške ispod polja crvenim tekstom s ikonom: „Upiši ispravnu e-poštu.”, „Pogrešna e-pošta ili lozinka.”
Nakon prijave: ako korisnik nije u ekipi → Pozivni kod; ako nema nadimak → Nadimak i avatar; inače → Početna.

## 2. Pozivni kod · `/pozivnica`

1. `ScreenHeader` s natrag i „Korak 1 od 2”.
2. Naslov „Upiši pozivni kod”, tekst „Kod ti je poslao netko iz ekipe. Aplikacija je privatna, pa bez koda nema ulaska.”
3. `CodeInput`, legenda „Kod ekipe (6 znakova)”.
4. Nakon ispravnog koda: „✓ Kod je ispravan” i kartica „PRONAĐENA EKIPA”: naziv ekipe (Barlow Condensed 800 22), „4 člana · kviz srijedom”, `AvatarStack` članova.
5. Dno: `Button primary` „Pridruži se ekipi” (onemogućen dok kod nije ispravan) i „Nemaš kod? Svatko iz ekipe ga može kopirati u Postavkama.”

## 3. Nadimak i avatar · `/dobrodoslica`

1. `ScreenHeader` s natrag i „Korak 2 od 2”.
2. „Kako te zovemo?” + „Nadimak i boju vidi cijela ekipa na ljestvici i u izazovima.”
3. Pregled: `Avatar` 96 px s prstenom; slovo je prvo slovo nadimka (velikim slovom), ažurira se dok tipkaš.
4. Polje „Nadimak” (do 16 znakova), pomoćni tekst „Do 16 znakova. Č, ć, đ, š i ž su dobrodošli.”
5. „Boja avatara”: 8 krugova iz `colors.avatar` (gumbi 40 × 44, `aria-pressed`, `aria-label` „Boja: zlatna” itd.). Odabrani ima bijeli prsten i kvačicu.
6. „Ovako te vidi ekipa”: `LeaderRow variant="me"`, mjesto 5, bodovi 0, podnaslov „Novi član”.
7. `Button primary` „Kreni” na dnu.

## 4. Početna · `/`

S `TabBar active="pocetna"`. Razmak 20.
1. Zaglavlje: mala ikona (36 px) + „Opće neznanje” (Barlow Condensed 700 15) lijevo; moj `Avatar` 40 desno (poveznica na Profil, `aria-label="Moj profil"`).
2. „Bok, Ćiro!” (Barlow Condensed 800 26) + „Do srijede još 6 dana. Taman za jedan dobar niz.” (broj dana do sljedeće srijede; u srijedu: „Večeras je kviz. Zadnji krug ponavljanja?”).
3. Dvije `StatCard`:
   - „DANAS”: broj pitanja za ponoviti (zlatno, 40), „pitanja za ponoviti”, „12 ponavljanja · 6 novih”.
   - „NIZ”: plamen + broj dana (jantarno), „dana zaredom”, 7 kružića dana u tjednu (P U S Č P S N): odrađeni puni jantarni, današnji s jantarnim rubom, budući prazni. `aria-label` opisuje tjedan.
4. Hero `Button primary`: ikona play + „Nastavi učenje” / „18 pitanja · oko 6 minuta” (procjena 20 s po pitanju). Vodi u ponuđene odgovore s današnjim pitanjima. Kad nema ničega: „Sve je ponovljeno” / „Igraj nasumičnu rundu”.
5. Kartica tjednog izazova (zlatni rub i snop): „TJEDNI IZAZOV · 48. TJEDAN”, desno „do utorka 23:59”; naslov „20 pitanja, isti za cijelu ekipu”; `AvatarStack` onih koji su odigrali + „3 od 5 je odigralo. Ti još nisi.”; `Button secondary` u zlatnoj varijanti „Igraj izazov”. Kad si odigrao: „Odigrao si: 17/20 · 2. mjesto” i gumb „Rezultati izazova”.
6. „Tvoja područja” + poveznica „Uredi” (na Tim): do 3 retka, svaki: oznaka kategorije, traka postotka u boji kategorije, „72 %”.
7. „Ovaj tjedan” + poveznica „Cijela ljestvica”: prva 3 `LeaderRow` + moj redak (ako nisam u prva 3).

## 5. Odabir načina igre · `/igraj`

S `TabBar active="igraj"`.
1. „Kako želiš igrati?” + „Sva pitanja su s vaših fotografija sa srijede.”
2. Gumb filtra „Sve kategorije” s padajućom strelicom (otvara popis kategorija s kvačicama).
3. Pet kartica-poveznica (najmanje 88 px, zaobljenje 20, ikona 48 px u obojanom kvadratu, naslov Barlow Condensed 700 16, opis 13):

| Način | Opis | Desno | Ruta |
| --- | --- | --- | --- |
| Ponuđeni odgovori | „Četiri odgovora, jedan točan.” | „18 danas” (zlatna pilula) | `/igraj/ponudeni` |
| Upiši odgovor | „Bez pomoći, kao u srijedu.” | strelica | `/igraj/upisi` |
| Točno ili netočno | „Jedan ponuđeni odgovor. Je li točan?” | strelica | `/igraj/tocno` |
| Brza runda | „60 sekundi. Niz točnih množi bodove.” | strelica | `/igraj/brza` |
| Poveži parove | „Četiri pojma, četiri odgovora. Spoji ih.” | strelica | `/igraj/parovi` |
| Poredaj po godini | „Pet događaja. Što je bilo prije?” | strelica | `/igraj/godine` |
| Procjena broja | „Koliko? Kada? Što bliže, to više bodova.” | strelica | `/igraj/procjena` |
| Tragovi | „Tri traga, od najtežeg. Što prije pogodiš, više bodova.” | strelica | `/igraj/tragovi` |
| Kartice | „Okreni, sjeti se, budi iskren.” | strelica | `/igraj/kartice` |
| Moje greške | „Samo ono što si promašio.” | broj grešaka (crvena pilula) | `/igraj/greske` |
| Tjedni izazov | „20 pitanja, isti za cijelu ekipu.” | „Novo” (puna zlatna pilula) | `/izazov` |

Tjedni izazov ima zlatni rub, sjaj i zlatnu pločicu ikone. Ikone: mreža 2 × 2 (plava), olovka (koraljna), dvije kartice (brončana), križić u krugu (crvena), pehar (zlatna pločica).

## 6. Ponuđeni odgovori · `/igraj/ponudeni` (i `/igraj/greske`)

Bez navigacije. Razmak 24.
1. `RoundTopBar`: ✕, „Pitanje 7 od 20”, `ElapsedTime`, `ProgressBar`, `ComboCounter`.
2. `CategoryChip` (npr. Geografija) + pitanje `displayMd` (npr. „Koji je glavni grad Australije?”).
3. Četiri `AnswerOption` (A Sydney, B Melbourne, C Canberra, D Perth), razmak 12.
4. Ispod, dok se čeka: „Nema žurbe. Brži odgovor donosi mali bonus.”; dok je zaključano: „Zaključano. Otkrivamo…”

Stanja (redoslijed i vremena u `03-animacije.md`):
- **Početno:** svi `default`, reflektor plavi.
- **Zaključano:** odabrani `locked`, ostali `disabled`, reflektor jantaran.
- **Točno:** odabrani `correct`, ostali `disabled`, `PointsPopup` „+120”, niz raste, reflektor zelen. `ExplanationCard` „✓ Točno!”, „+100 točno · +20 brzina”, objašnjenje, izvor.
- **Netočno:** odabrani `wrong`, točan `correct`, reflektor crven, niz „×0”. `ExplanationCard` „✕ Netočno”, desno „Ide u Moje greške”.
- Na kraju objašnjenja: `Button primary` „Sljedeće pitanje”. Na zadnjem pitanju: „Pogledaj rezultat”.

Primjer objašnjenja: „Canberra je izabrana 1908. kao kompromis između suparničkih Sydneyja i Melbournea. Grad je službeno utemeljen 1913.” · „Izvor: Hrvatska enciklopedija”.

✕ tijekom runde otvara potvrdu: „Prekinuti rundu? Odgovoreno do sada se sprema.” s „Nastavi igrati” (primary) i „Prekini” (secondary).

## 7. Upiši odgovor · `/igraj/upisi`

Isti `RoundTopBar` („Pitanje 8 od 20”). Oznaka kategorije (Književnost) + pitanje („Tko je napisao roman Na Drini ćuprija?”).
- **Unos:** `AnswerInput` u fokusu, `Button primary` „Provjeri” (onemogućen ako je prazno), `Button secondary` „Ne znam” (48 px).
- **Rezultat točno:** polje `correct` s pomoćnim tekstom „Prihvaćeno i bez kvačica.” (ili „Prihvaćeno.”, „Prihvaćeno, mali tipfeler.”), niz raste. `ExplanationCard`: „✓ Točno!”, „+100 točno · +15 brzina”, „Točan odgovor: Ivo Andrić”, „Roman je objavljen 1945. Andrić je 1961. dobio Nobelovu nagradu za književnost.”, izvor.
- **Rezultat netočno / Ne znam:** polje `wrong`, „Nije to. Ide u Moje greške.” (ili „Bez brige, ide u Moje greške.” za Ne znam), „✕ Netočno”, „+0”, točan odgovor, objašnjenje.
- Zatim „Sljedeće pitanje”. Provjera: `src/lib/answer-match.ts`. Nema zaključavanja od 800 ms; rezultat se pokaže odmah.

## 8. Kartice · `/igraj/kartice`

1. Gornja traka: ✕, „Kartica 4 od 15”, `ProgressBar` (bez vremena i niza).
2. `Flashcard` 440 px. Primjer: Povijest, „Koje je godine pao Berlinski zid?”, odgovor „1989.”, „9. studenoga, kad je Istočna Njemačka otvorila granične prijelaze prema Zapadnom Berlinu.”
3. **Prednja strana:** `Button secondary` „Okreni karticu”.
4. **Stražnja strana:** dva gumba 72 px u mreži 2 stupca:
   - „✕ Nisam znao” / „Opet sutra” (crveni rub, `wrongSoft`).
   - „✓ Znao sam” / „Za 4 dana” (zlatni primary; broj dana iz sljedećeg intervala).
5. Dno: „Budi iskren: ponavljanje se prilagođava tvom odgovoru.”
Kartice ne donose bodove na ljestvicu, ali ulaze u niz dana i ponavljanje.

## 8a. Točno ili netočno · `/igraj/tocno`

Kao ponuđeni odgovori (isti `RoundTopBar`, stanja i `ExplanationCard`), ali:
1. Ispod pitanja kartica „Ponuđeni odgovor” (oznaka zlatna, odgovor `displaySm`, zlatni unutarnji rub). Pola puta je to točan odgovor, pola puta jedan od distraktora; odlučuje poslužitelj.
2. Dva `AnswerOption` u dva stupca: „1 Točno”, „2 Netočno” (tipke 1 i 2).
3. Nakon otkrivanja `ExplanationCard` uvijek pokazuje „Točan odgovor: …”.
Množitelj bodova ×0,5. U rezultatu runde greška glasi npr. „Tvoj odgovor: „Ivan Ljubičić” – točno”.

## 8b. Brza runda · `/igraj/brza`

1. **Uvod:** „Brza runda”, veliki broj „60” (`displayXl`, električno plava) i „sekundi”, kartica „Odgovori na što više pitanja. Točni odgovori zaredom množe bodove: 3 zaredom ×1,5, 5 zaredom ×2, 10 zaredom ×3.”, `Button primary` „Kreni”, `Button secondary` „Natrag”.
2. **Igra:** gornja traka: ✕, „Točno: 4”, preostalo vrijeme „0:42” (crveno od 10 s), traka koja se prazni (električno plava), desno pločica s množiteljem sljedećeg točnog odgovora („×1,5”). Ovo je jedini način s odbrojavanjem; vrijeme mjeri poslužitelj.
3. Pitanje i četiri `AnswerOption` kao u ponuđenim odgovorima (tipke 1–4). Nakon odgovora kratko otkrivanje (450 ms, ispod „+180”, „Točno” ili „Točno je: …”), zatim odmah sljedeće pitanje. Bez `ExplanationCard`.
4. **Kraj:** rezultat runde s naslovom „Vrijeme je isteklo”; greške s objašnjenjima i izvorima kao i inače. Bedževi zarađeni tijekom runde prikazuju se tek na kraju.

## 8c. Poveži parove · `/igraj/parovi`

Runda ima 5 ploča po 4 para; na ploči su pitanja iz iste kategorije i nikad dva ista odgovora.
1. `RoundTopBar` s oznakom „Ploča 2 od 5” i `ElapsedTime` (bonus za brzinu ide po ploči, do 60 s). Bez niza.
2. `CategoryChip` + naslov „Spoji pojmove s odgovorima”.
3. „Pojmovi”: četiri retka (broj 1–4, kratki opis `shortPrompt`, ispod spojeni odgovor „→ Uran”, „Odaberi odgovor” na odabranom retku ili „—”). Odabrani redak ima zlatni rub.
4. „Odgovori”: četiri gumba (A–D, izmiješani). Spojeni odgovor je prigušen i desno pokazuje „→ 2”. Na desktopu su pojmovi i odgovori u dva stupca.
5. Dodir na odgovor spaja ga s odabranim pojmom i odabire sljedeći prazni. Ponovni dodir na spojeni pojam ga odspaja. Tipke: 1–4 pojam, A–D odgovor, Enter provjera. Ispod: „Odaberi pojam, pa odgovor. Dodirni spojeni pojam još jednom da ga odspojiš.”
6. `Button primary` „Provjeri” (aktivan tek kad su spojena sva četiri; dok čeka „Provjeravam…”).
7. **Otkrivanje:** redovi zeleni („✓ Uran”) ili crveni („✕ Saturn · točno: Uran”), `PointsPopup` za zbroj ploče, zatim kartica s objašnjenjem i izvorom za svaki par i „Sljedeća ploča” (na zadnjoj „Pogledaj rezultat”).
Svaki par se boduje i pamti kao zasebno pitanje (×0,75), pogrešni idu u Moje greške.

## 8d. Poredaj po godini · `/igraj/godine`

Runda ima 4 niza po 5 događaja (pitanja s godinom i kratkim opisom, iz bilo koje kategorije, svaki s drugom godinom).
1. `RoundTopBar` s oznakom „Niz 2 od 4” i `ElapsedTime` (bonus do 60 s po nizu). Bez niza točnih.
2. Naslov „Poredaj od najstarijeg prema najnovijem”, iznad popisa oznaka „Najstarije”, ispod „Najnovije”.
3. Pet redaka: ručka za povlačenje (šest točkica), redni broj 1–5, kratki opis događaja, strelice ↑ i ↓ (44 px; na krajevima onemogućene). Povlači se samo za ručku, pa se stranica na mobitelu i dalje normalno pomiče. Godine se ne prikazuju dok se ne provjeri.
4. Ispod: „Povuci događaj za ručku ili ga pomakni strelicama.” i `Button primary` „Provjeri” („Provjeravam…”).
5. **Otkrivanje:** redak ostaje gdje ga je igrač stavio, zeleni rub i „✓ 1522.” ako je na pravom mjestu, crveni i „✕ 1908.” ako nije. `PointsPopup` za zbroj niza, zatim kartica s točnim poretkom (kategorija, „1522. · Prvo oplovljavanje Zemlje”, objašnjenje, izvori) i „Sljedeći niz” (na zadnjem „Pogledaj rezultat”).
Događaj je točan kad je na svom mjestu u točnom poretku; svaki se boduje i pamti kao zasebno pitanje (×1), pogrešno smješteni idu u Moje greške.

## 8e. Procjena broja · `/igraj/procjena`

Runda ima 15 pitanja kojima je odgovor broj ili godina.
1. `RoundTopBar` („Pitanje 3 od 15”, bonus do 45 s), `CategoryChip`, pitanje.
2. Kartica s velikim brojem (`displayXl`, zlatni; godine s točkom „1886.”), klizač preko cijele širine i krajevi raspona ispod („1850.” / „1943.”). Raspon računa poslužitelj i nikad nije centriran na odgovor.
3. Ispod: polje „Ili upiši godinu” / „Ili upiši broj” (sinkronizirano s klizačem) i `Button primary` „Provjeri” („Provjeravam…”), te „Što bliže, to više bodova. Pun iznos samo za pogodak u broj.”
4. **Otkrivanje:** `PointsPopup`, „Točno: 1889.”, „Tvoja procjena: 1902. · Promašaj: 13 godina”, „48 % bodova” (ili „Predaleko za bodove” / „Već bodovano ovaj tjedan”), zatim `ExplanationCard` s naslovom prema blizini: „✓ Pogodak!”, „✓ Vrlo blizu” (±2 godine ili ±5 %), „≈ Blizu” (zeleni rub, ima bodova) ili „✕ Predaleko” (crveni rub).
Bodovi padaju linearno od punog iznosa do 0 na ±25 godina ili ±25 % odgovora. Za ponavljanje i Moje greške točno je samo „Vrlo blizu” ili bolje.

## 8f. Tragovi · `/igraj/tragovi`

Runda ima 10 pitanja s tri provjerena traga.
1. `RoundTopBar` („Pitanje 2 od 10”, bonus do 45 s), `CategoryChip`, naslov „Pogodi iz tragova”.
2. Tragovi kao numerirane kartice (zlatni broj), prvi odmah, ostali se pojavljuju jedan po jedan. Nakon trećeg traga naslov postaje samo pitanje.
3. Iznad polja zlatno: „Točan odgovor sada vrijedi ×2” (×1,5, ×1, ×0,5). Polje „Tvoj odgovor” kao u Upiši odgovor, ispod pomoćni tekst.
4. Gumbi: `Button secondary` „Sljedeći trag (×1,5)”, nakon trećeg „Pokaži pitanje (×0,5)”, a kad je i pitanje otvoreno „Ne znam”; `Button primary` „Provjeri”.
5. **Otkrivanje:** svi tragovi i pitanje, „Pogođeno nakon 2 traga · ×1,5” (ili pomoćni tekst za netočno), `ExplanationCard` s točnim odgovorom i izvorima, „Sljedeće pitanje”.
Koliko je tragova otvoreno pamti poslužitelj (tablica `clue_reveals`); bodovi = obični bodovi × množitelj otvorenoga.

## 9. Rezultat runde · `/runda/[id]/rezultat`

Zlatni snop + plavi reflektor. Razmak 20.
1. ✕ lijevo, „RUNDA GOTOVA” u sredini (zlatno).
2. Prsten 128 px (zelena ispuna = postotak točnih) s „16/20” i „točno”; desno „+1 780” (Barlow Condensed 800 34, zlatno, sjaj), „bodova u ovoj rundi”, jedna rečenica o ljestvici („Prešao si Mačku na tjednoj ljestvici.”).
3. Tri `StatCard`: „×6 najduži niz” (zlatno, munja), „0:11 prosjek po pitanju”, „+180 bonus za brzinu” (plavo).
4. Ako je osvojen bedž: kartica sa zlatnim rubom, pločica bedža 48 px i „Novi bedž: Brzi prsti” / opis uvjeta. Uz proslavu bedža i konfete.
5. „Greške (4)”: kartica po grešci: kategorija, pitanje (Barlow 700 15), „✕ Tvoj odgovor: ~~Sydney~~” (crveno precrtano), „✓ Točno: Canberra” (zeleno), objašnjenje + „Izvor”. Prikaži 3, pa „Prikaži još 1”.
6. Dno: `Button primary` „Ponovi greške” i `Button secondary` „Natrag na početnu”.
Kad nema grešaka: umjesto popisa „Bez ijedne greške. Svaka čast.” i konfeti.

## 10. Tjedni izazov

### 10a Uvod · `/izazov`
Zlatni snop. Razmak 20.
1. Natrag, „48. TJEDAN” u sredini.
2. Zlatna pločica 96 px s peharom i sjajem; „Tjedni izazov”; „Ista pitanja za cijelu ekipu. Tko pobijedi, nosi titulu do sljedeće srijede.”
3. Četiri pravila (redci s plavom ikonom): „20 pitanja iz svih 10 kategorija”, „Bez odbrojavanja, brzina donosi mali bonus”, „Zatvara se u utorak u 23:59”, „Pobjednik dobiva bedž Pobjednik tjedna”.
4. „Odigrali su 3 od 5. Rezultate vidiš kad završiš.” + 5 avatara (44 px) s nadimcima; tko je odigrao ima zelenu kvačicu, tko nije je na 55 % prozirnosti (osim mene).
5. `Button primary` 60 px „Kreni u izazov” + „Igra se jednom. Ako izađeš, nastavljaš gdje si stao.”
Pitanja izazova su miješano ponuđeni i upisani odgovori, s istim otkrivanjem kao u igri.

### 10b Završeno · `/izazov/rezultat`
1. ✕, „IZAZOV ZAVRŠEN · 48. TJEDAN”.
2. Kartica sa zlatnim rubom: „TVOJ REZULTAT”, „17/20” (Barlow Condensed 800 48, „/20” manje i sivo), „1 930 bodova · 2. mjesto za sada”, desno krug medalje 64 px s brojem mjesta.
3. „Ekipa ovaj tjedan”: `LeaderRow` za sve koji su odigrali (podnaslov „18/20 · ukupno 3:12”), zatim redak za one koji nisu: crtica umjesto mjesta, prigušen avatar, „Još nije odigrao, ima do utorka”, gumb „Podsjeti” (šalje obavijest).
4. „EKIPA JE PALA OVDJE” (koraljno): pitanje koje je ekipa najviše promašila, „Znao je samo Profa (1 od 4). Točno: Ivan Zajc. Pitanje ide svima u ponavljanje.”
5. `Button primary` „Pregledaj odgovore”, `Button secondary` „Na ljestvicu”.
Uz 20/20: konfeti i bedž Savršen izazov.

## 11. Ljestvica · `/ljestvica?razdoblje=tjedna|ukupna`

S `TabBar active="ljestvica"`.
1. „Ljestvica” + `SegmentedTabs` „Tjedna” / „Ukupna”.
2. Napomena: tjedna „48. tjedan · nova ljestvica kreće u srijedu nakon kviza”, ukupna „Svi bodovi od prvog dana”.
3. `Podium` za prva tri.
4. `LeaderRow` za 4. i dalje; moj redak `variant="me"`. Podnaslov tjedne: „16 točnih · 25 bodova do 3. mjesta” (za mene) ili „19 točnih · niz 6”; ukupne: „Pobjednik tjedna ×6”.
Promjena kartice ne mijenja URL povijest (replace), ali je čitljiva iz URL-a.

## 12. Pokrivenost tima · `/tim`

S `TabBar active="tim"`.
1. „Pokrivenost tima” + „Postotak točnih po kategoriji. Što svjetlije, to bolje; bijeli rub je najbolji u ekipi.”
2. `Heatmap`: 10 kategorija × 5 članova, s legendom.
3. Upozorenje (jantarni rub, ikona trokuta) za svaku kategoriju u kojoj je najbolji član ispod 50 %: „Rupa u znanju: Umjetnost” / „Nitko ne prelazi 41 %. Đura ju je uzeo kao fokus, ostali dobivaju više takvih pitanja.”
4. „Tko što pokriva”: redak po članu (avatar 36, nadimak, njegove „Tvoja područja” kao oznake kategorija). Moj redak u `blue.soft` s plavim rubom. Svoja područja uređujem dodirom na svoj redak (odabir do 3 kategorije, `CategoryChip selectable`).

## 13. Profil i bedževi · `/profil`

S `TabBar active="profil"`, zlatni snop.
1. Zaglavlje: `Avatar` 80 s prstenom, „Ćiro” (Barlow Condensed 800 26), „Fenjeraši · član od listopada 2026.”, pilula „Niz 5 dana” (plamen); desno `IconButton` zupčanik → Postavke.
2. Četiri `StatCard` u mreži 2 × 2: „21 450 ukupno bodova” (zlatno), „71 % točnih odgovora” (zeleno), „12 najduži niz (dana)” (jantarno), „1 184 odgovorenih pitanja”.
3. „Bedževi” + „5 od 8” desno; mreža 3 stupca `Badge`: osvojeni prvi, pa zaključani s napretkom.

## 14. Postavke · `/postavke`

1. Natrag + „Postavke”.
2. „IGRA” (label): kartica s tri retka (72 px), svaki: ikona u kvadratu 40, naziv + opis, `Toggle` desno:
   - „Zvuk” / „Zvuk otkrivanja, niza i bedževa” (uključeno)
   - „Vibracija” / „Kratka vibracija kad se otkrije odgovor” (uključeno)
   - „Smanjeno kretanje” / „Bez konfeta i skakanja, prati sustav” (isključeno; zadano prati sistemsku postavku)
3. „RAČUN I EKIPA”: „Nadimak i avatar” (avatar 36, strelica → ekran 3), „Pozivni kod ekipe” s kodom (Barlow Condensed 800 14, zlatno, razmak slova) i gumbom „Kopiraj” (nakon kopiranja: „Kopirano” 2 s), „Odjava” crveno s ikonom.
4. Dno: „Opće neznanje · verzija 0.1 · samo za vašu ekipu”.
Postavke se spremaju odmah, bez gumba Spremi.

---

## Desktop (od 1024 px)

Isti sadržaj i tekstovi, `AppShell` s `Sidebar`. Ekrani igre su bez bočnog izbornika.

### Početna
Zaglavlje: „Bok, Ćiro!” (Barlow Condensed 800 36) + rečenica do srijede lijevo; desno pilula s avatarom 40 i nadimkom (→ Profil). Ispod mreža `repeat(auto-fit, minmax(min(100%, 340px), 1fr))`, razmak 24:
- Lijevi stupac: dvije `StatCard` (Danas, Niz s „Najduži: 12 dana”), hero gumb 80 px, kartica tjednog izazova (tekst lijevo, gumb „Igraj izazov” desno).
- Desni stupac: „Ovaj tjedan” (svih 5 redaka, „Cijela ljestvica”) i „Tvoja područja” (poveznica „Pokrivenost tima”) u pločama `bg.raised`.

### Pitanje
Gornja traka preko cijele širine (do 1100 px): ✕ 48 px, napredak s vremenom, niz „×2 niz” 44 px. Pozornica do 880 px u sredini: oznaka kategorije i pitanje centrirani (`clamp(26px, 3vw, 40px)`), ponuđeni odgovori u mreži 2 × 2 (razmak 16), „+120” iznad mreže u sredini. Nakon odgovora: objašnjenje (lijevo, raste) i gumb „Sljedeće pitanje” (desno, 260 px, 64 px visine) u istom redu. Razmak između traka i pozornice 48 px.

### Ljestvica
Zaglavlje: „Ljestvica” + napomena lijevo, `SegmentedTabs` (320 px) desno. Lijevo (raste): `Podium` (do 620 px, centriran, avatari 72 / 60) i tablica u ploči `bg.raised`: stupci „#”, „Član”, „Točnih”, „Niz”, „Bodovi”; redak 60 px, moj redak s plavim rubom i oznakom „TI”, mjesta 1 do 3 u bojama medalja. Desno (280 px): kartica „Pobjednik prošlog tjedna” (avatar 48, nadimak, „47. tjedan · 2 140 bodova”) i „Pobjednici tjedna” (zadnja 4 tjedna: tjedan, avatar 28, nadimak, bodovi).
