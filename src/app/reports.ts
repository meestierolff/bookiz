import { BookizError } from '../errors.ts';
import { CATEGORIES, categoryFor } from '../core/categories.ts';
import { assertDate, daysBetween, periodBounds, periodFor, yearOf } from '../core/dates.ts';
import { toCents } from '../core/money.ts';
import { korActive } from '../core/costs.ts';
import type { Business } from '../core/types.ts';
import { computeVatReturn, type VatReturn } from '../core/vat-return.ts';
import { computeYear, estimateTax } from '../core/year.ts';
import { availableYears, type RuleKey, rulesFor } from '../rules.ts';
import type { Queryable } from '../db.ts';
import * as store from '../store.ts';
import { type Ctx, inEuros, nextPeriod, todayOf, vatDeadline } from './context.ts';
import { needsReceipt, present } from './expenses.ts';
import { draftDueRecurring } from './recurring.ts';
import { summarize } from './invoices.ts';

async function loadBooks(q: Queryable) {
  const business = await store.requireBusiness(q);
  const invoices = await store.listInvoices(q);
  const expenses = await store.listExpenses(q);
  const filings = await store.listFilings(q);
  return { business, invoices, expenses, filings };
}

/** A quarterly filer has no monthly returns, and the other way round. */
function checkPeriod(period: string, business: Business): { from: string; to: string } {
  const bounds = periodBounds(period);
  if (bounds.kind !== business.vat_period) {
    const example = { quarter: '2026-Q4', month: '2026-11', year: '2026' }[business.vat_period];
    const how = { quarter: 'per kwartaal', month: 'per maand', year: 'per jaar' }[business.vat_period];
    throw new BookizError(
      `Je doet ${how} aangifte; "${period}" is geen tijdvak van jou.`,
      `Gebruik een tijdvak zoals ${example}.`,
    );
  }
  return bounds;
}

/** Nothing owed, nothing to reclaim, nothing to report. */
function isEmpty(result: VatReturn): boolean {
  return (
    result['5a_verschuldigde_btw'] === 0 &&
    result['5b_voorbelasting'] === 0 &&
    Object.values(result.rubrieken).every((rubriek) => rubriek.omzet === 0 && rubriek.btw === 0)
  );
}

type Books = Awaited<ReturnType<typeof loadBooks>>;

function returnFor(period: string, books: Books): VatReturn {
  const filing = books.filings.find((candidate) => candidate.period === period);
  // A filed period shows what was filed, whatever has been recorded or reconfigured since.
  if (filing) return filing.figures as unknown as VatReturn;
  return computeVatReturn({ ...books, period, rules: rulesFor(yearOf(periodBounds(period).to)) });
}

/**
 * Ended periods, from the first document on, that still need a return. Under
 * the KOR a period only counts when there is something to report after all.
 */
function duePeriods(books: Books, todayDate: string): string[] {
  const { business, invoices, expenses, filings } = books;
  // What was taken over from another package was declared there; only our own documents open a period.
  const dates = business.books_start
    ? [business.books_start]
    : [...invoices.filter((i) => i.status === 'final' && !i.imported).map((i) => i.issue_date), ...expenses.filter((e) => !e.imported).map((e) => e.date)];
  if (dates.length === 0) return [];
  const filed = new Set(filings.map((filing) => filing.period));
  const years = availableYears();
  const due: string[] = [];
  let period = periodFor(dates.sort()[0] as string, business.vat_period);
  while (periodBounds(period).to < todayDate) {
    const { from, to } = periodBounds(period);
    const exempt =
      korActive(business, from) && korActive(business, to) && (!years.includes(yearOf(to)) || isEmpty(returnFor(period, books)));
    if (!filed.has(period) && !exempt) due.push(period);
    period = nextPeriod(period);
  }
  return due;
}

