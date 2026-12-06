import { bankAndFilingAdvice, type BookizFacts, comparisonTable, dutchDate, money, type Plan, priceRange, rangeSentence, rows, yearTotal } from './compare.ts';
import { COMPETITORS, DEADLINES, plan, PRICES_CHECKED_ON, SOURCES, sourceList } from './sources.ts';

/**
 * The comparison pages: /vergelijken/, /moneybird-kosten/, /alternatief/<x>/
 * and /claude/. Every competitor figure comes from web/competitors.json and is
 * rendered through compare.ts, so these pages show the same columns and the
 * same numbers as the homepage. Copy and briefs: landing/pages/.
 */
type Esc = (value: string) => string;

export type PageFacts = BookizFacts & { retentionYears: number; rulesYear: number; korLimit: number };

const TABLE_CAPTION = 'Boekhoudprogramma’s voor zzp’ers met weinig facturen, per jaar';
const checkedLine = () => `Prijzen en functies gelezen op de prijspagina’s van de aanbieders op <time datetime="${PRICES_CHECKED_ON}">${dutchDate(PRICES_CHECKED_ON)}</time>. Wij zijn de maker van Bookiz; waar een ander pakket beter past, staat dat erbij.`;
const disclosure = () => `<p class="disclosure">${checkedLine()}</p>`;
const vendorName = (p: Plan) => COMPETITORS.vendors[p.vendor]?.name ?? p.vendor;

// ---------------------------------------------------------------- /vergelijken/

export const compareLead = (f: PageFacts) => rangeSentence(rows(COMPETITORS, f), f.cloudYear);

export function compareFaq(f: PageFacts): [string, string][] {
  const list = rows(COMPETITORS, f);
  const { min, max } = priceRange(list);
  const bankBoth = list.filter((r) => !r.isBookiz && r.bank === true && r.filing === true).map((r) => r.name);
  return [
    [
      'Wat is het beste boekhoudprogramma voor een eenmanszaak?',
      `Dat hangt af van wat je nodig hebt. Wil je een bankkoppeling en je btw-aangifte direct vanuit het pakket versturen, kijk dan naar ${bankBoth.join(' of ')}. Heb je weinig facturen en werk je al met Claude, dan past Bookiz. De kolom Beste voor in de tabel zegt het per pakket.`,
    ],
    [
      'Wat is het beste gratis boekhoudprogramma voor zzp’ers?',
      'In deze vergelijking is alleen Bookiz zelf hosten blijvend gratis: open source, je installeert het op je eigen computer. Starters krijgen bij e-Boekhouden.nl en MoneyMonk 15 maanden gratis.',
    ],
    [
      'Wat kost een boekhoudprogramma voor een zzp’er?',
      `In deze vergelijking tussen ${money(min)} en ${money(max)} per jaar, bij de laagste reguliere prijs en zonder tijdelijke acties. Wat je echt betaalt, hangt af van limieten op facturen, boekingen of omzet.`,
    ],
    [
      'Heb je een boekhouder nodig als zzp’er?',
      `Nee, een boekhouder is niet verplicht en je mag je boekhouding zelf doen. Je moet wel je administratie ${f.retentionYears} jaar bewaren, op tijd je btw-aangifte doen (over het vierde kwartaal uiterlijk ${DEADLINES.q4}) en één keer per jaar aangifte inkomstenbelasting doen.`,
    ],
  ];
}

