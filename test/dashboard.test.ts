import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { formValuesOf } from '../src/app/business-form.ts';
import { importOpeningState } from '../src/app/switch.ts';
import { createServer } from '../src/server.ts';
import * as expenses from '../src/app/expenses.ts';
import * as invoices from '../src/app/invoices.ts';
import * as reports from '../src/app/reports.ts';
import { dashboardPage } from '../src/cloud/pages.ts';
import type { Account } from '../src/cloud/tenants.ts';
import { SCHEMA_VERSION } from '../src/db.ts';
import * as store from '../src/store.ts';
import { makeCtx, seed, type TestCtx } from './helpers.ts';

type Euros = Record<string, any>;

async function bill(ctx: TestCtx, customer: number, amount: number, issue_date: string) {
  const draft = await invoices.createInvoice(ctx, { contact_id: customer, lines: [{ description: 'Werk', quantity: 1, unit_price: amount }], issue_date });
  return invoices.finalizeInvoice(ctx, draft.draft_id);
}

/** A quarterly filer on 16 November 2026: an unfiled refund in Q2, a nil Q3, a running Q4 with a paid and an unpaid invoice. */
async function books() {
  const ctx = await makeCtx();
  const customer = await seed(ctx);
  await expenses.recordExpense(ctx, {
    date: '2026-05-01',
    vendor: 'HEMA',
    amount: 843.14,
    vat_amount: 146.33,
    category: 'kantoor',
    kind: 'investment',
    useful_life_years: 5,
  });
  const paid = await bill(ctx, customer, 1000, '2026-10-05');
  await invoices.registerPayment(ctx, { number: paid.number as string, paid_on: '2026-10-20' });
  await bill(ctx, customer, 500, '2026-11-02');
  await expenses.recordExpense(ctx, { date: '2026-11-03', vendor: 'Kantoorhandel', amount: 121, vat_amount: 21, category: 'kantoor' });
  return { ctx, customer };
}

test('what to set aside: btw of every open period plus the income-tax indication, the same for the assistant and the page', async () => {
  const { ctx } = await books();
  const q2 = await reports.vatReturn(ctx, { period: '2026-Q2' });
  const q4 = await reports.vatReturn(ctx, { period: '2026-Q4' });
  // 21% of € 1.500 invoiced, less € 21 on the office purchase.
  assert.equal(q4.totaal_te_betalen, 294);
  assert.ok(q2.totaal_te_betalen < 0, 'the investment in Q2 gives btw back');

  const page = await reports.dashboard(ctx);
  assert.deepEqual(
    page.vat.map((row) => [row.period, row.status, row.payable, row.open]),
    [
      ['2026-Q2', 'te laat', q2.totaal_te_betalen, true],
      ['2026-Q3', 'te laat', 0, true],
      ['2026-Q4', 'loopt nog', 294, true],
    ],
  );
  // A refund only counts once it is on the account; the running quarter's btw is never the owner's.
  assert.equal(page.set_aside.btw_cents, 29400);
  assert.equal(page.set_aside.btw_terug_cents, -q2.totaal_te_betalen * 100);

  const year = (await reports.yearReport(ctx, { year: 2026 })) as Euros;
  assert.equal(page.set_aside.inkomstenbelasting_en_zvw_cents, Math.round(year.tax_estimate.reserveren * 100));
  assert.ok((page.set_aside.inkomstenbelasting_en_zvw_cents ?? 0) > 0, 'Zvw is due even when the heffingskortingen cover the income tax');
  assert.equal(page.set_aside.totaal_cents, 29400 + (page.set_aside.inkomstenbelasting_en_zvw_cents ?? 0));

  const overview = (await reports.overview(ctx)) as Euros;
  assert.equal(overview.opzij_zetten.totaal, page.set_aside.totaal_cents / 100);
  assert.equal(overview.opzij_zetten.btw, 294);

  // Profit counts the unpaid invoice and only this year's depreciation, not the € 843 that left the account.
  assert.equal(page.income_tax.report?.winst_cents, Math.round(year.winst * 100));
  assert.equal(page.balance.debtors_cents, 60500);
  assert.equal(page.balance.debtors_count, 1);
  assert.equal(page.invoices.length, 2);
  assert.deepEqual(
    page.expenses.map((e) => [e.ref, e.category, e.receipt]),
    [
      ['K2026-002', 'Kantoorkosten', 'ontbreekt'],
      ['K2026-001', 'Bedrijfsmiddel', 'ontbreekt'],
    ],
  );
});