export async function vatReturn(ctx: Ctx, input: { period?: string | undefined }) {
  const books = await loadBooks(ctx.db);
  const todayDate = todayOf(ctx);
  const period = input.period ?? duePeriods(books, todayDate)[0] ?? periodFor(todayDate, books.business.vat_period);
  const { from, to } = checkPeriod(period, books.business);
  const start = books.business.books_start;
  if (start && to < start) {
    throw new BookizError(
      `Het tijdvak ${period} ligt vóór ${start}, de dag waarop je naar Bookiz bent overgestapt.`,
      'Die aangifte doe je op basis van je oude pakket.',
    );
  }
  const filing = books.filings.find((candidate) => candidate.period === period);
  const result = returnFor(period, books);
  if (start && start > from && !filing) {
    result.warnings.push(
      `Je bent op ${start} overgestapt, midden in dit tijdvak. Deze cijfers dekken alleen de periode vanaf die dag: ` +
        'tel de cijfers van je oude pakket over het eerste deel van het tijdvak erbij voordat je aangifte doet.',
    );
  }
  const deadline = vatDeadline(period);
  const how = filing
    ? 'Deze aangifte is gedaan; dit zijn de vastgelegde cijfers.'
    : result.kor && isEmpty(result)
      ? 'Je gebruikt de KOR en er is niets aan te geven: je doet geen btw-aangifte over dit tijdvak.'
      : result.kor
        ? 'Je gebruikt de KOR, maar in dit tijdvak is er toch btw aan te geven (bijvoorbeeld btw die naar jou is verlegd, of een ' +
          'correctie op een factuur van vóór de KOR). Vraag na afloop van het kwartaal schriftelijk een incidentele aangifte aan ' +
          'bij je belastingkantoor en neem de rubrieken over. Verlegde btw mag je onder de KOR niet aftrekken.'
        : to >= todayDate
          ? `Dit tijdvak loopt nog tot en met ${to}; de cijfers zijn een tussenstand.`
          : 'Log in op Mijn Belastingdienst Zakelijk, open de aangifte omzetbelasting voor dit tijdvak en neem de rubrieken over. ' +
            'Bookiz dient niet zelf in. Roep daarna mark_vat_return_filed aan.';
  return {
    ...result,
    status: filing ? `aangegeven op ${filing.filed_on}` : to >= todayDate ? 'tijdvak loopt nog' : 'nog aangeven',
    deadline_aangifte_en_betaling: deadline,
    days_until_deadline: filing ? null : daysBetween(todayDate, deadline),
    how_to_file: how,
  };
}

/** The figures that filing `period` would freeze; refuses a period that is still running or already filed. */
function fileable(period: string, books: Books, todayDate: string): VatReturn {
  const { to } = checkPeriod(period, books.business);
  if (to >= todayDate) throw new BookizError(`Het tijdvak ${period} is nog niet afgelopen.`);
  if (books.filings.some((filing) => filing.period === period)) {
    throw new BookizError(`De aangifte over ${period} staat al als gedaan geregistreerd.`);
  }
  return returnFor(period, books);
}

/** What the owner confirms before a period is frozen. */
export async function filingQuestion(ctx: Ctx, input: { period: string; filed_on?: string | undefined }): Promise<string> {
  const todayDate = todayOf(ctx);
  const filedOn = assertDate(input.filed_on ?? todayDate, 'datum van aangifte');
  const { totaal_te_betalen: payable } = fileable(input.period, await loadBooks(ctx.db), todayDate);
  return (
    `De btw-aangifte over ${input.period} vastleggen als ingediend op ${filedOn.split('-').reverse().join('-')}? ` +
    (payable >= 0 ? `Te betalen: € ${payable}. ` : `Terug te krijgen: € ${-payable}. `) +
    'Doe dit alleen als je de aangifte echt hebt ingediend; daarna kan in dit tijdvak niets meer wijzigen.'
  );
}