export function compareBody(f: PageFacts, esc: Esc): string {
  const list = rows(COMPETITORS, f);
  const sections = list
    .map((row) => {
      const p = row.isBookiz ? null : COMPETITORS.plans.find((x) => x.id === row.id) ?? null;
      const detail = p
        ? `${row.price}. Limiet: ${row.limit ?? 'niet vermeld'}.`
        : row.id === 'bookiz-cloud'
          ? `${row.price}. Je koppelt het aan Claude; er is geen bankkoppeling en je dient je aangifte zelf in.`
          : `${row.price}. Je installeert het zelf; de stappen staan in de README op GitHub.`;
      const link = p ? ` <a href="${esc(p.source)}" rel="noopener">Prijspagina van ${esc(vendorName(p))}</a>.` : row.id === 'bookiz-cloud' ? ' <a href="/claude/">Zo werkt het met Claude</a>.' : ` <a href="${esc(f.repoUrl)}">Naar GitHub</a>.`;
      return `  <h3 id="${row.id}">${esc(row.name)}</h3>\n  <p>${esc(row.bestFor)} ${esc(detail)}${link}</p>`;
    })
    .join('\n');
  return `
  ${disclosure()}
  <h2>Alle pakketten naast elkaar</h2>
  ${comparisonTable(list, esc, TABLE_CAPTION)}
  <p>${esc(bankAndFilingAdvice(list))}</p>

  <h2>Per pakket: voor wie het past</h2>
${sections}

  <h2>Hoe we vergelijken</h2>
  <ul>
    <li><strong>Prijs per jaar</strong> is de laagste reguliere prijs die de aanbieder zelf vermeldt, maal twaalf. Tijdelijke acties en starterskortingen staan er apart bij en tellen niet mee.</li>
    <li><strong>Btw zoals vermeld.</strong> Zegt een prijspagina niet of een bedrag inclusief of exclusief btw is, dan staat er “btw niet vermeld”. Ben je btw-plichtig, dan trek je de btw op je abonnement af als voorbelasting.</li>
    <li><strong>Niet vermeld</strong> betekent dat de bron het niet zegt. We vullen niets in op gevoel.</li>
    <li><strong>Bron en datum</strong> staan per pakket. Prijzen veranderen; kijk vóór je kiest op de prijspagina zelf.</li>
  </ul>
  <p>Zie je een fout of een verouderde prijs? Meld het via <a href="${esc(f.repoUrl)}/issues">GitHub</a>, dan passen we het aan.</p>

  <h2>Verder lezen</h2>
  <ul>
    <li><a href="/moneybird-kosten/">Wat kost Moneybird in 2026?</a> Alle pakketten, met een rekenvoorbeeld.</li>
    <li><a href="/alternatief/jortt/">Jortt of Bookiz?</a> en <a href="/alternatief/e-boekhouden/">e-Boekhouden.nl of Bookiz?</a></li>
    <li><a href="/goedkoop-boekhoudprogramma-zzp/">Wat Bookiz kost, en wat je daarnaast nodig hebt</a>.</li>
    <li><a href="/overstappen/">Overstappen van boekhoudprogramma</a>: per 1 januari of per kwartaal.</li>
  </ul>

  <h2>Bronnen</h2>
  ${sourceList([SOURCES.moneybirdPrijzen, SOURCES.eboekhoudenPrijzen, SOURCES.eboekhoudenBtw, SOURCES.moneymonkPrijzen, SOURCES.rompslompTarieven, SOURCES.jorttPrijs], esc)}
`;
}

// ---------------------------------------------------------------- /moneybird-kosten/

const MONEYBIRD = ['moneybird-compact', 'moneybird-start', 'moneybird-groei', 'moneybird-compleet'];

export function moneybirdCostLead(): string {
  const plans = MONEYBIRD.map(plan);
  const year = plans.map((p) => `${money(yearTotal(p))} (${p.plan})`).join(', ');
  const month = plans.map((p) => money((p.month_on_month as number) * 12)).join(', ');
  const start = plan('moneybird-start');
  return `Moneybird kost bij jaarbetaling ${year} per jaar; bij maandbetaling ${month}. Met een paar facturen per maand en een btw-aangifte heb je minstens Start nodig: ${money(yearTotal(start))} per jaar. Compact doet geen btw-aangifte.`;
}

export function moneybirdCostDescription(): string {
  const plans = MONEYBIRD.map(plan);
  const lo = Math.min(...plans.map(yearTotal));
  const hi = Math.max(...plans.map((p) => (p.month_on_month as number) * 12));
  return `Moneybird kost ${money(lo)} tot ${money(hi)} per jaar. Alle pakketten met limieten, wat je betaalt bij 1, 3 of 10 facturen per maand en goedkopere opties.`.replace(/ /g, ' ');
}

