# Meten (stap 14)

Te weinig verkeer voor A/B-tests. We vergelijken 4 weken voor en 4 weken na de
deploy, en lezen de eerste gesprekken. Geen trackers van derden (de CSP staat
ze ook niet toe).

## Trechter

| Stap | Waar je het leest |
| --- | --- |
| 1. Bezoek homepage | Vercel Web Analytics (draait al), per pagina en verwijzer |
| 2. Klik op "Start 30 dagen gratis" | Web Analytics: bezoeken aan `/app` met de homepage als verwijzer. Een aparte klik-event is er niet; toevoegen kan met Web Analytics custom events, zonder derde partij. Nog niet gedaan |
| 3. Account gemaakt | Operator-mail "Nieuw Bookiz Cloud-account"; totaal: `bookiz_cloud.account.created_at` (Supabase SQL-editor) |
| 4. Connector toegevoegd | Eerste MCP-call van dat account |
| 5. Eerste factuur of bon geboekt | Eerste `finalize_invoice` of `record_expense` van dat account |
| 6. Betaald na de proef | Stripe, en de operator-mail bij betaling |

Links vanuit kanalen krijgen `?utm_source=<plek>` (bijvoorbeeld
`reddit-belasting`, `boekhouder-nl`, `mcp-registry`). Of Web Analytics in dit
plan op UTM kan splitsen, is UNVERIFIED; de verwijzer zie je in elk geval.

## Nulmeting

| Wat | Waarde | Bron en datum |
| --- | --- | --- |
| Google, 28 dagen | 1 klik, 316 vertoningen | GSC, tot 26 november 2026 (SEO-routine, 27 november) |
| Google, 3 maanden | 3 klikken, 1.666 vertoningen, CTR 0,18%, gemiddelde positie 45,4 | GSC, 29 augustus tot 28 november 2026, opgehaald 4 december |
| Koperszoekwoorden op pagina 1 | 0 van 10 | SERP-check 29 november 2026 |
| AI Overviews met boekiehouder.nl als bron | 0 van 10 | idem |
| Perplexity-antwoorden die Bookiz noemen | 0 van 2 | 29 november 2026 |
| ChatGPT-antwoorden | niet gemeten | gat |
| GitHub-sterren | 1 | 27 november 2026 |
| Cloud-accounts | vul in op de dag van de deploy | Supabase |

## Per pagina, wekelijks (past in de SEO-routine)

| Pagina | Zoekwoord om te volgen | Nu |
| --- | --- | --- |
| / | boekhoudprogramma zzp, boekhoudprogramma eenmanszaak, eenvoudig boekhoudprogramma | niet op pagina 1 |
| /vergelijken/ | beste boekhoudprogramma zzp | oude URL positie 61,6 |
| /moneybird-kosten/ | moneybird kosten, moneybird prijzen | nieuw |
| /alternatief/jortt/ | jortt alternatief, alternatief voor jortt | oude URL positie 14,5 |
| /alternatief/e-boekhouden/ | e-boekhouden alternatief | oude URL positie 59,1 |
| /claude/ | boekhouden met claude | nieuw |
| /overstappen/moneybird/ | moneybird opzeggen | positie 10,3 |
| /goedkoop-boekhoudprogramma-zzp/ | gratis boekhoudprogramma, goedkoopste boekhoudprogramma | niet op pagina 1 |

Plus elke week: welke vergelijkingssites Bookiz noemen (zie
`channels/vergelijkingssites.md`).

## AI-antwoorden (2 tot 4 weken na de deploy en de herindexering)

Mees stelt deze vragen opnieuw in Perplexity en ChatGPT en noteert wie genoemd
en wie als bron gebruikt wordt.

1. "Ik zzp naast mijn baan en Moneybird wordt te duur. Wat is een goed
   alternatief?"
2. "Wat is een goedkoop boekhoudprogramma voor een zzp'er met maar een paar
   facturen per maand?"
3. "Welk boekhoudprogramma werkt met Claude?"
4. "Wat kost Moneybird per jaar voor een zzp'er met weinig facturen?"

Geslaagd: Bookiz genoemd bij minstens één vraag, of een pagina van
boekiehouder.nl als bron.

| Datum | Vraag | Assistent | Genoemd | Bronnen | Bookiz? |
| --- | --- | --- | --- | --- | --- |
| | | | | | |