test('a filed period counts until its payment date, then drops out', async () => {
  const { ctx } = await books();
  await reports.markVatReturnFiled(ctx, { period: '2026-Q2' });
  await reports.markVatReturnFiled(ctx, { period: '2026-Q3' });
  let page = await reports.dashboard(ctx);
  // Q2 and Q3 were due long ago: filed now, Bookiz assumes they are settled.
  assert.deepEqual(
    page.vat.map((row) => [row.period, row.status, row.open]),
    [
      ['2026-Q2', 'aangegeven', false],
      ['2026-Q3', 'aangegeven', false],
      ['2026-Q4', 'loopt nog', true],
    ],
  );
  assert.equal(page.set_aside.btw_terug_cents, 0);

  ctx.setNow('2027-01-05T09:00:00Z');
  await reports.markVatReturnFiled(ctx, { period: '2026-Q4' });
  page = await reports.dashboard(ctx);
  const q4 = page.vat.find((row) => row.period === '2026-Q4');
  assert.equal(q4?.status, 'aangegeven, nog betalen');
  assert.equal(page.set_aside.btw_cents, 29400, 'filed in January, payable by 31 January');
  ctx.setNow('2027-02-01T09:00:00Z');
  assert.equal((await reports.dashboard(ctx)).set_aside.btw_cents, 0);
});

test('in January the page and the reserve stay on last year until this year can be calculated', async () => {
  const { ctx } = await books();
  ctx.setNow('2027-01-05T09:00:00Z');
  let page = await reports.dashboard(ctx);
  assert.equal(page.year, 2026, 'no 2027 documents yet');
  const reserve2026 = page.set_aside.inkomstenbelasting_en_zvw_cents;
  assert.ok(reserve2026 !== null && reserve2026 > 0);

  await expenses.recordExpense(ctx, { date: '2027-01-04', vendor: 'Kantoorhandel', amount: 121, vat_amount: 21 });
  page = await reports.dashboard(ctx);
  assert.equal(page.year, 2027, 'the page follows the new year once it has a document');
  assert.ok('unavailable' in page.income_tax && /nog niet gepubliceerd/.test(String(page.income_tax.unavailable)));
  // The 2027 figures are not published yet, and the 2026 income tax is still to come.
  assert.equal(page.set_aside.year, 2026);
  assert.equal(page.set_aside.inkomstenbelasting_en_zvw_cents, reserve2026);
  assert.deepEqual(page.years, [2026, 2027]);
  assert.equal((await reports.dashboard(ctx, { year: 2026 })).expenses.length, 2);
});

test('the KOR: whether it applies and how close the turnover is to the limit', async () => {
  const ctx = await makeCtx();
  const customer = await seed(ctx, { kor_since: '2026-01-01', vat_id: null });
  const draft = await invoices.createInvoice(ctx, { contact_id: customer, lines: [{ description: 'Werk', quantity: 1, unit_price: 17000 }], issue_date: '2026-10-01' });
  await invoices.finalizeInvoice(ctx, draft.draft_id);
  const page = await reports.dashboard(ctx);
  assert.equal(page.kor.active, true);
  assert.equal(page.kor.turnover_cents, 1700000);
  assert.equal(page.kor.limit_cents, 2000000);
  assert.ok(page.vat.every((row) => row.payable === null), 'nothing to declare under the KOR');
  assert.equal(page.set_aside.btw_cents, 0);
  const html = render(page);
  assert.ok(html.includes('Je gebruikt de kleineondernemersregeling sinds 1 januari 2026'));
  assert.ok(html.includes('85%'));
  assert.ok(html.includes('class="bk-meter warn"'));
});

