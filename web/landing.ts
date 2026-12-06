import { bankAndFilingAdvice, comparisonTable, rangeSentence, type Row } from './compare.ts';
import { DEMO_ASSISTANT, type DemoFacts, demoInvoice, type LedgerRow, ledgerStart, type Scenario, scenarios, type Step } from './landing-data.ts';

/**
 * The landing page. Copy and order follow landing/pages/home/copy.md (the
 * Postma rebuild of December 2026). Everything renders as static HTML first;
 * /site.js only replays the example conversation. Prices come from site.json,
 * tax figures from /rules, competitor figures from competitors.json: nothing
 * on this page is typed in by hand.
 */
export type LandingInput = {
  esc: (value: string) => string;
  euro: (amount: number) => string;
  repoUrl: string;
  contactEmail: string;
  cloud: { open: boolean; priceYear: number; priceYearIncl: number; trialDays: number };
  dfy: { price: number; founding: number; seats: number; open: boolean };
  rulesYear: number;
  rulesCount: number;
  rulesCheckedOn: string;
  korLimit: number;
  /** One real rule, shown whole as proof that the numbers have a source. */
  showcase: { key: string; title: string; value: string; quote: string; source: string };
  q4Deadline: string;
  /** btw_tarief_hoog and beperkt_aftrekbaar_pct from /rules, for the example invoice and conversation. */
  vatHigh: number;
  deductiblePct: number;
  comparison: Row[];
  /** Figures some FAQ answers need, taken from the same rows as the table. */
  eboekhouden: Row;
  jorttMcp: { name: string; year: number; monthOnYear: number };
  /** In November and December the page points to switching per 1 January; in January to the Q4 return. */
  season: 'switch' | 'q4' | null;
};

const dutchDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });

export function mailto(address: string, subject: string): string {
  return `mailto:${address}?subject=${encodeURIComponent(subject)}`;
}

function stepHtml(step: Step, esc: LandingInput['esc']): string {
  if (step.t === 'user') {
    const attach = step.attach
      ? `<div class="attach"><span class="attach-thumb"></span><span><span>${esc(step.attach)}</span><small>foto · 1,2 MB</small></span></div>`
      : '';
    return `<div class="msg msg-user">${attach}<div class="bubble-user">${esc(step.text)}</div></div>`;
  }
  if (step.t === 'tool') {
    return `<div class="msg msg-tool"><span class="spinner"></span><span class="check">✓</span><span>bookiz.${esc(step.text)}</span><span class="detail">${esc(step.detail)}</span></div>`;
  }
  return `<div class="msg msg-bot"><span class="tile"><img src="${DEMO_ASSISTANT.logo}" alt=""></span><div class="bubble-bot">${esc(step.text)}</div></div>`;
}

function ledgerHtml(row: LedgerRow, esc: LandingInput['esc']): string {
  return `<div class="lrow tone-${row.tone}"><span class="licon">${esc(row.icon)}</span><span class="lmain"><strong>${esc(row.label)}</strong><small>${esc(row.code)}</small></span><span class="lamount">${esc(row.amount)}</span></div>`;
}

