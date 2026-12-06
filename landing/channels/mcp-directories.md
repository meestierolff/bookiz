# Listingteksten voor MCP- en AI-directories (persona C)

Concept, niets ingediend. Mees dient in met zijn eigen logins. De eisen per
directory en de stappen staan in `docs/DIRECTORIES.md` (gelezen op
16 november 2026); lees de pagina van elke directory opnieuw voordat je
indient, want die eisen veranderen vaak. Prijzen gecheckt op 5 december 2026
in `web/site.json`.

Elke listing verwijst naar https://boekiehouder.nl/claude/ (met
`?utm_source=<plek>`), niet naar de homepage: daar staan de koppelstappen, wat
Claude doet en wat Bookiz doet, en de grenzen.

Niet in deze teksten (claims gate, `../proof/claims-gate-2026-12-05.md`):
Claude Code, importeren uit Moneybird, bankafschriften inlezen. ChatGPT alleen
met de beperking erbij. Geen klanten, reviews of gebruikscijfers.

## Volgorde

| # | Directory | Route | Link |
| --- | --- | --- | --- |
| 1 | Official MCP Registry | `mcp-publisher publish` met `server.json` (GitHub-login) | `?utm_source=mcp-registry` |
| 2 | Glama | automatisch vanuit de registry; daarna de listing claimen en de tekst hieronder plakken | `?utm_source=glama` |
| 3 | PulseMCP | leest de registry; controleer na een paar dagen of Bookiz er staat, en vul anders hun formulier in | `?utm_source=pulsemcp` |
| 4 | Claude Connectors Directory | claude.ai/directory/manage, "Submit new", "MCP connector" (betaald Claude-abonnement nodig) | `?utm_source=claude-directory` |
| 5 | mcpservers.org | gratis formulier op mcpservers.org/submit | `?utm_source=mcpservers` |

Of PulseMCP een eigen formulier heeft en hoe vaak het de registry leest, is
UNVERIFIED: niet nagelezen op 5 december.

## Korte zin (one-liner)

| Taal | Tekst | Tekens |
| --- | --- | --- |
| NL (keuze) | Boekhouden voor die paar factuurtjes: facturen, bonnen en btw-aangifte vanuit Claude. | 85 |
| NL (nu in `DIRECTORIES.md`) | Boekhouding voor zzp'ers met weinig facturen: facturen, bonnen en btw-aangifte vanuit Claude. | 95 |
| EN (keuze) | Bookkeeping for Dutch sole traders with few invoices: invoices, receipts and VAT, from Claude. | 94 |
| EN (nu in `server.json`) | Bookkeeping for Dutch sole proprietors with few invoices: invoices, receipts, btw returns. | 90 |

Waarom de keuze: de Nederlandse zin is de belofte van de homepagehero, en de
Engelse zegt "VAT" in plaats van "btw" voor lezers die het Nederlandse woord
niet kennen.

**`server.json` is niet aangepast.** Voorstel voor Mees, vóór
`mcp-publisher publish`:

```json
"description": "Bookkeeping for Dutch sole traders with few invoices: invoices, receipts and VAT, from Claude.",
"websiteUrl": "https://boekiehouder.nl/claude/"
```

Controleer de maximale lengte van `description` in het schema dat `$schema`
noemt (`mcp-publisher validate` doet dat). Als de registry geen UTM-parameter
in `websiteUrl` wil, laat hem dan weg; verkeer uit de registry is dan te zien
aan de verwijzer.

## Lange tekst, Nederlands

