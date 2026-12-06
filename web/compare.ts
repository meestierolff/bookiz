import { readFileSync } from 'node:fs';

/**
 * The one comparison table of the site. Competitor plans come from
 * web/competitors.json (each with the page and the day it was read), Bookiz's
 * own rows from web/site.json. Every page that compares renders through
 * comparisonTable(), so the columns are the same everywhere and a value the
 * source does not state shows as "niet vermeld", never as a guess.
 */
type Esc = (value: string) => string;

export type Plan = {
  id: string;
  vendor: string;
  plan: string;
  /** Per month with yearly billing, as printed; null when the page offers no yearly billing. */
  month_on_year: number | null;
  /** Per month with monthly billing, as printed. */
  month_on_month: number | null;
  /** "excl. btw" when the page says so; null when it is silent. */
  vat_stated: string | null;
  vat_return: boolean | null;
  vat_return_note: string | null;
  direct_filing: boolean | null;
  bank_link: boolean | null;
  bank_link_note: string | null;
  mcp: boolean | null;
  limit: string | null;
  offer: string | null;
  best_for: string;
  source: string;
  field_sources?: Record<string, string>;
  checked_on: string;
};

export type Competitors = {
  checked_on: string;
  vendors: Record<string, { name: string; pricing_url: string }>;
  plans: Plan[];
};

export function loadCompetitors(url: URL): Competitors {
  const data = JSON.parse(readFileSync(url, 'utf8')) as Competitors;
  for (const plan of data.plans) {
    if (!data.vendors[plan.vendor]) throw new Error(`competitors.json: plan ${plan.id} names unknown vendor ${plan.vendor}`);
    if (!/^https:\/\//.test(plan.source)) throw new Error(`competitors.json: plan ${plan.id} has no https source`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(plan.checked_on)) throw new Error(`competitors.json: plan ${plan.id} has no checked_on date`);
    if (plan.month_on_year === null && plan.month_on_month === null) throw new Error(`competitors.json: plan ${plan.id} has no price`);
  }
  return data;
}

export const money = (amount: number): string =>
  `€ ${amount.toLocaleString('nl-NL', { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`;

export const dutchDate = (iso: string): string =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });

/** What a year costs at the lowest regular rate the page prints; promotions are not counted. */
export const yearTotal = (plan: Pick<Plan, 'month_on_year' | 'month_on_month'>): number =>
  Math.round(((plan.month_on_year ?? plan.month_on_month) as number) * 12 * 100) / 100;

/** A row of the table. Bookiz rows are built from site.json; competitor rows from a Plan. */
export type Row = {
  id: string;
  name: string;
  /** Regular price per year, for sorting and for sentences built from the table. */
  year: number;
  price: string;
  vatReturn: boolean | null;
  vatReturnNote: string | null;
  filing: boolean | null;
  bank: boolean | null;
  bankNote: string | null;
  limit: string | null;
  bestFor: string;
  sources: { label: string; url: string }[];
  checkedOn: string | null;
  isBookiz: boolean;
};

export type BookizFacts = { cloudYear: number; cloudYearIncl: number; trialDays: number; repoUrl: string; siteUrl: string };

export function bookizRows(f: BookizFacts): Row[] {
  const shared = {
    vatReturn: true,
    vatReturnNote: 'per rubriek klaargezet',
    filing: false,
    bank: false,
    bankNote: 'betalingen meld je aan je assistent',
    isBookiz: true,
    checkedOn: null,
  };
  return [
    {
      ...shared,
      id: 'bookiz-cloud',
      name: 'Bookiz Cloud',
      year: f.cloudYear,
      price: `${money(f.cloudYear)} excl. btw (${money(f.cloudYearIncl)} incl.). Eerste ${f.trialDays} dagen gratis, zonder betaalgegevens`,
      limit: 'Alleen eenmanszaak met factuurstelsel. Geen kosten per factuur',
      bestFor: 'Beste als je weinig facturen hebt, al met Claude werkt en elke regel wilt kunnen nalezen.',
      sources: [{ label: 'deze site', url: '/#prijzen' }],
    },
    {
      ...shared,
      id: 'bookiz-self-host',
      name: 'Bookiz, zelf hosten',
      year: 0,
      price: `${money(0)}, open source`,
      limit: 'Je installeert het zelf op je eigen computer (Node.js)',
      bestFor: 'Beste als je je gegevens op je eigen computer wilt houden en het zelf kunt installeren.',
      sources: [{ label: 'GitHub', url: f.repoUrl }],
    },
  ];
}

const host = (url: string) => new URL(url).hostname.replace(/^www\./, '');

export function planRow(data: Competitors, plan: Plan): Row {
  const vendor = data.vendors[plan.vendor] as Competitors['vendors'][string];
  const vat = plan.vat_stated ?? 'btw niet vermeld';
  const price =
    plan.month_on_year !== null && plan.month_on_month !== null
      ? `${money(yearTotal(plan))} bij jaarbetaling, ${money(plan.month_on_month * 12)} bij maandbetaling (${vat})`
      : `${money(yearTotal(plan))}: 12 x ${money((plan.month_on_year ?? plan.month_on_month) as number)} (${vat})`;
  const extra = Object.values(plan.field_sources ?? {}).filter((url) => url !== plan.source);
  return {
    id: plan.id,
    name: `${vendor.name} ${plan.plan}`,
    year: yearTotal(plan),
    price: plan.offer ? `${price}. ${plan.offer}` : price,
    vatReturn: plan.vat_return,
    vatReturnNote: plan.vat_return_note,
    filing: plan.direct_filing,
    bank: plan.bank_link,
    bankNote: plan.bank_link_note,
    limit: plan.limit,
    bestFor: plan.best_for,
    sources: [plan.source, ...new Set(extra)].map((url) => ({ label: host(url), url })),
    checkedOn: plan.checked_on,
    isBookiz: false,
  };
}

