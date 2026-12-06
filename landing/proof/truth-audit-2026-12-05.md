# Waarheidscontrole, 5 december 2026 (stap 13.1)

Elk getal en elke claim op de gewijzigde pagina's, met bron en datum. Methode:
de zichtbare tekst van elke gebouwde pagina is doorzocht op bedragen,
percentages, aantallen en datums (script in de sessie, niet in de repo), en
elke hit is hieronder aan een bron gekoppeld. Wat geen bron had, is eruit.

Gewijzigde pagina's: /, /vergelijken/, /moneybird-kosten/,
/alternatief/jortt/, /alternatief/e-boekhouden/, /claude/,
/goedkoop-boekhoudprogramma-zzp/, /overstappen/, /overstappen/moneybird/, en
titel of beschrijving van /jaarafsluiting/ en /belastingregels-2026/.

## Getallen per soort

| Soort | Voorbeelden op de site | Bron | Datum |
| --- | --- | --- | --- |
| Prijzen Bookiz | € 99 per jaar excl. btw, € 119,79 incl., € 8,25 per maand, 30 dagen gratis, € 0 zelf hosten, Done For You € 399 (eerste 50) en € 499, € 482,79 incl. | `web/site.json` (incl. btw berekend met `inclVat`) | huidige stand van `site.json` |
| Prijzen concurrenten | € 36, € 48, € 180, € 216, € 348, € 420, € 492, € 588 (Moneybird); € 119,40 (e-Boekhouden); € 108 (MoneyMonk); € 107,40 (Rompslomp); € 239,40, € 263,40, € 335,40 (Jortt) | `web/competitors.json`, bron-URL per pakket, op de site per rij "gelezen op 5 december 2026" | 5 december 2026 |
| Limieten en aanbiedingen | 1 verkoopfactuur per maand; 200 verkoopfacturen en 20 banktransacties; 240 boekingen per boekjaar; tot € 20.000 omzet en 20 bankboekingen; 8 facturen en 5 uitgaven; 60 dagen gratis; 15 maanden gratis voor starters; 12 maanden 50% korting; 3 maanden € 9,95 | idem | 5 december 2026 |
| Berekend uit die twee | bandbreedte € 0 tot € 239,40; € 20,40 (e-Boekhouden min Bookiz); verschil met Bookiz € 81, € 117, € 249, € 321 (/moneybird-kosten/); € 18 + 11 × € 4 = € 62 en € 161 (/overstappen/moneybird/) | code in `web/compare.ts`, `web/pages.ts`, `web/guides.ts` | volgt de data |
| Belastingcijfers | KOR-grens € 20.000; 7 jaar bewaarplicht; btw 21%; 80% van zakelijke lunches aftrekbaar; "alle 21 regels van 2026"; "gecheckt 16 november 2026" | `rules/nl-2026.json` (kor_omzetgrens, bewaarplicht_jaren, btw_tarief_hoog, beperkt_aftrekbaar_pct), elk met citaat; `checked_on` | 16 november 2026 |
| Termijnen | btw Q4 "31 januari"; aangifte inkomstenbelasting "vóór 1 mei" | `DEADLINES` in `web/sources.ts`, bron `SOURCES.btwDeadlines` (Belastingdienst) | 17 november 2026 |
| Kalender | "1 april" als overstapmoment (begin van het tweede btw-kwartaal), "1 januari" | geen bron nodig | |
| Moneybird-regels | 14 dagen na de einddatum verwijderd; opzeggen via Instellingen › Abonnement; "3 facturen per maand … al snel zo'n 15 transacties" | moneybird.nl helpcenter (opzeggen, back-up) en moneybird.nl/prijzen/ (FAQ "Hoeveel transacties heb ik nodig?"), in de bronnenlijst op de pagina | 17 november 2026 (opzeggen), 5 december 2026 (prijzen) |
| Review | "meer dan 400 euro per jaar" | Trustpilot-review over Moneybird, 4 september 2026, op de pagina "gelezen op 29 november 2026" | zie DECISIONS: niet opnieuw gelezen op 5 december |
| Claude en ChatGPT | gratis abonnement: één eigen connector; ChatGPT met schrijfrechten alleen op Business, Enterprise en Edu | `SOURCES.claudeConnectors`, `SOURCES.chatgptMcp` (help-artikelen van Anthropic en OpenAI), in de bronnenlijst van /claude/ | 17 november 2026 |
| Versie | "versie 0.1" | `package.json` 0.1.0 | |
| Voorbeeld | € 54,50; 10 uur × € 85 = € 850 + btw; € 1.210; rubrieken € 1.785, € 25, € 337, € 1.473; K2026-003, 2026-014; KvK 12345678 | geen bron nodig: gelabeld als "Voorbeeld: een nagespeeld gesprek", "voorbeeld" en "Voorbeeldbedragen" | |