test('what the assistant changed is listed newest first from the real tool calls, failures included, housekeeping left out', async () => {
  const ctx = await makeCtx();
  const customer = await seed(ctx);
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createServer(ctx).connect(serverSide);
  const client = new Client({ name: 'test', version: '0' });
  await client.connect(clientSide);
  const call = (name: string, args: Record<string, unknown>) => client.callTool({ name, arguments: args });

  await call('record_expense', { date: '2026-11-03', vendor: 'Bakker <b>', amount: 12.1, vat_amount: 1, category: 'representatie' });
  await call('create_invoice', { contact_id: customer, lines: [{ description: 'Werk', quantity: 2, unit_price: 85 }] });
  await call('record_mileage', { date: '2026-11-04', km: 42, description: 'Utrecht naar Zwolle, klantbezoek' });
  await store.logAudit(ctx.db, 'mail_daily', {}, 'reserved');
  const failed = (await call('finalize_invoice', { draft_id: 999 })) as { isError?: boolean };
  assert.ok(failed.isError);
  await call('get_overview', {});

  const page = await reports.dashboard(ctx);
  assert.deepEqual(
    page.activity.map((entry) => [entry.action, entry.detail, entry.ok]),
    [
      ['Factuur definitief gemaakt', 'concept 999', false],
      ['Kilometers geboekt', '42 km', true],
      ['Conceptfactuur gemaakt', '€ 170,00 excl. btw', true],
      ['Uitgave geboekt', 'Bakker <b>, € 12,10', true],
    ],
  );
  assert.match(page.activity[0]!.outcome, /^mislukt: /);
  const html = render(page);
  assert.ok(html.includes('Bakker &lt;b&gt;'));
  assert.ok(!html.includes('Bakker <b>'));
});

test('a year with only a loss, like a fresh test administration: deductions keep their sign', async () => {
  const ctx = await makeCtx();
  ctx.setNow('2026-11-28T10:00:00Z');
  await seed(ctx, { address_line: null, postal_code: null, city: null, kvk_number: null, iban: null });
  await expenses.recordExpense(ctx, { date: '2026-05-01', vendor: 'HEMA', amount: 843.14, vat_amount: 146.33, category: 'kantoor', kind: 'investment' });
  const page = await reports.dashboard(ctx);
  assert.equal(page.income_tax.report?.winst_cents, -9291);
  assert.ok((page.income_tax.report?.mkb_winstvrijstelling_cents ?? 0) < 0);
  assert.equal(page.set_aside.btw_cents, 0);
  assert.equal(page.set_aside.inkomstenbelasting_en_zvw_cents, 0);
  assert.ok(page.set_aside.btw_terug_cents > 0, 'the investment btw comes back once Q2 is filed');
  const overview = await reports.overview(ctx);
  const html = dashboardPage('nonce', {
    account: someone,
    access: true,
    admin: true,
    mcpUrl: 'https://bookiz.test/mcp',
    checkout: { cloud: false, dfy: false },
    overview: overview as Record<string, unknown>,
    missingReceipts: [],
    years: [2026],
    grants: [{ clientId: 'c1', name: 'Claude', since: '2026-11-20T10:00:00Z' }],
    business: { details: await store.getBusiness(ctx.db), form: { values: formValuesOf(null, someone.email), fixed: true } },
    today: page.today,
    books: page,
  });
  assert.ok(html.includes('+\u00a0€\u00a011,80'), 'a negative MKB-winstvrijstelling adds back');
  assert.ok(!/−\u00a0€\u00a0-/.test(html), 'never a minus before a negative amount');
  assert.ok(html.includes('Bedrijfsgegevens aanvullen voordat je kunt factureren'));
  assert.ok(!html.includes('€\u00a0-0,00'));
});

