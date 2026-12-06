# Concurrenten (Postma stap 3)

De prijzen staan in `web/competitors.json`: per pakket de bron, de datum en
`null` waar de bron zwijgt ("niet vermeld" op de site). Alle tabellen op de
site komen uit dat bestand, met dezelfde kolommen. Bij verschil tussen dit
bestand en het JSON-bestand wint het JSON-bestand.

## Prijzen, gelezen op 5 december 2026

Bedragen zoals de aanbieder ze vermeldt. "Per jaar" is 12 keer de maandprijs
bij jaarbetaling, of bij maandbetaling als er geen jaarprijs is.

| Pakket | Per maand bij jaarbetaling / maandbetaling | Per jaar | Btw vermeld | Btw-aangifte | Direct versturen | Bankkoppeling | Limiet | Aanbieding | Bron |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Moneybird Compact | € 3 / € 4 | € 36 / € 48 | niet vermeld | nee, alleen een btw-overzicht | nee | nee | 1 verkoopfactuur per maand | 60 dagen gratis proberen | https://www.moneybird.nl/prijzen/ |
| Moneybird Start | € 15 / € 18 | € 180 / € 216 | niet vermeld | ja | ja | nee (20 banktransacties per maand, handmatig importeren) | 200 verkoopfacturen en 20 verwerkte banktransacties per maand | 60 dagen gratis proberen | idem |
| Moneybird Groei | € 29 / € 35 | € 348 / € 420 | niet vermeld | ja | ja | ja | 500 verkoopfacturen en 50 banktransacties per maand | 60 dagen gratis proberen | idem |
| Moneybird Compleet | € 41 / € 49 | € 492 / € 588 | niet vermeld | ja | ja | ja | 1000 verkoopfacturen per maand | 60 dagen gratis proberen | idem |
| e-Boekhouden.nl ZZP | - / € 9,95 | € 119,40 | niet vermeld | ja | ja (bron: /functies/btw-aangifte) | ja, automatisch | 240 boekingen per boekjaar | Nieuwe klanten: 12 maanden 50% korting. Starters: 15 maanden gratis na inschrijving bij de KvK | https://www.e-boekhouden.nl/prijzen |
| MoneyMonk Basis | - / € 9 | € 108 | excl. btw | ja (bron: homepage) | niet vermeld | ja, PSD2 | tot € 20.000 omzet per jaar en 20 bankboekingen per maand | Starters: 15 maanden gratis, tot € 50.000 omzet | https://www.moneymonk.nl/prijzen |
| Rompslomp Puur Factuur | - / € 8,95 | € 107,40 | excl. btw | ja | ja | nee | 8 facturen en 5 uitgaven per maand | geen | https://rompslomp.nl/tarieven |
| Jortt ZZP | € 19,95 / € 21,95 | € 239,40 / € 263,40 | excl. btw | ja | ja | ja, één bank | niet vermeld | 30 dagen gratis, dan 3 maanden € 9,95 per maand | https://www.jortt.nl/prijs/ |
| Jortt MKB | € 27,95 / € 29,95 | € 335,40 / € 359,40 | excl. btw | ja | ja | ja, onbeperkt | niet vermeld | idem | idem; MCP-koppeling vanaf dit pakket |

Niet in de tabel: Gekko en Tellow (prijzen alleen uit AI-antwoorden, niet zelf
gecheckt), MoneyMonk Pro en Ultra (passen niet bij weinig facturen), Rompslomp
Starter (€ 1,50 per factuur, 29 november; niet opnieuw gelezen).

## Wat veranderde sinds het onderzoek van 29 november

- e-Boekhouden: nieuwe aanbieding "Nieuwe klanten: 12 maanden 50% korting".
- MoneyMonk Pro: € 15 per maand de eerste 3 maanden, daarna € 32,50 (was
  € 15). Basis is gelijk gebleven.
- Moneybird, Rompslomp, Jortt: geen prijsverschil gevonden.

## "Beste voor" per pakket

Letterlijk zoals in de tabellen; AI-assistenten nemen deze zinnen over.

| Pakket | Beste voor |
| --- | --- |
| Bookiz Cloud | Beste als je weinig facturen hebt, al met Claude werkt en elke regel wilt kunnen nalezen. |
| Bookiz, zelf hosten | Beste als je je gegevens op je eigen computer wilt houden en het zelf kunt installeren. |
| Moneybird Compact | Beste als archief van je oude jaren, of als je één factuur per maand stuurt en geen btw-aangifte doet. |
| Moneybird Start | Beste als je in één pakket wilt factureren en je btw-aangifte direct wilt versturen, zonder bankkoppeling. |
| e-Boekhouden.nl ZZP | Beste als je een bankkoppeling en direct indienen wilt voor weinig geld, en onder 240 boekingen per jaar blijft. |
| MoneyMonk Basis | Beste als je een bankkoppeling wilt en onder € 20.000 omzet per jaar blijft. |
| Rompslomp Puur Factuur | Beste als je vooral factureert, tot 8 facturen per maand, en je btw-aangifte direct wilt versturen. |
| Jortt ZZP | Beste als je wilt dat de software je bank automatisch boekt. |
| Jortt MKB | Beste als je bank automatisch geboekt wilt hebben en je boekhouding via MCP aan je eigen AI-assistent wilt koppelen. |

## Hun belofte en reputatie (29 november 2026, rapport sectie 7)

| Aanbieder | Hero | Trustpilot | Wat kopers prijzen | Waar ze over klagen |
| --- | --- | --- | --- | --- |
| Moneybird | "Boekhoudsoftware die slim voor je werkt." | 2,3 (263 reviews, 34% één ster) | gemak, groot ecosysteem, eigen MCP-koppeling | prijsverhogingen, functies naar duurdere pakketten, klantenservice slecht bereikbaar |
| e-Boekhouden.nl | "Slim geautomatiseerd boekhouden en factureren"; "Erkend door de Belastingdienst" | 4,5 (ca. 2.000) | niet opgehaald | limieten op het kleinste pakket |
| Jortt | "Stop met boekhouden! Start met jortt"; "Zeg het. De AI Boekhoudbot doet het." | 4,7 (245, 84% vijf sterren) | geduldige support, Boekhoudbot | mobiele app, mails na uitschrijven |
| MoneyMonk | "Online boekhoudprogramma voor zzp'ers" | 4,8 (ca. 1.000) | niet opgehaald | niet opgehaald |
| Rompslomp | "Sterker ondernemen door zorgeloos boekhouden" | 3,1 (118, 42% één ster) | eenvoud | "extreme" prijsverhogingen, strengere limieten |

Trustpilot meldt bij Moneybird, Jortt en Rompslomp dat ze "niet recentelijk"
reviews uitnodigden; de reviews zijn mogelijk niet representatief.

## Wat Bookiz eerlijk kan zeggen, en wat het moet toegeven

Kan zeggen: gebouwd voor weinig facturen, geen uitgekleed groot pakket; elke
regel met bron en citaat, open op GitHub; de assistent die je al gebruikt,
geen nieuwe app; één prijs per jaar, geen kosten per factuur; een heel jaar
mee als één bestand; zelf hosten is gratis.

Moet toegeven: geen bankkoppeling, niet direct indienen, geen supportteam,
versie 0.1, werkt alleen met Claude (of ChatGPT Business en hoger). Jortt MKB
koppelt ook aan een eigen AI-assistent: "AI" alleen is geen verschil meer.