> Bookiz is boekhouding voor zzp'ers met een eenmanszaak en weinig facturen.
> Je koppelt het aan Claude als eigen connector, ook op het gratis abonnement.
> Daarna zeg je wat er gebeurde: Bookiz maakt de factuur, boekt de bon en zet
> je btw-aangifte per rubriek klaar. Het origineel van een bon zet je één
> keer neer via een uploadlink; Bookiz stuurt het naar je eigen mailbox.
>
> Claude leest je bon of je zin en haalt de feiten eruit. De bedragen komen van
> een vaste rekenmotor, met belastingregels die met hun bron en het citaat van
> de Belastingdienst openbaar op GitHub staan en elke nacht met die bron worden
> vergeleken.
>
> Wat het niet doet: het dient niets in bij de Belastingdienst, het heeft geen
> bankkoppeling en het is geen belastingadvies. Alleen voor een eenmanszaak met
> het factuurstelsel.
>
> Bookiz Cloud kost € 99 per jaar excl. btw, de eerste 30 dagen gratis en
> zonder betaalgegevens. Zelf hosten is gratis (AGPL-3.0). Versie 0.1.
>
> Koppelen: https://boekiehouder.nl/claude/

## Lange tekst, Engels

> Bookiz is bookkeeping for Dutch sole traders (eenmanszaak) who send few
> invoices. Add it to Claude as a custom connector; the free Claude plan allows
> one, which is enough. Then say what happened: Bookiz drafts the invoice,
> books the receipt and prepares the Dutch VAT return box by box. You upload
> the original receipt once through a link; Bookiz sends it to your own
> mailbox.
>
> Claude reads your receipt or your sentence and passes on the facts. A fixed
> calculation engine does the sums, using Dutch tax rules that are published
> on GitHub with a quote from the tax authority (Belastingdienst) and checked
> against that source every night.
>
> What it does not do: it files nothing with the tax authority, has no bank
> connection and gives no tax advice. Sole traders on the invoice basis only.
> The interface and invoices are in Dutch.
>
> Bookiz Cloud costs € 99 a year excluding VAT, with the first 30 days free and
> no payment details needed. Self-hosting is free (AGPL-3.0). Version 0.1.
>
> How to connect: https://boekiehouder.nl/claude/

ChatGPT, als een directory vraagt welke assistenten werken: "Claude.
ChatGPT only on Business, Enterprise and Edu, where custom
MCP servers can write. Other assistants that support remote MCP servers with
OAuth may work; we have not tested them." Dat laatste volgt
`docs/DIRECTORIES.md`: alleen de MCP SDK-client is tegen de live server
getest, en Claude volgens de claims gate (21 november 2026).

## Velden die vaak gevraagd worden

| Veld | Waarde |
| --- | --- |
| Naam | Bookiz |
| Server-URL | https://boekiehouder.nl/mcp |
| Transport | streamable HTTP, OAuth |
| Website | https://boekiehouder.nl/claude/?utm_source=<plek> |
| Broncode | https://github.com/meestierolff/bookiz |
| Documentatie | https://github.com/meestierolff/bookiz#readme |
| Privacy | https://boekiehouder.nl/privacy/ |
| Support | het e-mailadres uit de footer van boekiehouder.nl |
| Categorieën | finance, productivity |
| Licentie | engine AGPL-3.0, regels MIT |
| Taal van het product | Nederlands |
| Logo | `web/assets/logo.png` |
| Deelafbeelding | `web/assets/og/claude.png` (1200 × 630) |

## Voorbeeldprompts

Uit `docs/DIRECTORIES.md`, ongewijzigd, met een Engelse vertaling voor
directories die Engels vragen:

1. "Maak een factuur voor Klant BV: tien uur advies à 85 euro."
   (Draft an invoice for Klant BV: ten hours of consulting at 85 euros.)
2. "Hier is de bon van mijn lunch met een klant, ik heb hem zelf voorgeschoten."
   (Here is the receipt for my lunch with a client; I paid it myself.)
3. "Hoe sta ik ervoor, en wat moet ik dit kwartaal aan btw betalen?"
   (How am I doing, and how much VAT do I owe this quarter?)

## Open punten vóór de Claude Connectors Directory

Uit `docs/DIRECTORIES.md`, nog steeds open:

- Anthropic noemt finance als risicovol gebruik. Bookiz verplaatst geen geld en
  dient niets in, maar of boekhouding eronder valt, is onbekend.
- Supabase biedt geen Client ID Metadata Documents, dus Claude registreert per
  koppeling een nieuwe client.

En voor elke "werkt met"-claim in een listing: koppel die assistent één keer
aan de live server en boek één bon vanaf een telefoon.