export function moneybirdCostFaq(f: PageFacts): [string, string][] {
  const compact = plan('moneybird-compact');
  const start = plan('moneybird-start');
  return [
    ['Is Moneybird inclusief of exclusief btw?', `Moneybird vermeldt dit niet op de prijspagina (gelezen op ${dutchDate(PRICES_CHECKED_ON)}).`],
    [
      'Wat is het goedkoopste pakket van Moneybird?',
      `Compact: ${money(compact.month_on_year as number)} per maand bij jaarbetaling, ${money(compact.month_on_month as number)} bij maandbetaling. Je verstuurt daarmee ${compact.limit} en doet er geen btw-aangifte mee.`,
    ],
    [
      'Welk Moneybird-pakket heb ik nodig met weinig facturen?',
      `Doe je btw-aangifte, dan minstens Start: ${money(start.month_on_year as number)} per maand bij jaarbetaling, ${money(yearTotal(start))} per jaar. Start heeft geen bankkoppeling; je importeert banktransacties zelf, tot 20 per maand.`,
    ],
    [
      'Hoe zeg je Moneybird op?',
      'Op een computer, via Instellingen, Abonnement, Huidig pakket, met de knop Abonnement opzeggen. Maak eerst een back-up van elk boekjaar: 14 dagen na de einddatum verwijdert Moneybird je administratie. Het hele stappenplan staat in onze gids Moneybird opzeggen en overstappen.',
    ],
    ['Wat kost Bookiz in vergelijking?', `Bookiz Cloud kost ${money(f.cloudYear)} per jaar exclusief btw, zonder kosten per factuur. Zelf hosten is gratis. Er is geen bankkoppeling en Bookiz dient niets in: je neemt de cijfers over in Mijn Belastingdienst Zakelijk.`],
  ].map(([q, a]) => [q as string, (a as string).replace(/ /g, ' ')]);
}

