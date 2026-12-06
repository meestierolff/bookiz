/**
 * The example conversation on the landing page. The build renders its first
 * state as static HTML and /site.js replays it. It is a replayed example, not
 * a recording of a real session, and the page labels it that way.
 */
export const DEMO_ASSISTANT = { name: 'Claude', logo: '/logos/claude.png' };

export type Step =
  | { t: 'user'; text: string; attach?: string }
  | { t: 'tool'; text: string; detail: string }
  | { t: 'bot'; text: string };

export type LedgerRow = { icon: string; label: string; code: string; amount: string; tone: 'neutral' | 'plus' | 'btw' };

export type Scenario = { label: string; steps: Step[]; ledger: LedgerRow };

/** The tax figures the example uses. They come from /rules, so the example cannot show an old rate. */
export type DemoFacts = { vatHigh: number; deductiblePct: number; q4Deadline: string };

const eur = (cents: number) => `€ ${(cents / 100).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** The example invoice: ten hours of advice at € 85, btw at the high rate. */
export function demoInvoice(vatHigh: number) {
  const net = 10 * 8500;
  const vat = Math.round((net * vatHigh) / 100);
  return { rate: eur(8500), net: eur(net), vat: eur(vat), total: eur(net + vat) };
}

export function scenarios(facts: DemoFacts): Scenario[] {
  const invoice = demoInvoice(facts.vatHigh);
  return [
    {
      label: 'Bonnetje',
      steps: [
        { t: 'user', attach: 'bon-lunch.jpg', text: 'Lunch met de klant, zelf voorgeschoten.' },
        { t: 'tool', text: 'record_expense', detail: '€ 54,50 · privé betaald' },
        {
          t: 'bot',
          text: `Geboekt als K2026-003: € 54,50, privé betaald. De btw op eten en drinken in de horeca is niet aftrekbaar; ${facts.deductiblePct}% telt als kosten. Upload het origineel één keer via de link die Bookiz geeft, dan staat het in je eigen mailbox.`,
        },
      ],
      ledger: { icon: 'K', label: 'Lunch met klant', code: 'K2026-003 · privé betaald', amount: '− € 54,50', tone: 'neutral' },
    },
    {
      label: 'Factuur',
      steps: [
        { t: 'user', text: 'Maak een factuur voor Klant BV: tien uur advies à 85 euro.' },
        { t: 'tool', text: 'create_invoice', detail: 'concept' },
        { t: 'bot', text: `Concept: ${invoice.net} + ${invoice.vat} btw = ${invoice.total}. Akkoord?` },
        { t: 'user', text: 'Ja, stuur maar op.' },
        { t: 'tool', text: 'finalize_invoice', detail: '2026-014 · pdf' },
        { t: 'tool', text: 'send_invoice', detail: '→ Klant BV' },
        { t: 'bot', text: 'Factuur 2026-014 is definitief en verstuurd. Een kopie staat in je mail.' },
      ],
      ledger: { icon: 'F', label: 'Klant BV · advies', code: '2026-014 · verstuurd', amount: `+ ${invoice.total}`, tone: 'plus' },
    },
    {
      label: 'Btw-aangifte',
      steps: [
        { t: 'user', text: 'Hoe sta ik ervoor?' },
        { t: 'tool', text: 'get_overview', detail: '2026' },
        { t: 'tool', text: 'vat_return', detail: 'Q4 · per rubriek' },
        {
          t: 'bot',
          text: `Btw vierde kwartaal: € 1.473 te betalen, vóór ${facts.q4Deadline}. Eén factuur staat open: Klant BV, ${invoice.total}. De cijfers per rubriek staan klaar om over te nemen.`,
        },
      ],
      ledger: { icon: 'B', label: 'Btw Q4 klaargezet', code: 'rubriek 1a t/m 5g', amount: '€ 1.473', tone: 'btw' },
    },
  ];
}

export function ledgerStart(vatHigh: number): LedgerRow {
  const net = 100000;
  return { icon: 'F', label: 'Studio X · retainer', code: '2026-013 · betaald', amount: `+ ${eur(net + Math.round((net * vatHigh) / 100))}`, tone: 'plus' };
}