test('invoices taken over from another package are listed, not summed again', async () => {
  const ctx = await makeCtx();
  const customer = await seed(ctx);
  await importOpeningState(ctx, {
    switch_date: '2026-11-01',
    last_invoice_number: { year: 2026, last_used: 14 },
    open_invoices: [{ number: 'MB-2026-0013', contact_id: customer, issue_date: '2026-10-20', due_date: '2026-11-19', net: 1000, vat: 210 }],
    assets: [],
  });
  await bill(ctx, customer, 100, '2026-11-02');
  const page = await reports.dashboard(ctx);
  assert.equal(page.invoices.length, 2);
  assert.equal(page.income_tax.report?.omzet_cents, 10000);
  const html = render(page);
  assert.ok(html.includes('1 definitieve factuur: €\u00a0100,00 excl. btw'));
  assert.ok(html.includes('Daarnaast 1 overgenomen uit je vorige pakket'));
  assert.equal(page.balance.debtors_cents, 121000 + 12100, 'an imported unpaid invoice is still owed');
});

const someone: Account = {
  user_id: '00000000-0000-0000-0000-000000000001',
  email: 'alice@example.test',
  tenant: '0123456789abcdef0123',
  status: 'trial',
  plan: 'cloud',
  trial_ends_at: '2026-12-16T10:00:00.000Z',
  paid_until: null,
  stripe_customer_id: null,
  schema_version: SCHEMA_VERSION,
  created_at: '2026-11-16T10:00:00.000Z',
};

function render(books: reports.Dashboard, grants = [{ clientId: 'c1', name: 'Claude', since: '2026-11-20T10:00:00Z' }]) {
  const details = {
    name: 'Studio Voorbeeld', owner_name: null, address_line: 'Dorpsstraat 1', postal_code: '1234 AB', city: 'Utrecht',
    kvk_number: '12345678', vat_id: 'NL123456789B01', iban: 'NL91ABNA0417164300', email: 'alice@example.test', archive_email: null,
    kor_since: null, kor_until: null, vat_period: 'quarter' as const, payment_term_days: 30, books_start: null,
  };
  return dashboardPage('nonce', {
    account: someone,
    access: true,
    mcpUrl: 'https://bookiz.test/mcp',
    checkout: { cloud: true, dfy: true },
    overview: { business: 'Studio Voorbeeld', btw: {}, invoices: {}, next_actions: ['Niets dringends. De administratie is bij.'] },
    missingReceipts: [],
    years: [2026],
    grants,
    business: { details, form: { values: formValuesOf(details, someone.email), fixed: true } },
    today: books.today,
    books,
  });
}

test('the page shows the pot for the Belastingdienst first, then every part of the books', async () => {
  const { ctx } = await books();
  const page = await reports.dashboard(ctx);
  const html = render(page);
  const order = ['Wat er nu te doen is', 'Opzij zetten voor belasting', '<h2>Btw</h2>', 'Inkomstenbelasting 2026', 'Kleineondernemersregeling (KOR)', 'Inkomsten 2026', 'Uitgaven 2026', 'Balansposten die Bookiz kent'];
  const at = order.map((text) => html.indexOf(text));
  assert.ok(at.every((index, i) => index > 0 && (i === 0 || index > at[i - 1]!)), JSON.stringify(at));
  assert.ok(html.includes(`data-reserve="${page.set_aside.totaal_cents}"`));
  assert.ok(html.includes('wordt niet opgeslagen'), 'the bank balance stays in the browser');
  assert.ok(html.includes('Netto winst na belasting'));
  assert.ok(html.includes('€\u00a0294 betalen'));
  assert.ok(html.includes('Je gebruikt de kleineondernemersregeling niet'));
  assert.ok(html.includes('<main class="app dash">'));
});

test('the books show once the business is set up, also before an assistant is connected', async () => {
  const { ctx } = await books();
  const html = render(await reports.dashboard(ctx), []);
  assert.ok(html.includes('3 · Koppel je AI-assistent'));
  assert.ok(html.includes('Opzij zetten voor belasting'));
  assert.ok(html.indexOf('Koppel je AI-assistent') < html.indexOf('Opzij zetten voor belasting'));
});