export async function markVatReturnFiled(ctx: Ctx, input: { period: string; filed_on?: string | undefined }) {
  const todayDate = todayOf(ctx);
  const filedOn = assertDate(input.filed_on ?? todayDate, 'datum van aangifte');
  // One transaction behind the business lock: nothing can be booked into the
  // period between calculating the figures and freezing them.
  const figures = await ctx.db.transaction(async (tx) => {
    await store.lockBusiness(tx);
    const computed = fileable(input.period, await loadBooks(tx), todayDate);
    await store.saveFiling(tx, {
      period: input.period,
      filed_on: filedOn,
      figures: computed as unknown as Record<string, unknown>,
      payable_euros: computed.totaal_te_betalen,
    });
    return computed;
  });
  return {
    period: input.period,
    filed_on: filedOn,
    totaal_te_betalen: figures.totaal_te_betalen,
    note:
      `Het tijdvak is afgesloten: de cijfers zijn vastgelegd en documenten in ${input.period} kunnen niet meer wijzigen. ` +
      (figures.totaal_te_betalen > 0
        ? `Betaal € ${figures.totaal_te_betalen} uiterlijk ${vatDeadline(input.period)}; aangeven en betalen zijn twee aparte stappen.`
        : 'Er is niets te betalen.'),
  };
}