export function moneybirdCostBody(f: PageFacts, esc: Esc): string {
  const compact = plan('moneybird-compact');
  const start = plan('moneybird-start');
  const groei = plan('moneybird-groei');
  const startYear = yearTotal(start);
  const startMonthYear = (start.month_on_month as number) * 12;
  const groeiYear = yearTotal(groei);
  const groeiMonthYear = (groei.month_on_month as number) * 12;
  const save = (amount: number) => money(Math.round((amount - f.cloudYear) * 100) / 100);
  const examples: [string, string, string, string][] = [
    ['1 factuur', `Start (Compact doet geen btw-aangifte)`, `${money(startYear)} / ${money(startMonthYear)}`, `${save(startYear)} / ${save(startMonthYear)}`],
    ['3 facturen', 'Start', `${money(startYear)} / ${money(startMonthYear)}`, `${save(startYear)} / ${save(startMonthYear)}`],
    ['10 facturen, tot 20 banktransacties', 'Start', `${money(startYear)} / ${money(startMonthYear)}`, `${save(startYear)} / ${save(startMonthYear)}`],
    ['10 facturen, meer dan 20 banktransacties', 'Groei', `${money(groeiYear)} / ${money(groeiMonthYear)}`, `${save(groeiYear)} / ${save(groeiMonthYear)}`],
  ];
  const list = rows(COMPETITORS, f);
  return `
  ${disclosure()}
  <div class="callout">
    <p class="callout-title">Een handvol facturen per maand? Dan hoeft je boekhouding geen ${money(startYear)} per jaar te kosten.</p>
    <p>Moneybird Start kost ${money(start.month_on_year as number)} per maand bij jaarbetaling. Bookiz Cloud kost ${money(f.cloudYear)} per jaar exclusief btw. Stap over per 1 januari: je oude jaren bewaar je als export, je nieuwe jaar begint schoon.</p>
    <p><a class="callout-btn" href="#rekenvoorbeeld">Bereken wat ik bespaar <span aria-hidden="true">»</span></a></p>
  </div>

  <h2>De pakketten van Moneybird</h2>
  ${comparisonTable(rows(COMPETITORS, f, MONEYBIRD), esc, 'Moneybird-pakketten per jaar')}
  <p>Moneybird zegt op de prijspagina niet of de prijzen inclusief of exclusief btw zijn. Elk pakket kun je eerst 60 dagen gratis proberen; in die proefperiode gebruik je Compleet. Daarnaast is er de Moneybird Betaalrekening als losse aanvulling.</p>

  <h2 id="rekenvoorbeeld">Wat betaal je echt bij 1, 3 of 10 facturen per maand?</h2>
  <p>Een rekenvoorbeeld, geen offerte. Aannames: je doet btw-aangifte, je hebt geen gekoppelde bankrekening nodig en de prijzen blijven gelijk. Moneybird zegt zelf dat 3 facturen per maand al snel zo’n 15 banktransacties per maand geven, en raadt boven de 20 per maand het pakket met 50 transacties aan: Groei.</p>
  <table class="rules comparison">
    <caption>Per jaar: jaarbetaling / maandbetaling</caption>
    <thead><tr><th scope="col">Facturen per maand</th><th scope="col">Moneybird-pakket</th><th scope="col">Moneybird per jaar</th><th scope="col">Verschil met Bookiz Cloud</th></tr></thead>
    <tbody>
${examples.map(([n, pkg, cost, diff]) => `      <tr><th scope="row">${esc(n)}</th><td data-label="Moneybird-pakket">${esc(pkg)}</td><td data-label="Moneybird per jaar">${esc(cost)}</td><td data-label="Verschil met Bookiz Cloud">${esc(diff)}</td></tr>`).join('\n')}
    </tbody>
  </table>
  <p>Bookiz Cloud kost ${money(f.cloudYear)} per jaar exclusief btw, ook bij 10 facturen per maand. Omdat Moneybird niet zegt of zijn prijzen inclusief btw zijn, kan het werkelijke verschil kleiner zijn. Bookiz heeft geen bankkoppeling en dient niets in; je meldt betalingen aan je assistent en neemt de cijfers over in Mijn Belastingdienst Zakelijk.</p>

  <h2>Compact houden als archief?</h2>
  <p>Compact kost ${money(compact.month_on_year as number)} per maand bij jaarbetaling. Je administratie blijft bewaard en je kunt erin kijken, maar je verstuurt ${esc(compact.limit as string)} en doet er geen btw-aangifte mee. Of je Compact als archief houdt of opzegt, en wanneer je opzegt als je per 1 januari overstapt, staat in <a href="/overstappen/moneybird/">Moneybird opzeggen en overstappen</a>.</p>

  <h2>Goedkoper alternatief voor weinig facturen</h2>
  <p>${esc(rangeSentence(list, f.cloudYear))}</p>
  ${comparisonTable(list, esc, TABLE_CAPTION)}
  <p>${esc(bankAndFilingAdvice(list))} Meer uitleg per pakket staat op <a href="/vergelijken/">boekhoudprogramma’s vergeleken</a>.</p>

  <h2>Wat Moneybird-gebruikers zeggen over de prijs</h2>
  <figure class="review">
    <blockquote cite="${SOURCES.trustpilotMoneybird.url}">“Ik, als eenmansbedrijf (1, maximaal 2 facturen per maand) moet meer dan 400 euro per jaar betalen”</blockquote>
    <figcaption>Openbare review over Moneybird op <a href="${SOURCES.trustpilotMoneybird.url}" rel="noopener">Trustpilot</a>, geplaatst op 4 september 2026, gelezen op 29 november 2026. Trustpilot meldt bij Moneybird dat reviews mogelijk niet representatief zijn.</figcaption>
  </figure>

  <h2>Bronnen</h2>
  ${sourceList([SOURCES.moneybirdPrijzen, SOURCES.moneybirdPakketten, SOURCES.moneybirdNieuwePakketten, SOURCES.trustpilotMoneybird, SOURCES.eboekhoudenPrijzen, SOURCES.moneymonkPrijzen, SOURCES.rompslompTarieven, SOURCES.jorttPrijs], esc)}
  <p>Moneybird is een merk van Moneybird B.V. Bookiz is er niet aan verbonden.</p>
`;
}

