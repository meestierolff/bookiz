# Homepage: tekst (stap 7) en ontwerpkeuzes (stap 10)

Zoals gebouwd op 5 december 2026 uit `web/landing.ts`. Bedragen in
`{accolades}` komen uit data: `{cloud}` = `site.json` cloud.price_year_excl
(€ 99), `{cloudIncl}` = € 119,79, `{proef}` = cloud.trial_days (30),
`{kor}` = `rules` kor_omzetgrens (€ 20.000), `{q4}` = DEADLINES.q4 ("31
januari"), `{jaar}` = 2026. Tabelbedragen komen uit `web/competitors.json`.

## Hero (#top)

- Seizoensregel (nov, dec): "Overstappen per 1 januari? Zo doe je dat »"
  (naar /overstappen/). In januari: de btw-aangifte Q4.
- Eyebrow: "Voor eenmanszaken met weinig facturen"
- H1: "Boekhouden voor die paar factuurtjes. In de chat die je al open hebt."
- Sub: "Zeg tegen Claude wat er gebeurde. Bookiz maakt de factuur, boekt de bon
  en zet je btw-aangifte per rubriek klaar, elke regel met de bron van de
  Belastingdienst. {cloud} per jaar, of gratis als je het zelf host."
- Knop: "Start {proef} dagen gratis »" (naar /app)
- Risico: "Geen betaalgegevens nodig. Werkt met Claude, ook met het gratis
  abonnement."
- Links: "Bekijk een voorbeeld" (naar #live) · "of host het zelf, gratis"
  (GitHub)
- Bewijsstrook, elk item een link:
  - "Belastingregels {jaar} met bron · elke nacht gecontroleerd" → /belastingregels-2026/
  - "Open source · op GitHub" → GitHub
  - "Werkt met Claude · ook het gratis abonnement" → /claude/
  - "Versie 0.1 · gemaakt door Mees, eenmanszaak in Amsterdam" → #founder

## Voorbeeld (#live)

- Label: "Voorbeeld: een nagespeeld gesprek"
- Tabs: "01 Bonnetje", "02 Factuur", "03 Btw-aangifte"
- Onderschrift: "Nagespeeld met voorbeeldbedragen, geen echte klant. Je
  assistent schrijft de zinnen; de bedragen en de belastingregels komen uit
  Bookiz."
- Het gesprek staat in `web/landing-data.ts`; btw-tarief, het aftrekbare deel
  van zakelijke lunches en de Q4-datum komen uit `/rules`.

## Pijn (#pijn)

- Eyebrow: "Herken je dit?"
- H2: "Je bent ondernemer. Geen boekhouder."
- Lead: "Je administratie is een handvol facturen, een stapel bonnetjes en een
  paar btw-aangiftes per jaar. Toch voelt het elke keer als een berg."
- Vier kaarten:
  - "Waarom betaal ik hier elke maand voor?" Boekhoudpakketten zijn gebouwd en
    geprijsd voor bedrijven tien keer zo groot. Bankkoppelingen, voorraad,
    salarissen: jij gebruikt er niets van.
  - "Welke rubriek was dit ook alweer?" Elke aangifte die knoop in je maag.
    Klopt het wel? Mis ik iets? Zijn dit de bedragen van dit jaar?
  - "Dat bonnetje zit ergens in mijn jaszak." Bonnen in je mail, je tas en je
    camerarol. En je moet ze zeven jaar kunnen laten zien.
  - "Ik betaal wel iemand om ernaar te kijken." Elk voorjaar een paar honderd
    euro, omdat je je eigen cijfers niet meer vertrouwt.
- Eyebrow: "Met opzet klein"
- H2: "Je zegt wat er gebeurde. Bookiz regelt de rest."
- Lead: "Geen nieuwe app. Geen nieuwe gewoonte. Eén zin in de chat die je toch
  al open hebt."
- Tabel Zonder Bookiz / Met Bookiz: Bonnetjes, Facturen, Btw-aangifte,
  Jaarafsluiting, Kosten ("{cloud} per jaar als wij het hosten. Geen kosten per
  factuur." en "of gratis zelf hosten").

## Toekomst (#straks)

- Eyebrow: "Hoe het straks gaat"
- H2: "Volgende {q4} ziet er zo uit"
- "Je opent Claude en vraagt: “Hoe sta ik ervoor?” Je krijgt per rubriek een
  bedrag in hele euro’s, met de bonnen en facturen erachter. Je neemt de
  getallen over in Mijn Belastingdienst Zakelijk. Klaar."

(De prompt zei "vier getallen". Dat hangt af van je aangifte, dus staat er
"de getallen".)

## Zo begin je (#zo-werkt-het)

1. "Maak een account" · Je logt in met een code per mail. Geen wachtwoord,
   geen betaalgegevens.
2. "Koppel Bookiz aan Claude" · Je plakt één adres in Claude bij Connectors.
   Op het gratis abonnement mag dat één keer, en dat is genoeg. "Hoe dat gaat"
   → /claude/
3. "Zeg wat er gebeurde" · “Factuur voor Klant BV, tien uur à 85 euro.” “Hier
   is de bon van de lunch.” Bookiz doet de rest.

## Wat je krijgt (#wat-je-krijgt)

- H2: "Alles wat een eenmanszaak nodig heeft. Niets meer."
- FACTUREN · "Een factuur in één zin" · Alle wettelijke velden, doorlopende
  nummers, pdf en e-mail. Een definitieve factuur wordt nooit aangepast, alleen
  gecrediteerd. Terugkerende facturen staan op hun datum als concept klaar.
  (Factuurnabootsing van "Studio Voorbeeld", gelabeld "voorbeeld".)
- BTW-AANGIFTE · "Per rubriek. Overnemen en klaar." · In hele euro’s, met de
  stukken achter elk getal. Indienen doe je zelf. (Voorbeeldbedragen per
  rubriek.)
- KOR · "De grens van {kor} in het oog" · Zit je in de
  kleineondernemersregeling, dan maakt Bookiz facturen zonder btw en telt je
  omzet tegen de grens. De factuur die eroverheen zou gaan, weigert Bookiz.
- BONNEN · "Het origineel in je eigen mailbox" · Claude leest de foto en boekt
  de bon. Het origineel upload je één keer via een link; Bookiz stuurt het naar
  je mailbox en bewaart alleen een controlegetal. Zeven jaar bewaarplicht,
  zonder schoenendoos.
- JAAROVERZICHT · "Weten wat je opzij moet zetten" · Winst,
  zelfstandigenaftrek, startersaftrek, MKB-winstvrijstelling en wat je opzij
  moet zetten voor inkomstenbelasting en Zvw.
- JE GEGEVENS · "Een heel jaar als één bestand" · Exporteer een heel jaar
  wanneer je wilt, plus een Excel per jaar met Inkomsten en Uitgaven voor je
  boekhouder. Weg willen kan altijd.
- OVERSTAPPEN · "Per 1 januari of per kwartaal" · Je oude jaren bewaar je als
  export, je nieuwe jaar begint schoon. "Zo stap je over" → /overstappen/.
  "Kom je van Moneybird? Lees hoe je Moneybird opzegt zonder je administratie
  kwijt te raken" → /overstappen/moneybird/.

## Vergelijken (#vergelijken)

- Eyebrow: "Eerlijk vergeleken"
- H2: "Wat kost een boekhoudprogramma per jaar, als je weinig factureert?"
- Eerste zin, uit de tabel berekend: "Voor een zzp’er met een paar facturen per
  maand kost een boekhoudprogramma in deze vergelijking tussen € 0 en € 239,40
  per jaar, bij de laagste reguliere prijs. Bookiz Cloud kost {cloud} per
  jaar. Het verschil zit in wat erbij zit: bankkoppeling, direct indienen en
  limieten."
- Tabel: Pakket · Prijs per jaar (btw zoals vermeld) · Btw-aangifte ·
  Bankkoppeling · Zelf indienen of direct versturen · Limiet · Beste voor ·
  Bron en datum. Rijen: Bookiz Cloud, Bookiz zelf hosten, Moneybird Compact,
  Moneybird Start, e-Boekhouden.nl ZZP, MoneyMonk Basis, Rompslomp Puur
  Factuur, Jortt ZZP.
- Onder de tabel, uit de tabel berekend: "Wil je een bankkoppeling? Dan passen
  MoneyMonk Basis en e-Boekhouden.nl ZZP beter: dat zijn in deze tabel de
  goedkoopste met een bankkoppeling. Wil je je btw-aangifte ook direct vanuit
  het pakket versturen, kijk dan naar e-Boekhouden.nl ZZP en Jortt ZZP. Bookiz
  is voor wie liever in Claude werkt en elke regel wil kunnen nalezen."
- Links: "Alle pakketten naast elkaar, met uitleg per pakket" → /vergelijken/ ·
  "Wat kost Moneybird in 2026?" → /moneybird-kosten/

## Vertrouwen (#regels)

- Eyebrow: "Waarom je de cijfers kunt vertrouwen"
- H2: "De AI rekent niet"
- "Claude leest je bon en geeft de feiten door: wie, wat, hoeveel, welke datum.
  Een vaste rekenmotor past de belastingregels toe. Zelfde invoer, zelfde
  boeken. Elke regel staat in een openbaar bestand, met de zin van de
  Belastingdienst waar hij vandaan komt, en die bronnen worden elke nacht
  gecontroleerd."
- Regelkaart: "Omzetgrens kleineondernemersregeling (KOR) per kalenderjaar ·
  {kor}", het citaat, "Bron: belastingdienst.nl", "gecheckt 16 november 2026",
  "alle 21 regels van 2026".

## Maker (#founder)

- H2: "Een briefje van de maker"
- "Ik heb zelf een eenmanszaak. Mijn hele administratie is een handvol facturen
  en een stapel bonnetjes, en toch betaalde ik elke maand voor een pakket vol
  knoppen die ik nooit aanraakte. Dus bouwde ik Bookiz: met opzet klein, in de
  assistent die je al gebruikt, met elke belastingregel open op GitHub."
- "Bookiz is versie 0.1. Er zijn nog geen klanten; jij bent een van de
  eersten. Vind je een fout getal? Dat is het waardevolste issue dat je kunt
  openen."
- Niet opgenomen tot Mees het bevestigt: "Ik lees elke aanmelding zelf."
- Alt-tekst foto: "Mees Tierolff"

## Voor wie (#voorwie)

- H2: "Voor wie is Bookiz?"
- "Zzp’ers met weinig facturen" · Een eenmanszaak in diensten, een handvol
  facturen per maand. Vaak naast een baan of net begonnen.
- "Wie al met Claude werkt" · Je hebt Claude toch al open. Nu doet die ook je
  administratie, zonder dat je een nieuwe app leert. Het gratis abonnement is
  genoeg.
- "Wie zijn gegevens wil meenemen" · Open source. Exporteer een heel jaar als
  één bestand, of host het zelf op je eigen computer. Je zit nergens aan vast.
- Niet voor jou: "Niet voor jou als je een bv hebt, met het kasstelsel of de
  margeregeling werkt, of goederen over de grens verkoopt. Ook niet als je een
  bankkoppeling wilt of liever niet met een AI-assistent werkt: kies dan
  MoneyMonk Basis of e-Boekhouden.nl ZZP." (De twee namen komen uit de tabel:
  de goedkoopste met bankkoppeling.)

## Prijzen (#prijzen)

- H2: "Eén prijs. Geen kosten per factuur."
- Kaart: "Bookiz Cloud" · "NU OPEN" · "{cloud} /jaar excl. btw" · "{cloudIncl}
  inclusief btw. Eerste {proef} dagen gratis, zonder betaalgegevens." · knop
  "Start {proef} dagen gratis »" · "Of neem meteen een jaar" · Wij hosten en
  houden het bij · Je assistent logt in met je e-mailadres · Bonnen uploaden
  vanaf je telefoon · Een heel jaar exporteren als één bestand ·
  Belastingregels {jaar}, met bron
- "Liever zelf hosten? Alles uit de repository, gratis, op je eigen computer.
  Naar GitHub."
- Done For You (wachtlijst tot Mees kiest): H3 "Liever dat een boekhouder je
  aangiftes indient?" · "Done For You komt eraan: € 399 per jaar excl. btw voor
  de eerste 50, daarna € 499. Het start zodra de samenwerking met een
  zelfstandige boekhouder rond is. Zet je op de lijst." (mailto)

## Veelgestelde vragen (#faq)

Dezelfde negen vragen staan in de FAQPage-JSON-LD.

1. **Verzint een AI dan mijn boekhouding?** Nee. Je assistent leest het
   bonnetje en geeft de feiten door: wie, wat, hoeveel, welke datum. Een vaste
   rekenmotor past de belastingregels toe. Zelfde invoer, zelfde boeken. Er zit
   geen AI in Bookiz zelf.
2. **Welke assistent heb ik nodig?** Claude, op elk abonnement. Op het gratis
   abonnement mag je één eigen connector toevoegen, en dat is genoeg voor
   Bookiz. ChatGPT kan een eigen MCP-server met schrijfrechten alleen gebruiken
   op Business, Enterprise en Edu.
3. **Doet Bookiz mijn aangifte bij de Belastingdienst?** Nee. Bookiz rekent,
   jij dient in. Je krijgt je btw-aangifte per rubriek, in hele euro’s, met de
   bonnen en facturen achter elk getal. Die neem je over in Mijn
   Belastingdienst Zakelijk.
4. **e-Boekhouden.nl ZZP kost € 119,40 per jaar en heeft een bankkoppeling.
   Waarom Bookiz?** Klopt: e-Boekhouden.nl ZZP kost € 119,40 per jaar, € 20,40
   meer dan Bookiz Cloud, en heeft een bankkoppeling en direct indienen. Het
   vermeldt op de prijspagina niet of dat bedrag inclusief of exclusief btw is.
   Wil je een bankkoppeling, kies dan e-Boekhouden.nl ZZP. Bookiz is voor wie
   liever in Claude werkt en elke regel wil kunnen nalezen.
5. **Jortt kan toch ook met Claude praten?** Ja, vanaf jortt MKB: € 27,95 per
   maand bij jaarbetaling, € 335,40 per jaar exclusief btw. Bookiz is gebouwd
   voor weinig facturen en kost {cloud} per jaar exclusief btw.
6. **Kan ik overstappen van Moneybird?** Overstappen kan per 1 januari of per
   kwartaal. Je oude jaren bewaar je als export. Hoe het werkt, staat op
   boekiehouder.nl/overstappen/moneybird/.
7. **Wat als Bookiz stopt? Het is versie 0.1.** Je kunt altijd een heel jaar
   exporteren als één bestand, en een Excel per jaar voor je boekhouder. De
   code is open source, dus zelf hosten blijft mogelijk, ook als de gehoste
   versie zou stoppen.
8. **Als iets gratis is, ben jij dan het product?** De code is open en zelf
   hosten is gratis. Het verdienmodel is Bookiz Cloud, {cloud} per jaar. Je
   bonnen bewaart Bookiz niet: het origineel gaat naar je eigen mailbox.
9. **Waar staan mijn gegevens?** Bij zelf hosten op je eigen computer, in
   ~/.bookiz. Bij Cloud in een eigen, afgeschermd databaseschema in de Europese
   Unie. Je kunt altijd een heel jaar exporteren als één bestand.

## Slot

- H2: "Klaar met die knoop in je maag?"
- "Je eerste factuur is één zin verwijderd."
- Knop: "Start {proef} dagen gratis »" · link "of host het zelf, gratis"

---

# Drie versies per blok (stap 10)

Per blok drie richtingen, de gekozen versie met één regel reden. De andere
twee blijven hier staan voor Mees.

## Hero

| Versie | Wat | Gekozen? |
| --- | --- | --- |
| 1 | Gecentreerde kop, sub, één witte knop met de risicoregel eronder, links, bewijsstrook. Donker vlak met oranje gloed, zoals de huidige huisstijl. | **Ja.** Op 375 px staan knop, risicoregel en links boven de vouw (onderkant op 590, 641 en 674 px van 812); de huisstijl blijft herkenbaar. |
| 2 | Kop links, het nagespeelde gesprek rechts ernaast. | Nee: op mobiel duwt het gesprek de knop onder de vouw, en het gesprek is een voorbeeld, geen bewijs. |
| 3 | Kop met de jaarprijs als grote zin ("€ 99 per jaar. Geen kosten per factuur.") en de tabel er direct onder. | Nee: dat is hero B, en die past bij wie al aan het vergelijken is (/moneybird-kosten/), niet bij een eerste bezoek. |

## Voorbeeld (demo)

| Versie | Wat | Gekozen? |
| --- | --- | --- |
| 1 | Het nagespeelde gesprek met drie tabs en een grootboekje ernaast, gelabeld "Voorbeeld: een nagespeeld gesprek". | **Ja**, tot de video er is: werkt zonder JavaScript (eerste stand is HTML) en zegt eerlijk wat het is. |
| 2 | Echte schermopname van 60 tot 90 seconden, met datum. | Zodra Mees hem opneemt. Komt dan naast versie 1. |
| 3 | Drie stilstaande schermafdrukken (bon, factuur, btw). | Nee: er bestaan nog geen echte schermen om af te drukken zonder privégegevens. |

## Vergelijkingstabel

| Versie | Wat | Gekozen? |
| --- | --- | --- |
| 1 | Volledige tabel met acht kolommen; op mobiel wordt elke rij een kaart met labels. | **Ja**: zelfde kolommen op elke pagina (regel van Illyism), en AI-assistenten lezen tabellen. |
| 2 | Alleen prijs per jaar en "beste voor", de rest achter een uitklapper. | Nee: de nadelen van Bookiz (geen bankkoppeling, zelf indienen) verdwijnen dan uit beeld. |
| 3 | Kaarten per pakket naast elkaar. | Nee: lastig te vergelijken op één kenmerk, en niet citeerbaar als tabel. |

## Vertrouwen ("De AI rekent niet")

| Versie | Wat | Gekozen? |
| --- | --- | --- |
| 1 | Tekst plus één echte regel als kaart: waarde, citaat, bronlink, "gecheckt"-label. | **Ja**: het bewijs is de regel zelf, niet een bewering erover. |
| 2 | Schema "Claude → feiten → rekenmotor → boeking". | Nee: een schema bewijst niets, de regel wel. |
| 3 | Lijst van alle 21 regels. | Nee: te lang voor de homepage; staat op /belastingregels-2026/. |

## Prijzen

| Versie | Wat | Gekozen? |
| --- | --- | --- |
| 1 | Eén kaart (Cloud), zelf hosten als zin met link, Done For You als klein blok met startvoorwaarde. | **Ja**: één aanbod, één knop (Postma). |
| 2 | Twee kaarten: Cloud en zelf hosten. | Nee: zelf hosten is voor een kleine groep (persona D) en haalt de keuze uit balans. |
| 3 | Drie kaarten zoals voorheen, met Done For You in het midden. | Nee: een dienst die nog niet gestart is, hoort niet midden in de beslissing. |