export async function overview(ctx: Ctx) {
  const business = await store.getBusiness(ctx.db);
  const todayDate = todayOf(ctx);
  if (!business) {
    return {
      today: todayDate,
      setup: 'nog niet ingericht',
      next_actions: [
        'Vraag de gebruiker naar bedrijfsnaam, adres, KvK-nummer, btw-id en IBAN, en of de KOR van toepassing is. Roep dan setup_business aan.',
      ],
    };
  }
  const year = yearOf(todayDate);
  const actions: string[] = [];
  const due = ctx.locked || !availableYears().includes(year) ? [] : await draftDueRecurring(ctx);
  for (const draft of due) {
    actions.push(`Periodieke factuur voor ${draft.customer} (periode vanaf ${draft.for_date}) staat klaar als concept ${draft.draft_id}: laat controleren en maak definitief.`);
  }
  const books = await loadBooks(ctx.db);
  const { invoices, expenses } = books;
  // Without rules for the running year the past can still be shown and filed.
  const rules = availableYears().includes(year) ? rulesFor(year) : null;
  if (!rules) {
    actions.push(
      `De belastingregels voor ${year} ontbreken (rules/nl-${year}.json). Werk Bookiz bij; tot die tijd kun je niets in ${year} boeken, ` +
        'maar eerdere tijdvakken wel bekijken en afsluiten.',
    );
  }

  // The dashboard shows these to people; the assistant maps them to setup_business through that tool's description.
  const labels = { address_line: 'adres', postal_code: 'postcode', city: 'plaats', kvk_number: 'KvK-nummer', iban: 'IBAN' } as const;
  const missing = (Object.keys(labels) as (keyof typeof labels)[]).filter((f) => !business[f]);
  if (missing.length > 0) actions.push(`Bedrijfsgegevens aanvullen voordat je kunt factureren: ${missing.map((f) => labels[f]).join(', ')}.`);

  const overdue = duePeriods(books, todayDate).map((period) => ({
    period,
    deadline: vatDeadline(period),
    days_until_deadline: daysBetween(todayDate, vatDeadline(period)),
  }));
  const kor = korActive(business, todayDate);
  for (const item of overdue) {
    actions.push(
      item.days_until_deadline < 0
        ? `Btw-aangifte ${item.period} is te laat (deadline was ${item.deadline}).`
        : `Btw-aangifte ${item.period} doen en betalen vóór ${item.deadline} (nog ${item.days_until_deadline} dagen).`,
    );
  }

  const currentPeriod = periodFor(todayDate, business.vat_period);
  const current = rules ? computeVatReturn({ period: currentPeriod, business, invoices, expenses, rules }) : null;

  const unpaid = invoices
    .filter((invoice) => invoice.status === 'final' && !invoice.paid_on)
    .map((invoice) => summarize(invoice, todayDate));
  const late = unpaid.filter((invoice) => invoice.status === 'te laat');
  if (late.length > 0) actions.push(`${late.length} factuur/facturen over de vervaldatum: ${late.map((i) => i.number).join(', ')}.`);
  const drafts = invoices.filter((invoice) => invoice.status === 'draft');
  if (drafts.length > 0) actions.push(`${drafts.length} conceptfactuur/-facturen wachten op akkoord.`);

  const withoutReceipt = expenses.filter(needsReceipt);
  if (withoutReceipt.length > 0) {
    actions.push(`${withoutReceipt.length} uitgave(n) zonder bewijsstuk: ${withoutReceipt.slice(0, 10).map((e) => e.ref).join(', ')}.`);
  }

  const taxYear = await store.getTaxYear(ctx.db, year);
  let report: ReturnType<typeof computeYear> | null = null;
  if (rules) {
    try {
      report = computeYear({ year, business, taxYear, invoices, expenses });
    } catch (error) {
      if (!(error instanceof BookizError)) throw error;
      // Early in a year the yearly figures may not be published; booking goes on without a profit figure.
      actions.push(`Winst en belastingindicatie voor ${year} volgen zodra de Belastingdienst de cijfers heeft gepubliceerd.`);
    }
  }
  const estimate = report ? estimateTax(report, taxYear.wage_income_cents ?? 0) : null;
  if (rules && report && kor) {
    const korLimit = toCents(rules.rules.kor_omzetgrens.value);
    if (report.omzet_cents > korLimit * 0.8) {
      actions.push(`Let op de KOR: de omzet dit jaar is ${Math.round((report.omzet_cents / korLimit) * 100)}% van de grens van € ${rules.rules.kor_omzetgrens.value}.`);
    }
  }

  return inEuros({
    today: todayDate,
    business: business.name,
    kor,
    btw: {
      current_period: currentPeriod,
      tussenstand_te_betalen: kor || !current ? null : current.totaal_te_betalen,
      unfiled_periods: overdue,
    },
    invoices: {
      unpaid_count: unpaid.length,
      unpaid_total_cents: unpaid.reduce((total, invoice) => total + invoice.total_cents, 0),
      overdue: late,
      drafts: drafts.length,
    },
    expenses_without_receipt: withoutReceipt.length,
    opzij_zetten: await setAside(ctx, books, todayDate),
    year_to_date: report && {
      year,
      omzet_cents: report.omzet_cents,
      kosten_cents: report.aftrekbare_kosten_cents + report.afschrijving_cents,
      winst_cents: report.winst_cents,
      reserveren_voor_belasting_cents: estimate?.reserveren_cents ?? null,
      reserve_is_indicatie: true,
      wage_income_known: taxYear.wage_income_cents !== null,
    },
    next_actions: actions.length > 0 ? actions : ['Niets dringends. De administratie is bij.'],
  });
}

export type VatRow = {
  period: string;
  status: 'loopt nog' | 'nog aangeven' | 'te laat' | 'aangegeven, nog betalen' | 'aangegeven';
  /** Whole euros, as on the form: positive to pay, negative to get back. Null when there is nothing to declare or no rules. */
  payable: number | null;
  deadline: string;
  /** Whether this period's money is still on the move, so it belongs in what to set aside. */
  open: boolean;
};

/**
 * Every btw period whose money has not settled: unfiled ended periods, the
 * running one, and filed ones until their payment date (Bookiz never learns
 * that the owner paid). Earlier filed periods of `year` are listed as done.
 */