/** The questions people actually asked (landing/research/icp.md), answered only with what is true today. */
export function landingFaq(input: LandingInput): [string, string][] {
  const euro = input.euro;
  const eb = input.eboekhouden;
  const difference = Math.round((eb.year - input.cloud.priceYear) * 100) / 100;
  return [
    [
      'Verzint een AI dan mijn boekhouding?',
      'Nee. Je assistent leest het bonnetje en geeft de feiten door: wie, wat, hoeveel, welke datum. Een vaste rekenmotor past de belastingregels toe. Zelfde invoer, zelfde boeken. Er zit geen AI in Bookiz zelf.',
    ],
    [
      'Welke assistent heb ik nodig?',
      'Claude, op elk abonnement. Op het gratis abonnement mag je één eigen connector toevoegen, en dat is genoeg voor Bookiz. ChatGPT kan een eigen MCP-server met schrijfrechten alleen gebruiken op Business, Enterprise en Edu.',
    ],
    [
      'Doet Bookiz mijn aangifte bij de Belastingdienst?',
      'Nee. Bookiz rekent, jij dient in. Je krijgt je btw-aangifte per rubriek, in hele euro’s, met de bonnen en facturen achter elk getal. Die neem je over in Mijn Belastingdienst Zakelijk.',
    ],
    [
      `${eb.name} kost ${euro(eb.year)} per jaar en heeft een bankkoppeling. Waarom Bookiz?`,
      `Klopt: ${eb.name} kost ${euro(eb.year)} per jaar, ${euro(difference)} meer dan Bookiz Cloud, en heeft een bankkoppeling en direct indienen. Het vermeldt op de prijspagina niet of dat bedrag inclusief of exclusief btw is. Wil je een bankkoppeling, kies dan ${eb.name}. Bookiz is voor wie liever in Claude werkt en elke regel wil kunnen nalezen.`,
    ],
    [
      'Jortt kan toch ook met Claude praten?',
      `Ja, vanaf ${input.jorttMcp.name}: ${euro(input.jorttMcp.monthOnYear)} per maand bij jaarbetaling, ${euro(input.jorttMcp.year)} per jaar exclusief btw. Bookiz is gebouwd voor weinig facturen en kost ${euro(input.cloud.priceYear)} per jaar exclusief btw.`,
    ],
    [
      'Kan ik overstappen van Moneybird?',
      'Overstappen kan per 1 januari of per kwartaal. Je oude jaren bewaar je als export. Hoe het werkt, staat op boekiehouder.nl/overstappen/moneybird/.',
    ],
    [
      'Wat als Bookiz stopt? Het is versie 0.1.',
      'Je kunt altijd een heel jaar exporteren als één bestand, en een Excel per jaar voor je boekhouder. De code is open source, dus zelf hosten blijft mogelijk, ook als de gehoste versie zou stoppen.',
    ],
    [
      'Als iets gratis is, ben jij dan het product?',
      `De code is open en zelf hosten is gratis. Het verdienmodel is Bookiz Cloud, ${euro(input.cloud.priceYear)} per jaar. Je bonnen bewaart Bookiz niet: het origineel gaat naar je eigen mailbox.`,
    ],
    [
      'Waar staan mijn gegevens?',
      'Bij zelf hosten op je eigen computer, in ~/.bookiz. Bij Cloud in een eigen, afgeschermd databaseschema in de Europese Unie. Je kunt altijd een heel jaar exporteren als één bestand.',
    ],
  ];
}

