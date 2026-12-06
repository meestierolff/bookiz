# Beslissingen voor Mees

Stand: 5 december 2026. Deze herbouw is gemaakt zonder mens in de lus. Waar de
bouwprompt (`bookiz build-prompt-opus.md`, 4 december 2026) om jouw keuze
vraagt, staat hieronder de standaard die ik heb gebruikt en wat jij nog moet
doen. Niets is verstuurd, geplaatst, ingediend, gemerged of gedeployed.

## Hoe deze map werkt

- `landing/` wordt niet gebouwd. `web/build.ts` leest alleen `web/`, `rules/`
  en `node_modules`; niets hier komt op boekiehouder.nl.
- De tekst van de pagina's staat in de code (`web/landing.ts`, `web/pages.ts`,
  `web/guides.ts`, `web/switch.ts`), omdat bedragen daar uit `web/site.json`,
  `rules/nl-2026.json` en `web/competitors.json` komen. De bestanden in
  `pages/` beschrijven doel, zoekwoorden en opbouw; `pages/home/copy.md` legt de
  homepagetekst vast zoals hij op 5 december 2026 gebouwd is.
- Concurrentieprijzen staan alleen in `web/competitors.json`, met bron en
  datum per pakket. `research/competitors.md` vat dat samen; bij verschil wint
  het JSON-bestand.
- `og-template.html` maakt de deelafbeeldingen in `web/assets/og/`. Gebruik:
  bouw de site, kopieer het bestand naar `web/dist/`, open het via een lokale
  server met `?k=…&h=…&s=…` en maak een schermafdruk van 1200 × 630.

## De acht open vragen uit de bouwprompt

| # | Vraag | Standaard die ik gebruikte | Wat jij doet |
| --- | --- | --- | --- |
| 1 | Naam | "Bookiz" overal, met boekiehouder.nl als adres. Titels eindigen op "\| Bookiz". | Bevestigen. Let op: boekie-ai.nl is een ander bedrijf en de eerste AI Overview-bron op "ai boekhouding". |
| 2 | Hero | A op de homepage. B als blok op /moneybird-kosten/ met de knop "Bereken wat ik bespaar". C als blok op /claude/ met "Koppel Bookiz aan Claude". | Kiezen of B ook op /overstappen/ moet (zie "Eigen keuzes", punt 9). |
| 3 | Claims gate | Geen van de drie NEEDS PROOF-punten is bevestigd. Moneybird doorzetten, Claude Code zelf installeren en bank-CSV staan op geen enkele pagina; een test (`test/landing.test.ts`) bewaakt dat. | Laat weten of je sinds 23 november een van de drie hebt getest. Pas dan mag de zin erin. |
| 4 | Done For You | Wachtlijst-tekst op de homepage: "Done For You komt eraan … Zet je op de lijst" (mailto). Geen prijskaart meer tussen de pakketten. | Kiezen: presale met betaling (zoals nu in `site.json`, `dfy.open: true`) of wachtlijst. Zie "Wat nog niet klopt", punt 1. |
| 5 | Demovideo | Niet opgenomen. "Video volgt" en de "Acht agents"-tellers zijn weg. Het nagespeelde gesprek blijft, met het label "Voorbeeld: een nagespeeld gesprek". De tweede link in de hero heet "Bekijk een voorbeeld" in plaats van "Bekijk een echte boeking (1 min)". | Opnemen: 60 tot 90 seconden, echte sessie (bon, factuur, "hoe sta ik ervoor?"), testgegevens of eigen gegevens met privégegevens onscherp. Zelf gehost in `web/assets`, met ondertitels (.vtt), posterbeeld, geen autoplay met geluid, en "opgenomen op <datum>". |
| 6 | Reviews van concurrenten | Alleen op /moneybird-kosten/: één openbare Trustpilot-review over de prijs, zonder naam, met datum en link. Niet op de homepage. | Bevestigen. |
| 7 | Makerzin "Ik lees elke aanmelding zelf" | Weggelaten. Wel: "Bookiz is versie 0.1. Er zijn nog geen klanten; jij bent een van de eersten." | Bevestigen dat je elke aanmelding zelf beantwoordt; dan zet ik de zin erbij. |
| 8 | Kanaalconcepten | Alles staat in `channels/`, niets is verstuurd. | Elk concept zelf lezen, aanpassen en versturen of plaatsen. |

## Eigen keuzes (terug te draaien)

