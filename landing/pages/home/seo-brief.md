# Homepage: SEO-brief (stap 6)

**Prompt om te winnen (P.O.L.A.R.):** "Wat is een eenvoudig boekhoudprogramma
voor een zzp'er met weinig facturen?"

## Zoekwoorden

- Primair: "boekhoudprogramma zzp" (880 per maand).
- Secundair: "boekhoudprogramma eenmanszaak" (110), "eenvoudig
  boekhoudprogramma" (140), "boekhouden zzp" (480).
- Bron: `research/keywords.md`, gecheckt 29 november 2026.

## Meta (zoals gebouwd)

- Title (59 tekens): "Boekhoudprogramma voor zzp’ers met weinig facturen | Bookiz"
- Description (151 tekens): "Zeg in Claude wat er gebeurde. Bookiz maakt je
  factuur, boekt je bon en zet je btw-aangifte klaar. € 99 per jaar, 30 dagen
  gratis. Elke regel met bron." Prijs en proefdagen komen uit `site.json`.
- Canonical: https://boekiehouder.nl/
- Deelafbeelding: `og.png` ("Boekhouden voor zzp’ers met weinig facturen.").

## Antwoord in de eerste 40 woorden

De hero-sub: "Zeg tegen Claude wat er gebeurde. Bookiz maakt de factuur, boekt
de bon en zet je btw-aangifte per rubriek klaar, elke regel met de bron van de
Belastingdienst. € 99 per jaar, of gratis als je het zelf host." Dat zijn 39
woorden: wat, hoe, prijs.

## Vraag van de koper als H2

- "Wat kost een boekhoudprogramma per jaar, als je weinig factureert?"
  (vergelijkingsblok)
- "Voor wie is Bookiz?"

## Gestructureerde data

Organization, WebSite, SoftwareApplication (offers: Cloud uit `site.json`; Done
For You alleen als `dfy.open`, met startvoorwaarde), FAQPage met precies de
negen vragen die op de pagina staan (`landingFaq()` voedt beide).

## Intent-lock

Wat de homepage heeft dat de top 5 voor "boekhoudprogramma zzp" mist (rollup
29 november: vergelijkers en leveranciers met maandprijzen): een jaarprijs met
de limieten én wat er niet in zit, met bron en datum per pakket, inclusief
waar een ander pakket beter past. De ruwe SERP van 29 november stond niet op
deze machine; zie DECISIONS, punt 4 onder "Wat nog niet klopt".

## People Also Ask (29 november)

Beantwoord op de site:

- "Wat is het beste boekhoudprogramma voor een eenmanszaak?" op /vergelijken/.
- "Wat is het beste gratis boekhoudprogramma voor zzp'ers?" op /vergelijken/,
  en als "Bestaat er een gratis boekhoudprogramma voor zzp’ers?" op
  /goedkoop-boekhoudprogramma-zzp/.
- "Wat kost een gemiddeld boekhoudprogramma?" op /vergelijken/ en in het
  homepageblok.
- "Heb je een boekhouder nodig als ZZP?" op /vergelijken/.
- "Hoe zeg je Moneybird op?" op /overstappen/moneybird/ en /moneybird-kosten/.

Nog niet als eigen vraag: "Mag een zzp'er zelf de boekhouding doen?" en "Is
Moneybird betrouwbaar?" (feitelijk beantwoorden, zonder te kraken). Kandidaat
voor een volgende ronde.