/** The rows every comparison shows, in this order. */
export const STANDARD_ROWS = ['bookiz-cloud', 'bookiz-self-host', 'moneybird-compact', 'moneybird-start', 'eboekhouden-zzp', 'moneymonk-basis', 'rompslomp-puur-factuur', 'jortt-zzp'];

export function rows(data: Competitors, bookiz: BookizFacts, ids: string[] = STANDARD_ROWS): Row[] {
  const all = new Map<string, Row>([...bookizRows(bookiz), ...data.plans.map((plan) => planRow(data, plan))].map((row) => [row.id, row]));
  return ids.map((id) => {
    const row = all.get(id);
    if (!row) throw new Error(`comparison: no row ${id} in competitors.json or site.json`);
    return row;
  });
}

export const NOT_STATED = 'niet vermeld';

const yesNo = (value: boolean | null, note: string | null): string => {
  if (value === null) return NOT_STATED;
  const word = value ? 'Ja' : 'Nee';
  return note ? `${word}, ${note}` : word;
};

export function filingCell(row: Pick<Row, 'vatReturn' | 'filing' | 'isBookiz'>): string {
  if (row.vatReturn === false) return 'Geen aangifte in dit pakket';
  if (row.isBookiz) return 'Zelf indienen: je neemt de cijfers over in Mijn Belastingdienst Zakelijk';
  if (row.filing === null) return NOT_STATED;
  return row.filing ? 'Direct versturen vanuit het pakket' : 'Zelf indienen';
}

export const COLUMNS = [
  'Pakket',
  'Prijs per jaar (btw zoals vermeld)',
  'Btw-aangifte',
  'Bankkoppeling',
  'Zelf indienen of direct versturen',
  'Limiet',
  'Beste voor',
  'Bron en datum',
] as const;

export function comparisonTable(list: Row[], esc: Esc, caption: string): string {
  const [, price, vat, bank, filing, limit, best, source] = COLUMNS;
  const body = list
    .map((row) => {
      const sources = row.sources.map((s) => `<a href="${esc(s.url)}"${s.url.startsWith('http') ? ' rel="noopener"' : ''}>${esc(s.label)}</a>`).join(', ');
      const date = row.checkedOn ? `, gelezen op <time datetime="${row.checkedOn}">${dutchDate(row.checkedOn)}</time>` : '';
      return `      <tr${row.isBookiz ? ' class="is-bookiz"' : ''}>
        <th scope="row">${esc(row.name)}</th>
        <td data-label="${price}">${esc(row.price)}</td>
        <td data-label="${vat}">${esc(yesNo(row.vatReturn, row.vatReturnNote))}</td>
        <td data-label="${bank}">${esc(yesNo(row.bank, row.bankNote))}</td>
        <td data-label="${filing}">${esc(filingCell(row))}</td>
        <td data-label="${limit}">${esc(row.limit ?? NOT_STATED)}</td>
        <td data-label="${best}">${esc(row.bestFor)}</td>
        <td data-label="${source}" class="src">${sources}${date}</td>
      </tr>`;
    })
    .join('\n');
  return `<div class="cmp-table">
  <table class="rules comparison">
    <caption>${esc(caption)}</caption>
    <thead><tr>${COLUMNS.map((column) => `<th scope="col">${column}</th>`).join('')}</tr></thead>
    <tbody>
${body}
    </tbody>
  </table>
</div>`;
}

/** Sentences built from the same rows, so they cannot drift from the table. */
export function priceRange(list: Row[]): { min: number; max: number } {
  const years = list.map((row) => row.year);
  return { min: Math.min(...years), max: Math.max(...years) };
}

const join = (names: string[]) => (names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} en ${names.at(-1)}`);

/** The cheapest competitor plans that have a bank link, cheapest first. */
export function cheapestWithBank(list: Row[], count = 2): Row[] {
  return list.filter((row) => !row.isBookiz && row.bank === true).sort((a, b) => a.year - b.year).slice(0, count);
}

export function bankAndFilingAdvice(list: Row[]): string {
  const bank = cheapestWithBank(list).map((row) => row.name);
  const both = list.filter((row) => !row.isBookiz && row.bank === true && row.filing === true).map((row) => row.name);
  return `Wil je een bankkoppeling? Dan passen ${join(bank)} beter: dat zijn in deze tabel de goedkoopste met een bankkoppeling. Wil je je btw-aangifte ook direct vanuit het pakket versturen, kijk dan naar ${join(both)}. Bookiz is voor wie liever in Claude werkt en elke regel wil kunnen nalezen.`;
}

export function rangeSentence(list: Row[], cloudYear: number): string {
  const { min, max } = priceRange(list);
  return `Voor een zzp’er met een paar facturen per maand kost een boekhoudprogramma in deze vergelijking tussen ${money(min)} en ${money(max)} per jaar, bij de laagste reguliere prijs. Bookiz Cloud kost ${money(cloudYear)} per jaar. Het verschil zit in wat erbij zit: bankkoppeling, direct indienen en limieten.`;
}