function vatRows(books: Books, todayDate: string, year: number): VatRow[] {
  const { business, filings } = books;
  const payableOf = (period: string): number | null => {
    if (!availableYears().includes(yearOf(periodBounds(period).to))) return null;
    const result = returnFor(period, books);
    return result.kor && isEmpty(result) ? null : result.totaal_te_betalen;
  };
  const rows: VatRow[] = duePeriods(books, todayDate).map((period) => ({
    period,
    status: vatDeadline(period) < todayDate ? 'te laat' : 'nog aangeven',
    payable: payableOf(period),
    deadline: vatDeadline(period),
    open: true,
  }));
  for (const filing of filings) {
    const deadline = vatDeadline(filing.period);
    const unpaid = deadline >= todayDate;
    if (!unpaid && !filing.period.startsWith(String(year))) continue;
    rows.push({ period: filing.period, status: unpaid ? 'aangegeven, nog betalen' : 'aangegeven', payable: filing.payable_euros, deadline, open: unpaid });
  }
  const running = periodFor(todayDate, business.vat_period);
  const started = !business.books_start || periodBounds(running).to >= business.books_start;
  if (started && !filings.some((filing) => filing.period === running)) {
    const payable = payableOf(running);
    rows.push({ period: running, status: 'loopt nog', payable, deadline: vatDeadline(running), open: payable !== null });
  }
  return rows.sort((a, b) => a.period.localeCompare(b.period));
}

/** What the btw rows add up to: still to pay, and to get back. */
function vatTotals(rows: VatRow[]): { to_pay_cents: number; back_cents: number } {
  const open = rows.filter((row) => row.open && row.payable !== null).map((row) => (row.payable as number) * 100);
  return {
    to_pay_cents: open.filter((amount) => amount > 0).reduce((total, amount) => total + amount, 0),
    back_cents: Math.abs(open.filter((amount) => amount < 0).reduce((total, amount) => total + amount, 0)),
  };
}

/** Profit and the income-tax indication for a year, or why there is none yet. */
async function incomeTaxFor(ctx: Ctx, books: Books, year: number) {
  const taxYear = await store.getTaxYear(ctx.db, year);
  let report: ReturnType<typeof computeYear> | null = null;
  let unavailable: string | null = null;
  try {
    report = computeYear({ year, business: books.business, taxYear, invoices: books.invoices, expenses: books.expenses });
  } catch (error) {
    if (!(error instanceof BookizError)) throw error;
    unavailable = error.message;
  }
  const estimate = report ? estimateTax(report, taxYear.wage_income_cents ?? 0) : null;
  // A loss lowers the tax on a wage, but nothing comes back to set aside.
  const incomeTax = estimate ? Math.max(0, estimate.reserveren_cents) : null;
  return { taxYear, report, unavailable, estimate, incomeTax };
}

/**
 * What to keep apart from the business account, the same figure for the
 * assistant (get_overview) and the owner's page.
 */
async function setAside(ctx: Ctx, books: Books, todayDate: string) {
  let year = defaultYear(books, todayDate);
  let tax = await incomeTaxFor(ctx, books, year);
  // Early in a year its figures may be unpublished, while last year's income tax is still to come.
  if (tax.unavailable && year === yearOf(todayDate) && hasDocuments(books, year - 1)) {
    year -= 1;
    tax = await incomeTaxFor(ctx, books, year);
  }
  const { incomeTax, unavailable } = tax;
  const totals = vatTotals(vatRows(books, todayDate, year));
  return {
    year,
    eerder_jaar: year === yearOf(todayDate) && hasDocuments(books, year - 1) ? year - 1 : null,
    btw_cents: totals.to_pay_cents,
    btw_terug_cents: totals.back_cents,
    inkomstenbelasting_en_zvw_cents: incomeTax,
    totaal_cents: totals.to_pay_cents + (incomeTax ?? 0),
    toelichting:
      'Btw over alle tijdvakken die nog niet zijn aangegeven of betaald, plus een indicatie van inkomstenbelasting en Zvw over de winst van ' +
      `${year} tot nu toe${unavailable ? ` (nog niet te berekenen: ${unavailable})` : ''}, alsof het jaar vandaag eindigt. ` +
      'Een tussenstand: vroeg in het jaar vangen de heffingskortingen de eerste winst op, dus elke nieuwe factuur maakt dit bedrag hoger. ' +
      'Bookiz kent het banksaldo niet en dit is geen belastingadvies.',
  };
}