1. **/beste-boekhoudprogramma-zzp gaat nu naar /vergelijken/** (was: /). De oude
   www-pagina had 210 vertoningen op "beste boekhoudprogramma zzp" (GSC, 29 aug
   tot 28 nov 2026); /vergelijken/ beantwoordt precies die vraag. Regel in
   `vercel.json`.
2. **Oude alternatief-pagina's:** `/jortt-alternatief` en
   `/e-boekhouden-alternatief` gaan met 308 naar `/alternatief/jortt/` en
   `/alternatief/e-boekhouden/`. Ook via www: die regels staan vóór de
   www-regel en hebben een absoluut adres, dus één sprong.
3. **Zonder slash naar met slash:** elke pagina uit de sitemap heeft een
   308 van het pad zonder slash. `npm run site:check` faalt als een nieuwe
   pagina die regel mist.
4. **Kolomkop "Prijs per jaar (btw zoals vermeld)"** in plaats van "(excl. btw
   zoals vermeld)". Moneybird en e-Boekhouden vermelden niet of hun prijs in-
   of exclusief btw is; de cel zegt per pakket "excl. btw" of "btw niet
   vermeld".
5. **De zin met de bandbreedte** komt uit de tabel. De prompt noemde "tussen
   € 0 en € 240"; op 5 december is dat "tussen € 0 en € 239,40 per jaar, bij de
   laagste reguliere prijs".
6. **Bronnen per veld:** e-Boekhouden noemt direct indienen niet op de
   prijspagina; de bron daarvoor is `e-boekhouden.nl/functies/btw-aangifte`.
   MoneyMonk noemt de btw-aangifte op de homepage, niet op de prijspagina.
   Of je bij MoneyMonk direct vanuit het pakket indient, staat nergens: "niet
   vermeld".
7. **Belastingcijfers in het voorbeeld komen nu uit `/rules`:** btw 21%, 80%
   aftrekbaar bij zakelijke lunches en de Q4-deadline stonden met de hand in
   de code. De bedragen in de voorbeeldfactuur worden nu uitgerekend.
8. **Deelafbeeldingen:** de vijf nieuwe pagina's hebben een eigen afbeelding
   met hun H1 en het Bookiz-merk (`web/assets/og/`). De andere pagina's houden
   `og.png`, waarvan de tekst klopt met de nieuwe belofte. Er staan geen prijzen
   in de afbeeldingen: die zouden verouderen zonder datum.
9. **/overstappen/ zonder hero B.** Het is een stappengids, geen prijspagina,
   en je positionering (16 november: "geen Moneybird-alternatief") pleit
   ervoor Moneybird daar niet als kapstok te gebruiken. De kosten staan al op
   /overstappen/moneybird/ en /moneybird-kosten/.
10. **Titels en beschrijvingen** van /overstappen/ en /jaarafsluiting/ zijn
    ingekort tot maximaal 60 en 155 tekens, net als de beschrijvingen van
    /overstappen/moneybird/ en /belastingregels-2026/. Paden bleven gelijk. Een
    test bewaakt de grens voor alle pagina's.
11. **Seizoensregel boven de hero:** in november en december "Overstappen per
    1 januari?", in januari de btw-aangifte Q4. Hij wordt bij het bouwen
    gekozen; zonder nieuwe deploy in januari blijft de decembertekst staan.
12. **btwvriend.nl** staat in de prompt als vergelijkingssite, maar is zelf een
    boekhoudprogramma ("BTW Vriend doet je boekhouding … vanaf € 10 per
    maand", homepage 5 december 2026). Daar heb ik geen aanmeldmail voor
    geschreven.
13. **`server.json` niet aangepast.** Het voorstel (Engelse beschrijving met
    "VAT" en "from Claude", `websiteUrl` naar /claude/) staat in
    `channels/mcp-directories.md`. Een wijziging daar heeft pas effect bij
    `mcp-publisher publish`, en dat doe jij met je eigen GitHub-login.
14. **README:** de opening volgt de belofte van de hero en linkt naar /claude/.
    De installatie via Claude Code blijft in de README staan als route voor
    ontwikkelaars; op de site staat Claude Code nergens (NEEDS PROOF).

## Wat nog niet klopt of niet te controleren was

1. **Done For You is dubbel.** De homepage zegt "komt eraan, zet je op de
   lijst", terwijl `site.json` `dfy.open: true` heeft en
   /goedkoop-boekhoudprogramma-zzp/ en /voorwaarden/ de founding-prijs als
   presale tonen. Kies je wachtlijst, zet dan `dfy.open` op false; kies je
   presale, dan zet ik de betaallink terug op de homepage.
2. **Trustpilot-citaat niet opnieuw gelezen.** Trustpilot gaf op 5 december een
   403 op een gewone fetch. Tekst, datum (4 september 2026) en adres komen uit
   het onderzoek van 29 november; de pagina zegt "gelezen op 29 november 2026".
   Open https://nl.trustpilot.com/review/www.moneybird.nl en controleer het
   citaat voor je merget.
3. **Prijswijzigingen sinds 29 november:** MoneyMonk Pro kost nu € 15 per
   maand de eerste 3 maanden en daarna € 32,50 (was € 15); alleen Basis staat
   in de tabel. e-Boekhouden adverteert nu "Nieuwe klanten: 12 maanden 50%
   korting"; dat staat als aanbieding in de cel, de bandbreedte rekent met de
   gewone prijs.
4. **SERP-ruwe data niet beschikbaar.** `raw/serp/serp-apify-2026-11-29.json`
   en `/workspace/…` staan niet op deze machine. De intent-locks in de
   seo-briefs steunen op de rollup in het rapport en op de pagina's van de
   concurrenten zoals gelezen op 5 december, niet op de ruwe SERP-bestanden.
5. **Lighthouse en een OG-previewtool** zijn niet gedraaid; de pagina's staan
   nog niet online. Doe dat na de deploy (doel: performance en
   toegankelijkheid 90+ op mobiel voor de homepage).
6. **ChatGPT-antwoorden** zijn niet gemeten (gat uit het rapport). Meten kost
   ongeveer $ 0,06 per antwoord via Apify; dat doe ik niet zonder jouw ja.
7. **Positionering.** Je memo van 16 november zegt: geen Moneybird-alternatief
   als kapstok, schrijf vanuit het aantal facturen. De prompt van 4 december
   vraagt om /moneybird-kosten/ en de alternatief-pagina's. Ik heb het zo
   verdeeld: de homepage spreekt over "die paar factuurtjes", Moneybird, Jortt
   en e-Boekhouden staan alleen op de vergelijkings- en overstappagina's.
   Bevestig dat die verdeling klopt.

## Na de merge

- Deployen doe jij; Vercel is niet aan GitHub gekoppeld, dus een merge zet
  niets live.
- Leg op de dag van de deploy het aantal Cloud-accounts vast in `measure.md`.
- Na 2 tot 4 weken: de AI-vragen uit `measure.md` opnieuw stellen.
- Daarna de kanalen in `channels/`, in de volgorde van `channels/README.md`.
