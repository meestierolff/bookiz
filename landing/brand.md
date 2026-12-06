# Huisstijl (stap 9)

Wat er al was, blijft: donker, warm, oranje, een beetje met de hand gemaakt.
De tokens staan in `web/assets/site.css` (`:root`); dit bestand legt uit hoe
ze gebruikt worden. Bij verschil wint de CSS.

## Toon

Rustig, Nederlands, eerlijk. Korte zinnen, je en jij. Woorden van de koper
(rubriek, KOR, urencriterium, factuurtjes), geen jargon van ons. Geen em
dashes, geen woorden als "naadloos", "revolutionair", "ontgrendel",
"robuust", "baanbrekend", "next level", "game-changer", "duik in". Zeg wat
Bookiz niet doet, net zo duidelijk als wat het wel doet.

## Kleur

| Rol | Token | Waarde |
| --- | --- | --- |
| Achtergrond | `--ink` | #0d0d0d |
| Kaarten | `--card` t/m `--card-4` | #121110 tot #1d1a18 |
| Tekst | `--text`, `--text-2`, `--muted` | #f5efe9, #c9bfb6, #9a8f86 |
| Merk, accent, knop in de header | `--orange` | #fa4901 |
| Diep oranje, waarden op de regelkaart | `--deep-3` | #b83300 |
| Papier: regelkaart, factuur | `--cream` | #f4ede5 |
| Lijnen | `--line` | wit op 8% |
| "Gecheckt"-label | `--success` op 18% | groen |

Hoofdknop: wit met donkere tekst op de donkere hero (springt het meest in het
oog), oranje in de header. Eén oranje accent per kop (`.hl`), niet meer.

## Letters

| Gebruik | Font | Grootte |
| --- | --- | --- |
| H1 homepage (`.h1-claim`) | Bricolage Grotesque 700 | clamp(40px, 6,2vw, 88px), max. 15 tekens breed per regel |
| H2 secties (`.h2`) | Bricolage Grotesque 700 | clamp(38px, 5,4vw, 72px) |
| H2 in gidsen (`.prose h2`) | Bricolage Grotesque 700 | 30px |
| Lopende tekst | Geist | 15 tot 17px; hero-sub clamp(17px, 1,7vw, 21px) |
| Labels, eyebrows, bron- en datumchips | Geist Mono | 11 tot 13px, hoofdletters met letterafstand |
| Handtekening in de makerbrief | Caveat | alleen daar |

Alle fonts worden zelf gehost (`/fonts/`); geen fonts van derden (CSP).

## Ruimte en vorm

- Breedte: header 1240px, secties 1180px, hero 1100px, lopende tekst in
  gidsen smaller.
- Rondingen: knoppen en chips 999px (pil); kaarten 12 tot 24px; regelkaart
  22px; slotblok 30px.
- Schaduw: alleen een warme gloed onder de hoofdknop en de regelkaart
  (oranje, sterk vervaagd). Geen glas-effect.
- Ruimte tussen secties: ruim; de pagina ademt, de tabel mag lang zijn.

## Bewijs als onderdeel, niet als kleine letters

De bron en de datum zijn het bewijs. Ze krijgen een eigen vorm:

- **Bronchip** (`.src-chip`): donkere pil met mono-tekst, "Bron:
  belastingdienst.nl", klikbaar naar de bronpagina.
- **Gecheckt-chip** (`.checked-chip`): groene pil, "gecheckt 16 november
  2026", met een `<time>`-element.
- **Regelkaart** (`.rule-card`): papierkleur, titel in mono, waarde groot in
  diep oranje, het citaat van de Belastingdienst, dan beide chips.
- **Tabelrij** (`.cmp-table`): elke rij eindigt met bronlinks en "gelezen op
  <datum>". Bookiz-rijen hebben een oranje tint (`.is-bookiz`), zodat je ziet
  welke rijen van de maker zijn.

## Wat we vermijden

Paars-naar-blauw verloop, drie gelijke icoonkaarten op een rij, glas-effect,
stockfoto's, nep-chatschermen die echt lijken (het voorbeeldgesprek heet
"Voorbeeld: een nagespeeld gesprek"), tellers die op gebruik lijken, logo's van
klanten, sterren.

## Deelafbeeldingen

1200 × 630, donker met oranje gloed rechtsboven, Bookiz-merk linksboven,
kicker in oranje hoofdletters, de H1 van de pagina, één zin, en
"boekiehouder.nl" in oranje. Geen prijzen (die verouderen). Sjabloon:
`og-template.html`.

## Claude

Het Claude-logo staat alleen in het voorbeeldgesprek, waar we de koppeling
laten zien. Volg bij twijfel de merkregels van Anthropic, of vraag het Mees.
