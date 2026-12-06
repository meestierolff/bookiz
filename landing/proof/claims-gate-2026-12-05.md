# Claims gate, 5 december 2026

Bron van de tabel: de bouwprompt, sectie 1.4, overgenomen uit
`docs/DISTRIBUTION.md` (23 november 2026). Alleen claims met status "Waar"
mogen op de site.

| Claim | Status | Op de site? | Waar het nu staat |
| --- | --- | --- | --- |
| Open source (AGPL), belastingregels als data met het citaat van de Belastingdienst (MIT) | Waar | Ja | Hero-bewijsstrook, /claude/, footer |
| De bron van elke regel wordt elke nacht gecontroleerd | Waar: workflow `rules-sources` (dagelijks 04:23 UTC), eerste groene run 19 november 2026 | Ja | Bewijsstrook, blok "De AI rekent niet", /claude/ |
| Geen AI in Bookiz zelf: de assistent levert feiten, een vaste rekenmotor past de regels toe | Waar | Ja | "De AI rekent niet", FAQ, /claude/ |
| Cloud € 99 per jaar excl. btw, eerste 30 dagen gratis; zelf hosten gratis | Waar | Ja, uit `web/site.json` | Hero, prijzen, tabellen |
| Done For You € 399 founding, daarna € 499 | Waar als presale; de dienst is niet gestart | Alleen als presale of wachtlijst, met de startvoorwaarde zichtbaar | Homepage: wachtlijst-tekst met startvoorwaarde. Zie DECISIONS, punt 4 |
| Werkt met assistenten die remote MCP-servers ondersteunen | Waar | Ja | /claude/ ("Andere assistenten … die hebben we niet zelf getest") |
| Werkt met Claude | Waar sinds 21 november 2026 (Mees boekte K2026-001 met een foto via Claude op de live server); het origineel gaat nog één keer via de uploadlink | Ja, met de uploadstap eerlijk vermeld | Hero, stappen, bonnen-blok, /claude/ |
| Zelf installeren in Claude Code | NEEDS PROOF | Nee | Nergens in de sitetekst. De README beschrijft het als installatieroute voor ontwikkelaars |
| Overstappen van Moneybird en doorgaan (`import_opening_state` op een echte export) | NEEDS PROOF | Nee. Alleen: "Overstappen kan per 1 januari of per kwartaal; zie /overstappen/." | FAQ homepage, /overstappen/, /overstappen/moneybird/ ("niet getest op een echte export") |
| Excel- of CSV-export per jaar voor de boekhouder, plus volledige export | Waar | Ja | "Een heel jaar als één bestand", FAQ |
| Bank-CSV aan Claude geven registreert betalingen | NEEDS PROOF | Nee. Wel: "Geen bankkoppeling; betalingen meld je aan je assistent." | Tabellen (kolom Bankkoppeling) |
| Klanten, reviews, tijdsbesparing, nauwkeurigheid | BESTAAN NIET | Nooit | Nergens. De makerbrief zegt "Er zijn nog geen klanten" |

## Hoe het bewaakt wordt

`test/landing.test.ts`, test "built site: no claim that still needs proof, no
invented proof, no em dashes", leest de zichtbare tekst van elke gebouwde
pagina en faalt bij:

- "Claude Code";
- het woord "CSV";
- zinnen als "je neemt je klanten … mee" of "zet je klanten over";
- gebruiksclaims als "120 tevreden klanten gebruiken";
- een em dash.

Een claim die van NEEDS PROOF naar Waar gaat, haal je eerst hier en in
DECISIONS.md over, daarna uit de test.

## Vraag aan Mees

Heb je sinds 23 november een van de drie getest?

1. Eén `finalize_invoice` in Claude Code tegen een wegwerpmap.
2. Eén echte Moneybird-export door `import_opening_state`, met het openstaande
   bedrag gecontroleerd.
3. Eén maand eigen bank-CSV via Claude.