const documentYears = (books: Books) => [
  ...books.invoices.filter((i) => !i.imported).map((i) => yearOf(i.issue_date)),
  ...books.expenses.filter((e) => !e.voided_at && !e.imported).map((e) => yearOf(e.date)),
];
const hasDocuments = (books: Books, year: number) => documentYears(books).includes(year) && availableYears().includes(year);

/** The year the page opens on: this year once it has a document, else the last year that has one. */
function defaultYear(books: Books, todayDate: string): number {
  const current = yearOf(todayDate);
  const years = documentYears(books).filter((year) => year < current && availableYears().includes(year));
  if (hasDocuments(books, current) || years.length === 0) return current;
  return Math.max(...years);
}

const TOOL_LABELS: Record<string, string> = {
  setup_business: 'Bedrijfsgegevens opgeslagen',
  set_year_facts: 'Gegevens voor de inkomstenbelasting',
  save_contact: 'Klant opgeslagen',
  create_invoice: 'Conceptfactuur gemaakt',
  finalize_invoice: 'Factuur definitief gemaakt',
  send_invoice: 'Factuur verstuurd',
  register_payment: 'Betaling verwerkt',
  credit_invoice: 'Factuur gecrediteerd',
  save_recurring_invoice: 'Periodieke factuur opgeslagen',
  recurring_draft: 'Periodieke factuur klaargezet',
  import_opening_state: 'Overstap ingelezen',
  record_expense: 'Uitgave geboekt',
  record_mileage: 'Kilometers geboekt',
  attach_receipt: 'Bon bewaard',
  upload_receipt: 'Bon geüpload',
  void_expense: 'Uitgave geannuleerd',
  mark_vat_return_filed: 'Btw-aangifte vastgelegd',
};

