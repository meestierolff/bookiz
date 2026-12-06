import { loadCompetitors, type Plan } from './compare.ts';

/**
 * Facts on the guide pages that do not come from /rules: deadlines published
 * by the Belastingdienst, how Moneybird handles exports and cancelling, and
 * competitor prices (web/competitors.json). Each one was read at its source on
 * the date next to it. When a page here changes, update the fact and the date
 * together.
 */
export const CHECKED_ON = '2026-11-17';

export const COMPETITORS = loadCompetitors(new URL('./competitors.json', import.meta.url));

export const PRICES_CHECKED_ON = COMPETITORS.checked_on;

export function plan(id: string): Plan {
  const found = COMPETITORS.plans.find((p) => p.id === id);
  if (!found) throw new Error(`web/competitors.json has no plan "${id}", which a page cites`);
  return found;
}

/** A printed monthly rate. The build stops rather than print a price the source does not give. */
function rate(id: string, billing: 'month_on_year' | 'month_on_month'): number {
  const value = plan(id)[billing];
  if (value === null) throw new Error(`web/competitors.json: ${id} has no ${billing}, which a page cites`);
  return value;
}

/** Monthly rates: Moneybird and e-Boekhouden do not state VAT; Jortt excludes VAT. */
export const COMPETITOR_PRICES = {
  moneybird: {
    compactYear: rate('moneybird-compact', 'month_on_year'),
    compactMonth: rate('moneybird-compact', 'month_on_month'),
    startYear: rate('moneybird-start', 'month_on_year'),
    startMonth: rate('moneybird-start', 'month_on_month'),
  },
  eboekhouden: { zzpMonth: rate('eboekhouden-zzp', 'month_on_month') },
  jortt: { zzpYear: rate('jortt-zzp', 'month_on_year'), zzpMonth: rate('jortt-zzp', 'month_on_month') },
};

export const SOURCES = {
  btwDeadlines: {
    url: 'https://www.belastingdienst.nl/wps/wcm/connect/nl/btw/content/uiterste-aangifte-en-betaaldatums',
    label: 'Belastingdienst: wanneer moeten btw-aangifte en betaling binnen zijn',
  },
  ibDeadline: {
    url: 'https://www.belastingdienst.nl/wps/wcm/connect/nl/belastingaangifte/content/wanneer-moet-ik-aangifte-doen',
    label: 'Belastingdienst: wanneer moet de aangifte inkomstenbelasting binnen zijn',
  },
  korAanmelden: {
    url: 'https://www.belastingdienst.nl/wps/wcm/connect/nl/btw/content/aanmelden-kor',
    label: 'Belastingdienst: aanmelden voor de kleineondernemersregeling',
  },
  korAfmelden: {
    url: 'https://www.belastingdienst.nl/wps/wcm/connect/nl/btw/content/afmelden-kor',
    label: 'Belastingdienst: afmelden voor de kleineondernemersregeling',
  },
  moneybirdPrijzen: {
    url: 'https://www.moneybird.nl/prijzen/',
    label: 'Moneybird: prijzen',
  },
  moneybirdPakketten: {
    url: 'https://www.moneybird.nl/helpcenter/nl/articles/207464-pakketten-in-moneybird',
    label: 'Moneybird: pakketten',
  },
  moneybirdNieuwePakketten: {
    url: 'https://www.moneybird.nl/helpcenter/nl/articles/712746-nieuwe-pakketten-per-1-juli',
    label: 'Moneybird: nieuwe pakketten per 1 juli 2026',
  },
  moneybirdBetaalrekening: {
    url: 'https://www.moneybird.nl/helpcenter/nl/articles/224049-moneybird-betaalrekening-opzeggen',
    label: 'Moneybird: Betaalrekening opzeggen',
  },
  eboekhoudenPrijzen: {
    url: 'https://www.e-boekhouden.nl/prijzen',
    label: 'e-Boekhouden.nl: prijzen',
  },
  jorttPrijs: {
    url: 'https://www.jortt.nl/prijs/',
    label: 'Jortt: prijzen',
  },
  eboekhoudenBtw: {
    url: 'https://www.e-boekhouden.nl/functies/btw-aangifte',
    label: 'e-Boekhouden.nl: btw-aangifte',
  },
  moneymonkPrijzen: {
    url: 'https://www.moneymonk.nl/prijzen',
    label: 'MoneyMonk: prijzen',
  },
  rompslompTarieven: {
    url: 'https://rompslomp.nl/tarieven',
    label: 'Rompslomp: tarieven',
  },
  trustpilotMoneybird: {
    url: 'https://nl.trustpilot.com/review/www.moneybird.nl',
    label: 'Trustpilot: reviews over Moneybird',
  },
  privacy: {
    url: '/privacy/',
    label: 'Bookiz: privacyverklaring',
  },
  moneybirdBackup: {
    url: 'https://www.moneybird.nl/helpcenter/nl/articles/207252-back-up-maken-en-je-administratie-bewaren',
    label: 'Moneybird: back-up maken en je administratie bewaren',
  },
  moneybirdOpzeggen: {
    url: 'https://www.moneybird.nl/helpcenter/nl/articles/207468-account-of-pakket-opzeggen-of-verwijderen',
    label: 'Moneybird: account of pakket opzeggen of verwijderen',
  },
  moneybirdAgents: {
    url: 'https://www.moneybird.nl/agents/',
    label: 'Moneybird voor agents (MCP-koppeling)',
  },
  claudeConnectors: {
    url: 'https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp',
    label: 'Claude: eigen connectors (remote MCP) per abonnement',
  },
  chatgptMcp: {
    url: 'https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt',
    label: 'OpenAI: eigen MCP-servers koppelen in ChatGPT',
  },
} as const;

/** The deadlines as the Belastingdienst states them; the year follows from the period. */
export const DEADLINES = {
  q4: '31 januari',
  q1: '30 april',
  ib: '1 mei',
  korWeeks: 4,
} as const;

export type Source = { url: string; label: string };

export const sourceList = (items: Source[], esc: (value: string) => string): string =>
  `<ul class="sources">${items.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ul>`;