## Claims (zie `claims-gate-2026-12-05.md`)

| Claim | Op | Status |
| --- | --- | --- |
| Werkt met Claude, ook het gratis abonnement | hero, stappen, /claude/ | Waar (21 november 2026), uploadstap vermeld |
| Elke regel met de bron, elke nacht gecontroleerd | bewijsstrook, #regels, /claude/ | Waar (`rules-sources.yml`) |
| De AI rekent niet; vaste rekenmotor | #regels, FAQ, /claude/ | Waar |
| De factuur die over de KOR-grens zou gaan, weigert Bookiz | #wat-je-krijgt | Waar: `src/app/invoices.ts` weigert bij afronden boven `kor_omzetgrens` |
| Terugkerende facturen staan op hun datum als concept klaar | #wat-je-krijgt | Waar: `src/app/recurring.ts` |
| Origineel naar je eigen mailbox; Bookiz bewaart alleen een controlegetal | bonnen-blok, FAQ, /claude/ | Waar (uploadpagina in `src/http.ts`) |
| Een heel jaar als één bestand, Excel per jaar | #wat-je-krijgt, FAQ | Waar |
| Gegevens in een eigen databaseschema in de EU | FAQ, /claude/ | Waar: eigen schema per account (`src/cloud/tenants.ts`), EU (Frankfurt) volgens /privacy/ |
| Geen bankkoppeling; dient niets in | tabellen, FAQ, /claude/ | Waar |
| "Er zijn nog geen klanten" | #founder | Waar |
| Overstappen kan per 1 januari of per kwartaal | FAQ, /overstappen/ | Waar (geen import-claim) |
| Bank, direct indienen en limiet per concurrent | tabellen | uit `competitors.json`; "niet vermeld" waar de bron zwijgt |

## Wat eruit ging

- "Run je boekhouding met AI agents" en het roterende woord met ChatGPT,
  OpenClaw, Hermes, Claude Code en Grok Bot.
- "Acht agents. Eén gesprek." met tellers ("41 vandaag").
- "Video volgt".
- "Je neemt je klanten, openstaande facturen, activa en factuurnummering mee"
  (homepage-FAQ) en de sectie "Klanten en openstaande facturen overzetten" in
  de Moneybird-gids: vervangen door "Wat loopt er door na de overstap?" met
  "niet getest op een echte export".
- Claude Code in de kostenvragen en in de rij "zelf hosten".
- "Zet je op de lijst voor Cloud" (Cloud is open), PRESALE en AANRADER op de
  prijskaarten.
- Btw 21%, 80% en "31 januari" als losse tekst in de code: nu uit `/rules` en
  `DEADLINES`.

## Unslop

Alle gebouwde pagina's: 0 em dashes (test). De nieuwe tekst is doorzocht op de
verboden woorden uit de bouwprompt (naadloos, revolutionair, ontgrendel,
supercharge, game-changer, "in de snelle wereld van vandaag", duik in, next
level, robuust, baanbrekend): 0 hits.