/** A few recognisable facts from a logged tool call, by the names the tools take; never the whole input. */
function auditDetail(input: unknown): string {
  if (!input || typeof input !== 'object') return '';
  const fields = input as Record<string, unknown>;
  const text = (key: string) => (typeof fields[key] === 'string' || typeof fields[key] === 'number' ? String(fields[key]) : null);
  const euro = (value: number) => `€ ${value.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  // create_invoice and save_recurring_invoice send lines; their sum is what the owner recognises.
  const lines = Array.isArray(fields.lines) ? (fields.lines as { quantity?: unknown; unit_price?: unknown }[]) : null;
  const net = lines?.reduce((total, line) => total + Number(line.quantity ?? 0) * Number(line.unit_price ?? 0), 0);
  return [
    text('ref'),
    text('number'),
    fields.draft_id !== undefined ? `concept ${text('draft_id')}` : null,
    text('vendor'),
    text('name'),
    text('period'),
    text('switch_date') && `overstap per ${text('switch_date')}`,
    typeof fields.amount === 'number' ? euro(fields.amount) : null,
    typeof net === 'number' && Number.isFinite(net) && net !== 0 ? `${euro(net)} excl. btw` : null,
    text('km') && `${text('km')} km`,
    text('year'),
  ]
    .filter(Boolean)
    .join(', ')
    .slice(0, 160);
}

/**
 * Everything the owner's page shows, in cents: what came in and went out, btw
 * per period, the income-tax indication, the KOR, the balance items Bookiz
 * knows, what to set aside, and what the assistant did lately.
 */
export async function dashboard(ctx: Ctx, input: { year?: number | undefined } = {}) {
  const books = await loadBooks(ctx.db);
  const { business, invoices, expenses } = books;
  const todayDate = todayOf(ctx);
  const year = input.year ?? defaultYear(books, todayDate);
  const vat = vatRows(books, todayDate, year);
  const totals = vatTotals(vat);
  const { taxYear, report, unavailable, estimate } = await incomeTaxFor(ctx, books, year);

  const names = new Map<number, string>();
  for (const invoice of invoices) {
    if (yearOf(invoice.issue_date) !== year) continue;
    if (invoice.contact_snapshot) names.set(invoice.id, invoice.contact_snapshot.name);
    else names.set(invoice.id, (await store.getContact(ctx.db, invoice.contact_id).catch(() => null))?.name ?? 'onbekend');
  }
  const inYear = invoices.filter((invoice) => yearOf(invoice.issue_date) === year);
  const unpaid = invoices.filter((invoice) => invoice.status === 'final' && !invoice.paid_on);
  const rules = availableYears().includes(year) ? rulesFor(year) : null;
  const korLimit = rules ? toCents(rules.rules.kor_omzetgrens.value) : null;

  const audit = [...(await store.listAudit(ctx.db, yearOf(todayDate) - 1)), ...(await store.listAudit(ctx.db, yearOf(todayDate)))]
    .filter((entry) => entry.outcome !== 'reserved')
    .slice(-15)
    .reverse();

  return {
    today: todayDate,
    year,
    years: [...new Set([yearOf(todayDate), ...invoices.map((i) => yearOf(i.issue_date)), ...expenses.map((e) => yearOf(e.date))])]
      .filter((y) => availableYears().includes(y))
      .sort(),
    // Always the same figure as get_overview, whichever year the page shows.
    set_aside: await setAside(ctx, books, todayDate),
    vat,
    income_tax: report
      ? { report, estimate, facts: taxYear, net_after_tax_cents: estimate ? report.winst_cents - Math.max(0, estimate.reserveren_cents) : null }
      : { unavailable },
    private_paid_cents: report?.prive_betaald_cents ?? 0,
    kor: {
      active: korActive(business, todayDate),
      since: business.kor_since,
      until: business.kor_until,
      turnover_cents: report?.omzet_cents ?? null,
      limit_cents: korLimit,
      source: rules?.rules.kor_omzetgrens.source ?? null,
    },
    invoices: inYear
      .map((invoice) => ({ ...summarize(invoice, todayDate), customer: names.get(invoice.id) ?? 'onbekend', imported: invoice.imported }))
      .sort((a, b) => b.issue_date.localeCompare(a.issue_date) || b.id - a.id),
    expenses: expenses
      .filter((expense) => yearOf(expense.date) === year)
      .map((expense) => ({
        ref: expense.ref,
        date: expense.date,
        vendor: expense.vendor,
        description: expense.description,
        kind: expense.kind,
        category: expense.kind === 'mileage' ? 'Kilometers eigen auto' : expense.kind === 'investment' ? 'Bedrijfsmiddel' : categoryFor(expense.category).label,
        total_cents: expense.total_cents,
        vat_cents: expense.vat_cents,
        km: expense.km,
        paid_from: expense.paid_from,
        vat_period: expense.vat_period,
        receipt: expense.kind === 'mileage' ? 'n.v.t.' : expense.receipt ? 'bewaard' : 'ontbreekt',
        voided: expense.voided_at !== null,
      }))
      .sort((a, b) => b.date.localeCompare(a.date) || b.ref.localeCompare(a.ref)),
    balance: {
      debtors_cents: unpaid.reduce((total, invoice) => total + invoice.total_cents, 0),
      debtors_count: unpaid.length,
      book_value_cents: report ? report.afschrijvingen.reduce((total, d) => total + d.book_value_end_cents, 0) : null,
      btw_to_pay_cents: totals.to_pay_cents,
      btw_back_cents: totals.back_cents,
    },
    activity: audit.map((entry) => ({
      at: entry.at,
      action: TOOL_LABELS[entry.tool] ?? entry.tool,
      detail: auditDetail(entry.input),
      ok: entry.outcome === 'ok',
      outcome: entry.outcome === 'ok' ? 'gelukt' : entry.outcome.replace(/^error: /, 'mislukt: '),
    })),
  };
}

export type Dashboard = Awaited<ReturnType<typeof dashboard>>;

export async function yearReport(ctx: Ctx, input: { year?: number | undefined }) {
  const { business, invoices, expenses, filings } = await loadBooks(ctx.db);
  const todayDate = todayOf(ctx);
  const year = input.year ?? yearOf(todayDate);
  const taxYear = await store.getTaxYear(ctx.db, year);
  const report = computeYear({ year, business, taxYear, invoices, expenses });
  const estimate = estimateTax(report, taxYear.wage_income_cents ?? 0);
  const yearEnd = `${year}-12-31`;
  const debiteuren = invoices.filter(
    (invoice) => invoice.status === 'final' && invoice.issue_date <= yearEnd && (!invoice.paid_on || invoice.paid_on > yearEnd),
  );
  return inEuros({
    ...report,
    complete: year < yearOf(todayDate) ? 'heel jaar' : `tussenstand tot en met ${todayDate}`,
    facts: {
      hours_criterion: taxYear.hours_criterion,
      starter: taxYear.starter,
      wage_income_cents: taxYear.wage_income_cents,
      change_with: 'set_year_facts',
    },
    balance_items_year_end: {
      debiteuren_cents: debiteuren.reduce((total, invoice) => total + invoice.total_cents, 0),
      boekwaarde_bedrijfsmiddelen_cents: report.afschrijvingen.reduce((total, d) => total + d.book_value_end_cents, 0),
      btw_periods_not_filed: filings.length === 0 ? 'geen aangiftes geregistreerd' : undefined,
      note: 'Banksaldo en privéopnamen kent Bookiz niet; een volledige balans maak je met je bankafschriften of je boekhouder.',
    },
    tax_estimate: estimate ?? 'Voor dit jaar zijn de tarieven van de inkomstenbelasting nog niet in de regelset opgenomen.',
    disclaimer: 'Dit is een berekening volgens de openbare regels in /rules, geen aangifte en geen belastingadvies.',
  });
}

export async function exportBooks(ctx: Ctx, input: { year: number }) {
  const { business, invoices, expenses, filings } = await loadBooks(ctx.db);
  const todayDate = todayOf(ctx);
  const inYear = (date: string) => yearOf(date) === input.year;
  const taxYear = await store.getTaxYear(ctx.db, input.year);
  return {
    ...(inEuros({
      exported_on: todayDate,
      year: input.year,
      business,
      invoices: invoices.filter((invoice) => inYear(invoice.issue_date)),
      expenses: expenses.filter((expense) => inYear(expense.date)).map(present),
      vat_filings: filings.filter((filing) => filing.period.startsWith(String(input.year))),
      year_report: computeYear({ year: input.year, business, taxYear, invoices, expenses }),
      rules: rulesFor(input.year),
    }) as Record<string, unknown>),
    // Tool input is in euros already (the tool boundary), so the log needs no conversion.
    audit_log: await store.listAudit(ctx.db, input.year),
  };
}

export function taxRules(input: { year?: number | undefined; key?: string | undefined }, todayDate: string) {
  const year = input.year ?? yearOf(todayDate);
  const set = rulesFor(year);
  if (input.key) {
    const found = set.rules[input.key as RuleKey];
    if (!found) {
      throw new BookizError(`Onbekende regel "${input.key}".`, `Beschikbaar: ${Object.keys(set.rules).join(', ')}.`);
    }
    return { year, status: set.status, checked_on: set.checked_on, key: input.key, ...found };
  }
  return {
    year,
    status: set.status,
    checked_on: set.checked_on,
    available_years: availableYears(),
    rules: Object.fromEntries(
      Object.entries(set.rules).map(([key, entry]) => [key, { title: entry.title, value: entry.value, unit: entry.unit, source: entry.source }]),
    ),
    expense_categories: CATEGORIES,
    note: 'Vraag één regel op met "key" voor het letterlijke citaat van de bron.',
  };
}