// ---------------------------------------------------------------- /alternatief/<vendor>/

export type Alternative = {
  slug: 'jortt' | 'e-boekhouden';
  planId: string;
  /** Why someone stays with the other package. Each line is on the vendor's own page (sources). */
  stay: string[];
  sources: { url: string; label: string }[];
};

export const ALTERNATIVES: Alternative[] = [
  {
    slug: 'jortt',
    planId: 'jortt-zzp',
    stay: [
      'Je wilt dat de software je banktransacties automatisch boekt. Jortt ZZP koppelt één bank.',
      'Je wilt je btw-aangifte direct vanuit het pakket versturen. Jortt dient hem elektronisch in bij de Belastingdienst.',
      'Je wilt een jaarrekening die je aan een bank of hypotheekverstrekker kunt geven.',
      'Je wilt een boekhouding met offertes, urenregistratie en een app op je telefoon.',
    ],
    sources: [SOURCES.jorttPrijs],
  },
  {
    slug: 'e-boekhouden',
    planId: 'eboekhouden-zzp',
    stay: [
      'Je wilt een automatische bankkoppeling.',
      'Je wilt je btw-aangifte direct vanuit het pakket naar de Belastingdienst versturen.',
      'Je blijft onder 240 boekingen per boekjaar, of je bent net gestart en gebruikt het 15 maanden gratis.',
      'Je wilt een volledig boekhoudprogramma met schermen, offertes en urenregistratie.',
    ],
    sources: [SOURCES.eboekhoudenPrijzen, SOURCES.eboekhoudenBtw],
  },
];

export function alternativeName(a: Alternative): string {
  const p = plan(a.planId);
  return vendorName(p);
}

export function alternativeLead(a: Alternative, f: PageFacts): string {
  const p = plan(a.planId);
  const name = `${vendorName(p)} ${p.plan}`;
  const extras = [p.bank_link ? 'een bankkoppeling' : null, p.direct_filing ? 'je btw-aangifte direct versturen' : null].filter(Boolean).join(' en ');
  return `Blijf bij ${vendorName(p)} als je ${extras} wilt: ${name} kost ${money(yearTotal(p))} per jaar${p.vat_stated ? ` ${p.vat_stated}` : ''}. Kies Bookiz als je weinig facturen hebt en al met Claude werkt: ${money(f.cloudYear)} per jaar exclusief btw, of gratis als je het zelf host.`.replace(/ /g, ' ');
}

/** The meta description: who stays, who switches and both prices, in whole sentences (search results cut at about 155 characters). */
export function alternativeDescription(a: Alternative, f: PageFacts): string {
  const p = plan(a.planId);
  const extras = [p.bank_link ? 'een bankkoppeling' : null, p.direct_filing ? 'direct indienen' : null].filter(Boolean).join(' en ');
  const stay = extras ? `Blijf bij ${vendorName(p)} voor ${extras} (${money(yearTotal(p))} per jaar).` : `${vendorName(p)} kost ${money(yearTotal(p))} per jaar.`;
  return `${stay} Kies Bookiz (${money(f.cloudYear)}) als je weinig factureert en met Claude werkt.`.replace(/ /g, ' ');
}

