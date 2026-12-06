# Bewijsbibliotheek (Postma stap 4)

Wat bestaat en getoond mag worden, waar het op de site staat, en wat er
ontbreekt.

## Bestaat, en staat op de site

| Bewijs | Waar het vandaan komt | Waar op de site |
| --- | --- | --- |
| Belastingregels als data: 21 regels voor 2026, elk met de bron-URL en het letterlijke citaat van de Belastingdienst, "checked_on 2026-11-16" | `rules/nl-2026.json` | /belastingregels-2026/; op de homepage één regel als kaart (KOR-grens, met bron, citaat en "gecheckt 16 november 2026") |
| Nachtelijke broncontrole van die regels | `.github/workflows/rules-sources.yml`, dagelijks 04:23 UTC; eerste groene run 19 november 2026 | Bewijsstrook ("elke nacht gecontroleerd"), "De AI rekent niet", /claude/ |
| Open source: engine AGPL-3.0, regels MIT | `LICENSE`, `rules/LICENSE`, github.com/meestierolff/bookiz | Bewijsstrook, footer, prijzen ("Liever zelf hosten?") |
| De maker: Mees Tierolff, eigen eenmanszaak, KvK 92357989, adres in Amsterdam | `web/site.json` (company), footer | Makerbrief (#founder), footer, Organization JSON-LD |
| Werkt met Claude | 21 november 2026: K2026-001 geboekt met een foto via Claude op de live server (`docs/DISTRIBUTION.md`) | Hero, stappen, /claude/ |
| Export: een heel jaar als één bestand, Excel per jaar (Inkomsten, Uitgaven) | Mijn Bookiz, "Je gegevens meenemen" | "Een heel jaar als één bestand", FAQ |
| Vergelijking met bron en datum per pakket | `web/competitors.json`, gelezen 5 december 2026 | Homepage, /vergelijken/, /moneybird-kosten/, /goedkoop-boekhoudprogramma-zzp/, beide /alternatief/-pagina's |

## Bestaat, maar nog niet gemaakt

- **Demovideo van een echte sessie**, 60 tot 90 seconden: bon, factuur, "hoe
  sta ik ervoor?". Vervangt het nagespeelde voorbeeld niet, maar komt ernaast
  met "opgenomen op <datum>". Zie DECISIONS, vraag 5.
- **Een echte factuur-pdf** van testbedrijf "Studio Voorbeeld", gelabeld
  "voorbeeld". Nu staat er een HTML-nabootsing met het label "voorbeeld".
- **Een echt btw-overzicht** uit Bookiz. Nu staan er voorbeeldbedragen met het
  label "Voorbeeldbedragen".

## Bestaat niet, dus nooit tonen

Klanten, gebruikers, reviews, beoordelingen, testimonials, tijdsbesparing,
nauwkeurigheid, logo's van klanten, pers, "bekend van", GitHub-sterren als
bewijs, installatietellers, en tellers die op gebruik lijken (zoals het oude
"41 vandaag"), ook niet met een disclaimer.

## Reviews van anderen

Openbare reviews over concurrenten mogen op vergelijkingspagina's, als
"openbare review over <merk>, Trustpilot, <datum>", met link en zonder naam.
Op dit moment staat er één, op /moneybird-kosten/. Zie `research/icp.md` voor
welke citaten in aanmerking komen.