export function landingBody(input: LandingInput): string {
  const { esc } = input;
  // Keep the euro sign on the same line as its amount.
  const euro = (amount: number) => input.euro(amount).replace('€ ', '€ ');
  const demo = scenarios(demoFacts(input));
  const first = demo[0] as Scenario;
  const invoice = demoInvoice(input.vatHigh);
  const trial = `Start ${input.cloud.trialDays} dagen gratis`;
  const start = input.cloud.open
    ? `<a class="cta-primary" href="/app">${trial} <span class="raquo">»</span></a>`
    : '<a class="cta-primary" href="#prijzen">Begin voor € 0 <span class="raquo">»</span></a>';
  const risk = input.cloud.open ? '<p class="risk">Geen betaalgegevens nodig. Werkt met Claude, ook met het gratis abonnement.</p>' : '';
  const selfHost = `<a class="text-link" href="${esc(input.repoUrl)}">of host het zelf, gratis</a>`;
  const season =
    input.season === 'switch'
      ? `<a class="season" href="/overstappen/"><span class="pdot"></span>Overstappen per 1 januari? Zo doe je dat <span class="raquo">»</span></a>`
      : input.season === 'q4'
        ? `<a class="season" href="/jaarafsluiting/"><span class="pdot"></span>Btw over het vierde kwartaal: uiterlijk ${esc(input.q4Deadline)} <span class="raquo">»</span></a>`
        : '';
  const faq = landingFaq(input);

  return `<div class="page">
<main>
<section id="top" class="hero">
  <div class="hero-glow"></div>
  <svg class="deco squiggle" width="420" height="320" viewBox="0 0 420 320" fill="none" aria-hidden="true"><path d="M0 40C120 30 200 120 150 190C110 250 20 230 30 170C40 110 160 100 230 160C290 210 260 300 200 300C140 300 150 220 220 200C290 180 360 200 410 240" stroke="#f5efe9" stroke-width="3" stroke-linecap="round"></path></svg>
  <svg class="deco sparkle" width="120" height="140" viewBox="0 0 120 140" fill="none" aria-hidden="true"><path d="M60 6C64 52 70 64 114 70C70 76 64 88 60 134C56 88 50 76 6 70C50 64 56 52 60 6Z" stroke="#f5efe9" stroke-width="3" stroke-linejoin="round"></path></svg>

  <div class="hero-inner">
    ${season}
    <div class="eyebrow">Voor eenmanszaken met weinig facturen</div>
    <h1 class="h1 h1-claim">Boekhouden voor die paar factuurtjes. <span class="hl">In de chat die je al open hebt.</span></h1>
    <p class="hero-sub">Zeg tegen Claude wat er gebeurde. Bookiz maakt de factuur, boekt de bon en zet je btw-aangifte per rubriek klaar, elke regel met de bron van de Belastingdienst. ${euro(input.cloud.priceYear)} per jaar, of gratis als je het zelf host.</p>
    <div class="cta-row">
      ${start}
    </div>
    ${risk}
    <p class="cta-links"><a href="#live">Bekijk een voorbeeld</a><span aria-hidden="true">·</span>${selfHost}</p>
    <ul class="proof" aria-label="Wat je kunt nagaan">
      <li><a href="/belastingregels-${input.rulesYear}/"><strong>Belastingregels ${input.rulesYear} met bron</strong><span>elke nacht gecontroleerd</span></a></li>
      <li><a href="${esc(input.repoUrl)}"><strong>Open source</strong><span>op GitHub</span></a></li>
      <li><a href="/claude/"><strong>Werkt met Claude</strong><span>ook het gratis abonnement</span></a></li>
      <li><a href="#founder"><strong>Versie 0.1</strong><span>gemaakt door Mees, eenmanszaak in Amsterdam</span></a></li>
    </ul>
  </div>

  <div class="live" id="live">
    <div class="live-label"><span class="pdot"></span>Voorbeeld: een nagespeeld gesprek</div>
    <div class="live-border"></div>
    <div class="live-card">
      <div class="live-top">
        <div class="dots"><span></span><span></span><span></span></div>
        <div class="scens" role="group" aria-label="Kies een voorbeeld">
          ${demo.map((scenario, i) => `<button class="scen" type="button" data-scen="${i}" aria-pressed="${i === 0}"><small>0${i + 1}</small>${esc(scenario.label)}</button>`).join('\n          ')}
        </div>
        <span class="live-hint">klik of kijk mee</span>
      </div>
      <div class="live-body">
        <div class="chat">
          <div class="chat-head">
            <span class="tile"><img src="${DEMO_ASSISTANT.logo}" alt=""></span>
            <span class="chat-name">${esc(DEMO_ASSISTANT.name)}</span>
            <span class="chat-met">met</span>
            <span class="connected"><img src="/logo.png" alt="">Bookiz verbonden</span>
          </div>
          <div class="msgs" id="msgs" aria-live="polite">
            ${first.steps.map((step) => stepHtml(step, esc)).join('\n            ')}
          </div>
          <div class="composer"><span>Vraag Claude iets over je administratie…</span><span class="send">↑</span></div>
        </div>
        <div class="books">
          <div class="books-head"><span class="mono">Jouw boeken · voorbeeld</span><span class="books-live"><span class="pdot green"></span>bijgewerkt</span></div>
          <div class="ledger" id="ledger">
            ${ledgerHtml(first.ledger, esc)}
            ${ledgerHtml(ledgerStart(input.vatHigh), esc)}
          </div>
          <div class="deadline"><small>Volgende deadline</small><strong>Btw Q4 · ${esc(input.q4Deadline)}</strong><span>Cijfers per rubriek staan klaar.</span></div>
          <p class="books-foot">Nagespeeld met voorbeeldbedragen, geen echte klant. Je assistent schrijft de zinnen; de bedragen en de belastingregels komen uit Bookiz.</p>
        </div>
      </div>
    </div>
  </div>
</section>

<section id="pijn" class="pain cream">
  <div class="inner">
    <div class="intro">
      <div class="eyebrow dark">Herken je dit?</div>
      <h2 class="h2">Je bent ondernemer. <span class="hl">Geen boekhouder.</span></h2>
      <p>Je administratie is een handvol facturen, een stapel bonnetjes en een paar btw-aangiftes per jaar. Toch voelt het elke keer als een berg.</p>
    </div>
    <div class="notes">
      <div class="note n1"><strong>“Waarom betaal ik hier elke maand voor?”</strong><p>Boekhoudpakketten zijn gebouwd en geprijsd voor bedrijven tien keer zo groot. Bankkoppelingen, voorraad, salarissen: jij gebruikt er niets van.</p></div>
      <div class="note n2"><strong>“Welke rubriek was dit ook alweer?”</strong><p>Elke aangifte die knoop in je maag. Klopt het wel? Mis ik iets? Zijn dit de bedragen van dit jaar?</p></div>
      <div class="note n3"><strong>“Dat bonnetje zit ergens in mijn jaszak.”</strong><p>Bonnen in je mail, je tas en je camerarol. En je moet ze zeven jaar kunnen laten zien.</p></div>
      <div class="note n4"><strong>“Ik betaal wel iemand om ernaar te kijken.”</strong><p>Elk voorjaar een paar honderd euro, omdat je je eigen cijfers niet meer vertrouwt.</p></div>
    </div>
  </div>
</section>

<section class="sec pk">
  <div class="sec-glow"></div>
  <div class="inner">
    <div class="sec-head">
      <div class="eyebrow">Met opzet klein</div>
      <h2 class="h2">Je zegt wat er gebeurde. <span class="hl">Bookiz regelt de rest.</span></h2>
      <p class="lede">Geen nieuwe app. Geen nieuwe gewoonte. Eén zin in de chat die je toch al open hebt.</p>
    </div>
    <div class="cmp" role="table" aria-label="Zonder en met Bookiz">
      <div class="cmp-row cmp-head" role="row"><span role="columnheader"></span><span role="columnheader">Zonder Bookiz</span><span class="with" role="columnheader">Met Bookiz</span></div>
      ${[
        ['Bonnetjes', 'Schoenendoos tot maart, dan een avond overtypen.', 'Foto in de chat. Geboekt met de juiste btw. Het origineel upload je één keer via een link, dan staat het in je mailbox.', '“Lunch met klant, zelf betaald.” 📎'],
        ['Facturen', 'Vorige factuur kopiëren, nummer ophogen, hopen dat alles erop staat.', 'Alle wettelijke velden, doorlopende nummers, pdf en e-mail.', '“Factuur voor Klant BV, tien uur à 85 euro.”'],
        ['Btw-aangifte', 'Een avond googelen welk bedrag in welke rubriek hoort.', 'Per rubriek in hele euro’s, met de bonnen achter elk getal. Overnemen en klaar.', '“Hoe sta ik ervoor?”'],
        ['Jaarafsluiting', 'Een paar honderd euro voor iemand die je cijfers nakijkt.', 'Winst, aftrekposten en wat je opzij moet zetten voor inkomstenbelasting en Zvw.', '“Wat moet ik opzijzetten?”'],
        ['Kosten', 'Elke maand een abonnement op knoppen die je nooit aanraakt.', `${euro(input.cloud.priceYear)} per jaar als wij het hosten. Geen kosten per factuur.`, 'of gratis zelf hosten'],
      ]
        .map(
          ([name, without, withText, say]) =>
            `<div class="cmp-row" role="row"><span class="cmp-name" role="rowheader">${esc(name as string)}</span><span class="cmp-without" role="cell">${esc(without as string)}</span><span class="cmp-with" role="cell"><span>${esc(withText as string)}</span><span class="say">${esc(say as string)}</span></span></div>`,
        )
        .join('\n      ')}
    </div>
  </div>
</section>

<section id="straks" class="future center">
  <div class="inner narrow">
    <div class="eyebrow">Hoe het straks gaat</div>
    <h2 class="h2">Volgende ${esc(input.q4Deadline)} <span class="hl">ziet er zo uit</span></h2>
    <p class="lede">Je opent Claude en vraagt: “Hoe sta ik ervoor?” Je krijgt per rubriek een bedrag in hele euro’s, met de bonnen en facturen erachter. Je neemt de getallen over in Mijn Belastingdienst Zakelijk. Klaar.</p>
  </div>
</section>

<section id="zo-werkt-het" class="how">
  <div class="inner">
    <div class="sec-head">
      <div class="eyebrow">In drie stappen</div>
      <h2 class="h2">Zo begin je</h2>
    </div>
    <ol class="steps-list">
      <li><span class="step-n">1</span><h3>Maak een account</h3><p>Je logt in met een code per mail. Geen wachtwoord, geen betaalgegevens.</p></li>
      <li><span class="step-n">2</span><h3>Koppel Bookiz aan Claude</h3><p>Je plakt één adres in Claude bij Connectors. Op het gratis abonnement mag dat één keer, en dat is genoeg. <a href="/claude/">Hoe dat gaat</a>.</p></li>
      <li><span class="step-n">3</span><h3>Zeg wat er gebeurde</h3><p>“Factuur voor Klant BV, tien uur à 85 euro.” “Hier is de bon van de lunch.” Bookiz doet de rest.</p></li>
    </ol>
  </div>
</section>

<section id="wat-je-krijgt" class="feats">
  <div class="inner wide-inner">
    <h2 class="h2">Alles wat een eenmanszaak nodig heeft. <span class="underlined">Niets meer.<svg viewBox="0 0 420 30" fill="none" preserveAspectRatio="none" aria-hidden="true"><path d="M4 10C120 2 260 4 416 8" stroke="#fa4901" stroke-width="4" stroke-linecap="round"></path><path d="M70 23C170 17 280 17 380 21" stroke="#fa4901" stroke-width="4" stroke-linecap="round"></path></svg></span></h2>
    <div class="feat-hero">
      <div class="feat-hero-copy">
        <span class="tag-pill dark">FACTUREN</span>
        <h3>Een factuur in één zin</h3>
        <p>Alle wettelijke velden, doorlopende nummers, pdf en e-mail. Een definitieve factuur wordt nooit aangepast, alleen gecrediteerd. Terugkerende facturen staan op hun datum als concept klaar.</p>
      </div>
      <div class="paper-wrap" aria-hidden="true">
        <div class="paper">
          <div class="paper-top"><span><strong>Studio Voorbeeld</strong><span class="grey">KvK 12345678</span><span class="grey">NL000099998B57</span></span><span><span class="big">FACTUUR</span><span class="mono">${input.rulesYear}-014</span><span class="grey">16-11-${input.rulesYear}</span></span></div>
          <div class="paper-to grey">Aan<b>Klant BV</b></div>
          <div class="paper-lines"><div class="lbl"><span>Omschrijving</span><span>Bedrag</span></div><div class="row"><span>Advies · 10 uur × ${invoice.rate}</span><span>${invoice.net}</span></div></div>
          <div class="paper-lines"><div class="row sub"><span>Subtotaal</span><span>${invoice.net}</span></div><div class="row sub"><span>Btw ${input.vatHigh}%</span><span>${invoice.vat}</span></div><div class="row total"><span>Totaal</span><span>${invoice.total}</span></div></div>
          <div class="paper-pay"><span>Betalen binnen 14 dagen op NL00 BANK 0123 4567 89</span><b>voorbeeld</b></div>
        </div>
      </div>
    </div>
    <div class="feat-grid">
      <div class="feat">
        <span class="tag-pill">BTW-AANGIFTE</span>
        <h3>Per rubriek. Overnemen en klaar.</h3>
        <p>In hele euro’s, met de stukken achter elk getal. Indienen doe je zelf.</p>
        <div class="rub" aria-label="Voorbeeldbedragen"><div><b>1a</b><span>Omzet hoog tarief</span>€ 1.785</div><div><b>4a</b><span>Diensten buiten de EU</span>€ 25</div><div><b>5b</b><span>Voorbelasting</span>− € 337</div><div><b>5g</b><span>Te betalen · vóór ${esc(input.q4Deadline)}</span>€ 1.473</div></div>
      </div>
      <div class="feat">
        <span class="tag-pill">KOR</span>
        <h3>De grens van ${esc(euro(input.korLimit))} in het oog</h3>
        <p>Zit je in de kleineondernemersregeling, dan maakt Bookiz facturen zonder btw en telt je omzet tegen de grens. De factuur die eroverheen zou gaan, weigert Bookiz.</p>
      </div>
      <div class="feat">
        <span class="tag-pill">BONNEN</span>
        <h3>Het origineel in je eigen mailbox</h3>
        <p>Claude leest de foto en boekt de bon. Het origineel upload je één keer via een link; Bookiz stuurt het naar je mailbox en bewaart alleen een controlegetal. Zeven jaar bewaarplicht, zonder schoenendoos.</p>
      </div>
      <div class="feat">
        <span class="tag-pill">JAAROVERZICHT</span>
        <h3>Weten wat je opzij moet zetten</h3>
        <p>Winst, zelfstandigenaftrek, startersaftrek, MKB-winstvrijstelling en wat je opzij moet zetten voor inkomstenbelasting en Zvw.</p>
      </div>
      <div class="feat light">
        <span class="tag-pill ink">JE GEGEVENS</span>
        <h3>Een heel jaar als één bestand</h3>
        <p>Exporteer een heel jaar wanneer je wilt, plus een Excel per jaar met Inkomsten en Uitgaven voor je boekhouder. Weg willen kan altijd.</p>
      </div>
      <div class="feat ember">
        <span class="tag-pill glass">OVERSTAPPEN</span>
        <h3>Per 1 januari of per kwartaal</h3>
        <p>Je oude jaren bewaar je als export, je nieuwe jaar begint schoon. <a href="/overstappen/">Zo stap je over</a>. Kom je van Moneybird? Lees <a href="/overstappen/moneybird/">hoe je Moneybird opzegt zonder je administratie kwijt te raken</a>.</p>
      </div>
    </div>
  </div>
</section>

<section id="vergelijken" class="compare">
  <div class="inner wide-inner">
    <div class="sec-head">
      <div class="eyebrow">Eerlijk vergeleken</div>
      <h2 class="h2">Wat kost een boekhoudprogramma per jaar, als je weinig factureert?</h2>
    </div>
    <p class="compare-answer">${esc(rangeSentence(input.comparison, input.cloud.priceYear))}</p>
    ${comparisonTable(input.comparison, esc, 'Boekhoudprogramma’s voor zzp’ers met weinig facturen, per jaar')}
    <p class="compare-after">${esc(bankAndFilingAdvice(input.comparison))}</p>
    <p class="compare-links"><a href="/vergelijken/">Alle pakketten naast elkaar, met uitleg per pakket</a> · <a href="/moneybird-kosten/">Wat kost Moneybird in 2026?</a></p>
  </div>
</section>

<section id="regels" class="trust">
  <div class="inner trust-inner">
    <div class="trust-copy">
      <div class="eyebrow">Waarom je de cijfers kunt vertrouwen</div>
      <h2 class="h2">De AI <span class="hl">rekent niet</span></h2>
      <p class="lede">Claude leest je bon en geeft de feiten door: wie, wat, hoeveel, welke datum. Een vaste rekenmotor past de belastingregels toe. Zelfde invoer, zelfde boeken. Elke regel staat in een openbaar bestand, met de zin van de Belastingdienst waar hij vandaan komt, en die bronnen worden <a href="${esc(input.repoUrl)}/actions/workflows/rules-sources.yml">elke nacht gecontroleerd</a>.</p>
    </div>
    <figure class="rule-card">
      <div class="rule-top"><span class="rule-title">${esc(input.showcase.title)}</span><strong class="rule-value">${esc(input.showcase.value)}</strong></div>
      <blockquote cite="${esc(input.showcase.source)}">“${esc(input.showcase.quote)}”</blockquote>
      <figcaption><a class="src-chip" href="${esc(input.showcase.source)}" rel="noopener">Bron: belastingdienst.nl</a><span class="checked-chip">gecheckt ${dutchDate(input.rulesCheckedOn)}</span><a href="/belastingregels-${input.rulesYear}/#${esc(input.showcase.key)}">alle ${input.rulesCount} regels van ${input.rulesYear}</a></figcaption>
    </figure>
  </div>
</section>

<section id="founder" class="founder cream">
  <img class="spinlogo" src="/logo.png" alt="">
  <div class="founder-inner">
    <div class="polaroid-wrap">
      <div class="tape"></div>
      <figure class="polaroid"><img src="/founder.jpg" alt="Mees Tierolff" width="720" height="716"><figcaption>Mees, maker van Bookiz</figcaption></figure>
    </div>
    <div class="letter">
      <div class="eyebrow dark">Over de maker</div>
      <h2 class="h2">Een briefje <span class="hl">van de maker</span></h2>
      <div class="letter-body">
        <p>Ik heb zelf een eenmanszaak. Mijn hele administratie is een handvol facturen en een stapel bonnetjes, en toch betaalde ik elke maand voor een pakket vol knoppen die ik nooit aanraakte. Dus bouwde ik Bookiz: met opzet klein, in de assistent die je al gebruikt, met elke belastingregel open op GitHub.</p>
        <p>Bookiz is versie 0.1. Er zijn nog geen klanten; jij bent een van de eersten. Vind je een fout getal? Dat is het waardevolste issue dat je kunt openen.</p>
      </div>
      <div class="sign"><span class="hand">Mees</span><span class="who-sign"><b>Mees Tierolff</b><span>maker van Bookiz</span></span></div>
    </div>
  </div>
</section>

<section id="voorwie" class="who">
  <div class="inner">
    <h2 class="h2 center">Voor wie is Bookiz?</h2>
    <div class="who-grid">
      <div>
        <svg width="76" height="76" viewBox="0 0 64 64" fill="none" stroke="#fa4901" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 7.5C17.4 24 16.6 42 17.2 58L23 54.4L29.6 58.6L35.8 54.2L42 58.4L47.6 54.6C47 39 47.8 22 47.2 7C37 7.8 27 6.8 17 7.5Z"></path><path d="M24 20.5C30 20 36 20.8 40.5 20.2M24 29.4C30 29 35 29.6 40 29.1M24 38.6C28 38.2 31 38.6 34 38.4"></path></svg>
        <h3>Zzp’ers met weinig facturen</h3>
        <p>Een eenmanszaak in diensten, een handvol facturen per maand. Vaak naast een baan of net begonnen.</p>
      </div>
      <div>
        <svg width="76" height="76" viewBox="0 0 64 64" fill="none" stroke="#ff8a52" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 15C9.6 10 13 7.4 18.6 7.6C30 7 42 8 53 7.4C57.6 7.6 60.4 10.4 60 15C60.4 23 59.6 31 60.2 38C60 42.6 57 45.4 52.6 45.2C44 45.6 36 44.8 28 45.4L15.6 56L18 45.2C13 45.6 10 42.6 10.2 38C10.6 30 9.6 22 10 15Z"></path><path d="M24 26.5h.1M35 26.2h.1M46 26.4h.1"></path></svg>
        <h3>Wie al met Claude werkt</h3>
        <p>Je hebt Claude toch al open. Nu doet die ook je administratie, zonder dat je een nieuwe app leert. Het gratis abonnement is genoeg.</p>
      </div>
      <div>
        <svg width="76" height="76" viewBox="0 0 64 64" fill="none" stroke="#ffb592" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.4 13C7 10.4 9 8.6 11.6 8.8C25 8.2 39 9 52.4 8.4C55 8.6 56.8 10.6 56.6 13C57 25 56.2 38 56.8 50.6C57 53.2 55 55.2 52.4 55C39 55.6 25 54.8 11.6 55.4C9 55.2 7.2 53.4 7.4 50.8C7 38 7.8 25 7.4 13Z"></path><path d="M18 26L26.4 32.4L18.2 38.6M31 41.2C35 40.8 39 41.4 44 41"></path></svg>
        <h3>Wie zijn gegevens wil meenemen</h3>
        <p>Open source. Exporteer een heel jaar als één bestand, of host het zelf op je eigen computer. Je zit nergens aan vast.</p>
      </div>
    </div>
    <p class="honest">Niet voor jou als je een bv hebt, met het kasstelsel of de margeregeling werkt, of goederen over de grens verkoopt. Ook niet als je een bankkoppeling wilt of liever niet met een AI-assistent werkt: kies dan ${esc(
      input.comparison
        .filter((row) => !row.isBookiz && row.bank === true)
        .sort((a, b) => a.year - b.year)
        .slice(0, 2)
        .map((row) => row.name)
        .join(' of '),
    )}.</p>
  </div>
</section>

<section id="prijzen" class="pricing center">
  <div class="glow"></div>
  <div class="inner">
    <h2 class="h2">Eén prijs. <span class="hl">Geen kosten per factuur.</span></h2>
    <div class="plan-solo">
      <div class="plan-ring">
        <div class="plan">
          <div class="plan-head"><h3>Bookiz Cloud</h3><span class="state soon">${input.cloud.open ? 'NU OPEN' : 'BINNENKORT'}</span></div>
          <div class="price"><strong>${esc(euro(input.cloud.priceYear))}</strong><span>/jaar excl. btw</span></div>
          <p class="plan-note">${esc(euro(input.cloud.priceYearIncl))} inclusief btw. Eerste ${input.cloud.trialDays} dagen gratis, zonder betaalgegevens.</p>
          ${
            input.cloud.open
              ? `<a class="plan-btn orange" href="/app">${trial} <span class="raquo">»</span></a>
          <a class="plan-sub" href="/app/betalen?plan=cloud">Of neem meteen een jaar</a>`
              : `<a class="plan-btn orange" href="${esc(mailto(input.contactEmail, 'Zet me op de lijst voor Bookiz Cloud'))}">Zet me op de lijst <span class="raquo">»</span></a>`
          }
          <ul class="plan-list"><li>Wij hosten en houden het bij</li><li>Je assistent logt in met je e-mailadres</li><li>Bonnen uploaden vanaf je telefoon</li><li>Een heel jaar exporteren als één bestand</li><li>Belastingregels ${input.rulesYear}, met bron</li></ul>
        </div>
      </div>
    </div>
    <p class="price-alt">Liever zelf hosten? Alles uit de repository, gratis, op je eigen computer. <a href="${esc(input.repoUrl)}">Naar GitHub</a>.</p>
    <div class="dfy-note">
      <h3>Liever dat een boekhouder je aangiftes indient?</h3>
      <p>Done For You komt eraan: ${esc(euro(input.dfy.founding))} per jaar excl. btw voor de eerste ${input.dfy.seats}, daarna ${esc(euro(input.dfy.price))}. Het start zodra de samenwerking met een zelfstandige boekhouder rond is. <a href="${esc(mailto(input.contactEmail, 'Wachtlijst Done For You'))}">Zet je op de lijst</a>.</p>
    </div>
  </div>
</section>

<section id="faq" class="faq">
  <h2 class="h2 center">Veelgestelde vragen</h2>
  <div class="faq-list">
    ${faq
      .map(
        ([question, answer], i) =>
          `<details class="faq-item" name="faq"${i === 0 ? ' open' : ''}><summary><span>${esc(question)}</span><span class="plus" aria-hidden="true">+</span></summary><p>${esc(answer)}</p></details>`,
      )
      .join('\n    ')}
  </div>
</section>

<section class="closing">
  <div class="closing-block">
    <img class="spinlogo" src="/logo.png" alt="">
    <div class="closing-copy">
      <h2>Klaar met die knoop in je maag?</h2>
      <p>Je eerste factuur is één zin verwijderd.</p>
    </div>
    <div class="closing-cta">
      <svg width="150" height="90" viewBox="0 0 150 90" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 18C30 -4 70 30 52 58C40 78 18 54 46 46C76 38 106 50 136 46"></path><path d="M122 34L138 46L124 60"></path></svg>
      ${input.cloud.open ? `<a class="cta-big" href="/app">${trial} <span class="raquo">»</span></a>` : '<a class="cta-big" href="#prijzen">Begin voor € 0 <span class="raquo">»</span></a>'}
      <a class="closing-alt" href="${esc(input.repoUrl)}">of host het zelf, gratis</a>
    </div>
  </div>
</section>
</main>

<a class="ask" href="${esc(mailto(input.contactEmail, 'Vraag over Bookiz'))}"><span class="av"><img src="/founder-sm.jpg" alt=""></span><span>Vraag het Mees</span></a>
</div>`;
}

/** What /site.js needs to replay the example; the static HTML above is its first frame. */
const demoFacts = (input: LandingInput): DemoFacts => ({ vatHigh: input.vatHigh, deductiblePct: input.deductiblePct, q4Deadline: input.q4Deadline });

export function landingData(input: LandingInput): string {
  return JSON.stringify({ assistant: DEMO_ASSISTANT, scenarios: scenarios(demoFacts(input)), start: ledgerStart(input.vatHigh) }).replace(/</g, '\\u003c');
}
