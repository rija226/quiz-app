# 01 Brend

## Ime

**Opće neznanje**: igra riječi na kategoriju „Opće znanje” koja postoji u svakom kvizu. Autoironija za ekipu koja stalno gubi.

- U sučelju i logu ime se piše s ć: „Opće neznanje”.
- U adresama, nazivima datoteka i kodu bez dijakritika: `opceneznanje`.
- PWA kratko ime (ispod ikone na mobitelu): „Neznanje”.

## Logo: „Umetnuti NE”

Lektorski znak za umetanje (^) ubacuje zlatni NE između riječi OPĆE i ZNANJE. Šala je u samom logu i čita se na prvu.

- Riječi: Unbounded ExtraBold (800), velika slova.
- NE: oko 69 % veličine riječi, zlatno (`colors.gold.base`), podignuto iznad osnovne linije.
- Znak za umetanje: električno plava (`colors.blue.bright`), zaobljeni krajevi, ispod NE, malo ispod osnovne linije.

### Datoteke (`public/brand/`)

| Datoteka | Kada |
| --- | --- |
| `logo.svg` | Vodoravni logo na tamnoj podlozi (prijava, bočni izbornik). |
| `logo-na-svijetlom.svg` | Vodoravni logo na svijetloj podlozi. NE je `#A86F0C`, znak `#2E5FD0`. |
| `logo-mono.svg` | Jednobojni, boja dolazi iz CSS `color` (currentColor). |
| `logo-okomiti.svg` | OPĆE u prvom redu, NE + ZNANJE u drugom, na tamnoj podlozi. |
| `logo-okomiti-na-svijetlom.svg` | Isto, na svijetloj podlozi. |
| `ikona.svg` | Ikona aplikacije, 1024 px, zaobljenje 22,5 %. |
| `ikona-maskable.svg` | Ista ikona bez zaobljenja, za Android maskable. |
| `ikona-mala.svg` | Za veličine do 48 px: deblji znak za umetanje da ostane čitljiv. |

Svi SVG-ovi su krivulje (font nije potreban). Zarez na lijevoj strani slova E dio je fonta Unbounded, nije greška.

## Ikona aplikacije

Tamnoplavi kvadrat sa zaobljenjem 22,5 %, prijelaz `gradient.appIcon` (plavi reflektor odozgo). U sredini zlatni NE i plavi znak za umetanje ispod njega.

`public/icons/`: `favicon.ico` (16, 32, 48), `apple-touch-icon.png` (180, bez prozirnosti), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`.

## Pravila upotrebe

- Slobodan prostor oko loga jednak je visini slova NE.
- Najmanja širina vodoravnog loga 160 px. Ispod toga koristi samo ikonu ili tekst „Opće neznanje” (Unbounded 700) bez znaka za umetanje.
- Ne spajaj NE u istu liniju s ostalim slovima; šala je u tome što je umetnut.
- Ne mijenjaj boje dijelova loga i ne dodaji mu sjaj. Sjaj je samo za trenutke u igri.
- Logo nije vezan ni uz jednu stvarnu TV emisiju; ne kombiniraj ga s tuđim logotipima ili grafikom.

## Ton tekstova

Kratko, toplo i malo zafrkantski, kao poruka u grupi ekipe. Primjeri iz sučelja: „Trening za srijedu. Ovaj put nismo zadnji.”, „Do srijede još 6 dana. Taman za jedan dobar niz.”, „Bez brige, ide u Moje greške.” Nikad ne ismijavaj igrača zbog netočnog odgovora.