export function alternativeFaq(a: Alternative, f: PageFacts): [string, string][] {
  const p = plan(a.planId);
  const vendor = vendorName(p);
  const list: [string, string][] = [
    [
      `Is Bookiz goedkoper dan ${vendor}?`,
      `Bookiz Cloud kost ${money(f.cloudYear)} per jaar exclusief btw; ${vendor} ${p.plan} kost ${money(yearTotal(p))} per jaar${p.vat_stated ? ` ${p.vat_stated}` : ', en de prijspagina zegt niet of dat inclusief btw is'}. ${p.offer ? `${p.offer}. ` : ''}Bookiz heeft geen bankkoppeling en dient niets in; ${vendor} wel.`,
    ],
    [
      `Kan ik overstappen van ${vendor} naar Bookiz?`,
      `Overstappen kan per 1 januari of per kwartaal. Je oude jaren bewaar je als export uit ${vendor}, ${f.retentionYears} jaar lang. Je nieuwe jaar begin je in Bookiz. De stappen staan op boekiehouder.nl/overstappen/.`,
    ],
  ];
  if (a.slug === 'jortt') {
    const mkb = plan('jortt-mkb');
    list.push([
      'Jortt kan toch ook met Claude praten?',
      `Ja, vanaf jortt ${mkb.plan}: ${money(mkb.month_on_year as number)} per maand bij jaarbetaling, ${money(yearTotal(mkb))} per jaar exclusief btw. In Bookiz doet de AI geen sommen: Claude geeft de feiten door, een vaste rekenmotor past de regels toe, en elke regel staat met zijn bron in een openbaar bestand.`,
    ]);
  }
  return list.map(([q, a2]) => [q, a2.replace(/ /g, ' ')]);
}

export function alternativeBody(a: Alternative, f: PageFacts, esc: Esc): string {
  const p = plan(a.planId);
  const vendor = vendorName(p);
  const list = rows(COMPETITORS, f);
  const mkb = a.slug === 'jortt' ? plan('jortt-mkb') : null;
  return `
  ${disclosure()}
  <h2>Wie blijft beter bij ${esc(vendor)}</h2>
  <ul>
${a.stay.map((line) => `    <li>${esc(line)}</li>`).join('\n')}
  </ul>
  <p>Dan is ${esc(vendor)} de betere keuze, en dat zeggen we liever eerlijk.</p>

  <h2>Wie misschien beter past bij Bookiz</h2>
  <ul>
    <li><strong>Je hebt weinig facturen.</strong> Een handvol per maand of minder, vaak naast een baan of net gestart.</li>
    <li><strong>Je werkt al met Claude.</strong> Je zegt in Claude wat er gebeurde; Bookiz maakt de factuur, boekt de bon en zet je btw-aangifte per rubriek klaar. Ook op het gratis abonnement van Claude.</li>
    <li><strong>Je wilt elke regel kunnen nalezen.</strong> Elke belastingregel staat met de zin van de Belastingdienst in een <a href="/belastingregels-${f.rulesYear}/">openbaar bestand</a>.</li>
    <li><strong>Je wilt een vaste prijs.</strong> ${money(f.cloudYear)} per jaar exclusief btw, zonder kosten per factuur, of gratis als je het zelf host.</li>
  </ul>
  <p>Wat Bookiz niet doet: geen bankkoppeling, geen direct indienen, geen offertes, geen voorraad of loon. Niet voor bv’s, het kasstelsel, de margeregeling of goederen over de grens.</p>
${
  mkb
    ? `
  <h2>Jortt kan ook met je AI-assistent praten</h2>
  <p>Klopt. Vanaf jortt ${esc(mkb.plan)} (${money(mkb.month_on_year as number)} per maand bij jaarbetaling, ${money(yearTotal(mkb))} per jaar exclusief btw) koppel je je administratie via MCP aan je eigen AI-assistent. Het verschil met Bookiz zit niet in de koppeling, maar in wat erachter zit: Bookiz is gebouwd voor weinig facturen, de AI rekent niet, en de regels zijn open en na te lezen. <a href="/claude/">Zo werkt Bookiz met Claude</a>.</p>
`
    : ''
}
  <h2>${esc(vendor)} en Bookiz naast de andere pakketten</h2>
  ${comparisonTable(list, esc, TABLE_CAPTION)}
  <p>${esc(bankAndFilingAdvice(list))} Uitleg per pakket staat op <a href="/vergelijken/">boekhoudprogramma’s vergeleken</a>.</p>

  <h2>Overstappen van ${esc(vendor)}</h2>
  <ol>
    <li><strong>Kies je moment.</strong> 1 januari is het makkelijkst; anders het begin van een btw-kwartaal.</li>
    <li><strong>Doe je laatste btw-aangifte nog uit ${esc(vendor)}.</strong> Over het vierde kwartaal uiterlijk ${DEADLINES.q4}.</li>
    <li><strong>Exporteer je administratie uit ${esc(vendor)}</strong> en bewaar die ${f.retentionYears} jaar.</li>
    <li><strong>Begin je nieuwe jaar in Bookiz.</strong> <a href="/app">Probeer Bookiz Cloud ${f.trialDays} dagen gratis</a>, zonder betaalgegevens.</li>
  </ol>
  <p>Alle stappen, ook voor een overstap midden in het jaar, staan in <a href="/overstappen/">overstappen van boekhoudprogramma</a>.</p>

  <h2>Bronnen</h2>
  ${sourceList([...a.sources, SOURCES.btwDeadlines], esc)}
  <p>${esc(vendor)} is een merk van zijn eigenaar. Bookiz is er niet aan verbonden.</p>
`;
}

// ---------------------------------------------------------------- /claude/

export const claudeLead =
  'Koppel Bookiz als eigen connector aan Claude, ook op het gratis abonnement. Daarna zeg je in Claude wat er gebeurde: Bookiz maakt de factuur, boekt de bon en zet je btw-aangifte klaar. De sommen doet een vaste rekenmotor, niet Claude.';

export const claudeFaq = (f: PageFacts): [string, string][] => [
  ['Werkt Bookiz met het gratis abonnement van Claude?', 'Ja. Op het gratis abonnement mag je één eigen connector toevoegen, en dat is genoeg voor Bookiz.'],
  ['Rekent Claude mijn btw uit?', 'Nee. Claude leest je bon en geeft de feiten door: wie, wat, hoeveel, welke datum. Bookiz rekent de btw uit volgens de regels van de Belastingdienst, met een vaste rekenmotor. Zelfde invoer, zelfde boeken.'],
  ['Ziet Bookiz mijn hele gesprek met Claude?', 'Nee. Bookiz krijgt alleen wat Claude doorgeeft om een taak uit te voeren, zoals het bedrag en de datum van een bon.'],
  ['Kan ik Bookiz ook met ChatGPT gebruiken?', 'Alleen op ChatGPT Business, Enterprise en Edu: daar kan een eigen MCP-server met schrijfrechten. Op de andere abonnementen van ChatGPT kan het nu niet.'],
  ['Wat kost het?', `Bookiz Cloud kost ${money(f.cloudYear).replace(/ /g, ' ')} per jaar exclusief btw, de eerste ${f.trialDays} dagen gratis en zonder betaalgegevens. Zelf hosten is gratis.`],
];

export function claudeBody(f: PageFacts, mcpUrl: string, esc: Esc): string {
  return `
  <div class="callout">
    <p class="callout-title">Claude doet je administratie. Een rekenmotor doet de sommen.</p>
    <p>Bookiz koppelt aan Claude als connector. Jij zegt wat er gebeurde, Bookiz rekent met vaste regels die je kunt nalezen. Geen nieuwe app, geen gegok met bedragen.</p>
    <p><a class="callout-btn" href="/app">Koppel Bookiz aan Claude <span aria-hidden="true">»</span></a></p>
  </div>

  <h2>Zo koppel je Bookiz aan Claude</h2>
  <ol>
    <li><strong>Maak een account.</strong> Op <a href="/app">boekiehouder.nl/app</a> log je in met een code per mail. Geen wachtwoord, geen betaalgegevens. Je vult je bedrijfsgegevens één keer in; ze komen op je facturen.</li>
    <li><strong>Voeg Bookiz toe in Claude.</strong> Ga in Claude (web, desktop of telefoon) naar Instellingen, Connectors, en kies een eigen connector toevoegen. Plak dit adres: <code>${esc(mcpUrl)}</code></li>
    <li><strong>Log in en geef toestemming.</strong> Claude vraagt je in te loggen met het e-mailadres van je account.</li>
    <li><strong>Zeg wat er gebeurde.</strong> Begin met “Hoe sta ik ervoor?”, of “Maak een factuur voor Klant BV, tien uur advies à 85 euro.”</li>
  </ol>
  <p>Op het gratis abonnement van Claude mag je één eigen connector toevoegen, en dat is genoeg voor Bookiz.</p>

  <h2>Wat Claude doet, en wat Bookiz doet</h2>
  <table class="rules comparison">
    <thead><tr><th scope="col">Claude</th><th scope="col">Bookiz</th></tr></thead>
    <tbody>
      <tr><td data-label="Claude">Leest je bon of je zin en haalt de feiten eruit: wie, wat, hoeveel, welke datum.</td><td data-label="Bookiz">Past de belastingregels toe: btw-tarief, wat aftrekbaar is, in welke rubriek het hoort.</td></tr>
      <tr><td data-label="Claude">Vraagt door als er iets ontbreekt.</td><td data-label="Bookiz">Nummert je facturen doorlopend en maakt de pdf. Een definitieve factuur wordt nooit aangepast, alleen gecrediteerd.</td></tr>
      <tr><td data-label="Claude">Schrijft de zinnen van het antwoord.</td><td data-label="Bookiz">Levert de bedragen: je btw-aangifte per rubriek, je jaaroverzicht, wat je opzij moet zetten.</td></tr>
      <tr><td data-label="Claude">Rekent niets uit voor je boeken.</td><td data-label="Bookiz">Rekent met regels die met hun bron in een <a href="/belastingregels-${f.rulesYear}/">openbaar bestand</a> staan, elke nacht met de bron vergeleken.</td></tr>
    </tbody>
  </table>

  <h2>Het origineel van je bon</h2>
  <p>Claude leest een foto van je bon, maar geeft het bestand zelf niet door aan een server op internet. Bookiz geeft je daarom een uploadlink. Daar zet je het origineel één keer neer; Bookiz stuurt het naar je eigen mailbox en bewaart zelf alleen een controlegetal. Zo heb je je bonnen de ${f.retentionYears} jaar die de Belastingdienst vraagt, zonder schoenendoos.</p>

  <h2>Privacy</h2>
  <p>Je administratie staat bij Bookiz Cloud in een eigen, afgeschermd databaseschema in de Europese Unie. Je bonnen bewaart Bookiz niet. Wat je in Claude typt, valt onder de voorwaarden van Claude. Alles staat in de <a href="/privacy/">privacyverklaring</a>.</p>

  <h2>En ChatGPT?</h2>
  <p>ChatGPT kan een eigen MCP-server met schrijfrechten alleen gebruiken op Business, Enterprise en Edu. Heb je een ander ChatGPT-abonnement, dan kan het nu niet. Andere assistenten die een eigen MCP-server met inloggen ondersteunen, kunnen ook werken; die hebben we niet zelf getest.</p>

  <h2>Wat Bookiz niet doet</h2>
  <p>Bookiz dient niets in bij de Belastingdienst: je neemt de cijfers over in Mijn Belastingdienst Zakelijk. Er is geen bankkoppeling; een betaling meld je aan Claude. En het is geen belastingadvies. Twijfel je, vraag het een boekhouder of de Belastingdienst.</p>

  <h2>Wat het kost</h2>
  <p>Bookiz Cloud kost ${money(f.cloudYear)} per jaar exclusief btw (${money(f.cloudYearIncl)} inclusief), de eerste ${f.trialDays} dagen gratis en zonder betaalgegevens. Zelf hosten is gratis. Vergelijk het met andere pakketten op <a href="/vergelijken/">boekhoudprogramma’s vergeleken</a>.</p>

  <h2>Bronnen</h2>
  ${sourceList([SOURCES.claudeConnectors, SOURCES.chatgptMcp], esc)}
`;
}

