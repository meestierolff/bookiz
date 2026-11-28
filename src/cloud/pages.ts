import type { BusinessFormErrors, BusinessFormField, BusinessFormValues } from '../app/business-form.ts';
import type { Dashboard } from '../app/reports.ts';
import type { Business } from '../core/types.ts';
import { escapeHtml as esc } from '../http.ts';
import type { Account } from './tenants.ts';

/**
 * The few screens Bookiz Cloud has. The assistant is the interface; these
 * pages exist to sign in, connect the assistant, see where you stand and get
 * your data out. They share /site.css with the public site.
 */
function shell(title: string, body: string, nonce: string, options: { signedIn?: boolean; wide?: boolean } = {}): string {
  const right = options.signedIn
    ? `<form method="post" action="/app/logout"><button class="pill pill-outline" type="submit">Uitloggen</button></form>`
    : `<a class="pill pill-outline" href="/">Terug naar de site</a>`;
  return `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)} | Bookiz</title>
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="preload" href="/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
</head>
<body>
<header class="hdr">
  <div class="hdr-row">
    <a class="brand" href="${options.signedIn ? '/app' : '/'}"><img src="/logo.png" alt="" width="30" height="30"><span>Bookiz</span></a>
    <nav aria-label="Hulp"><a href="/#faq">Vragen</a><a href="/overstappen/">Overstappen</a><a href="mailto:hallo@boekiehouder.nl">Contact</a></nav>
    <div class="hdr-actions">${right}</div>
  </div>
</header>
<main class="app${options.wide ? ' dash' : ''}">
${body}
</main>
</body>
</html>`;
}

const errorLine = (error?: string) => (error ? `<p class="error" role="alert">${esc(error)}</p>` : '');

const PERIOD: Record<string, string> = { quarter: 'per kwartaal', month: 'per maand', year: 'per jaar' };

/**
 * The business details, filled in once. With bookings the period and the KOR
 * are shown as text: they are then not posted, so they cannot change by accident.
 */
function businessForm(values: BusinessFormValues, errors: BusinessFormErrors, fixed: boolean, message?: string): string {
  const field = (name: BusinessFormField, label: string, attrs = '') =>
    `<label for="f-${name}">${label}</label>
  <input class="field" id="f-${name}" name="${name}" value="${esc(values[name])}" ${attrs}>${errors[name] ? `\n  ${errorLine(errors[name])}` : ''}`;
  const radio = (name: BusinessFormField, value: string, label: string) =>
    `<label><input type="radio" name="${name}" value="${value}"${values[name] === value ? ' checked' : ''}> ${label}</label>`;
  const period = fixed
    ? `<p><strong>Btw-aangifte:</strong> ${esc(PERIOD[values.vat_period] ?? values.vat_period)}. Dit staat vast sinds je eerste boeking.</p>`
    : `<fieldset><legend>Btw-aangifte</legend>
  <div class="options">${radio('vat_period', 'quarter', 'per kwartaal')}${radio('vat_period', 'month', 'per maand')}${radio('vat_period', 'year', 'per jaar')}</div>
  <p class="quiet">Kies dit goed: na je eerste boeking kan het niet meer wijzigen.</p>${errors.vat_period ? errorLine(errors.vat_period) : ''}
</fieldset>`;
  const kor = fixed
    ? `<p><strong>KOR:</strong> ${values.kor === 'ja' ? `sinds ${esc(values.kor_since)}` : 'nee'}. Wijzigen via je assistent.</p>`
    : `<fieldset><legend>Kleineondernemersregeling (KOR)</legend>
  <div class="options">${radio('kor', 'nee', 'nee')}${radio('kor', 'ja', 'ja, sinds')}</div>
  <input class="field" id="f-kor_since" name="kor_since" type="date" value="${esc(values.kor_since)}" aria-label="Datum waarop je met de KOR begon">${errors.kor_since ? errorLine(errors.kor_since) : ''}
</fieldset>`;
  return `<form method="post" action="/app/bedrijf" class="card accent bizform">
${errorLine(message)}
  <div class="pair"><div>${field('name', 'Bedrijfsnaam', 'required autocomplete="organization"')}</div><div>${field('owner_name', 'Je naam (onder je e-mails)', 'autocomplete="name"')}</div></div>
  ${field('address_line', 'Adres', 'required autocomplete="street-address"')}
  <div class="pair"><div>${field('postal_code', 'Postcode', 'required autocomplete="postal-code"')}</div><div>${field('city', 'Plaats', 'required autocomplete="address-level2"')}</div></div>
  <div class="pair"><div>${field('kvk_number', 'KvK-nummer', 'required inputmode="numeric"')}</div><div>${field('vat_id', 'Btw-id (niet nodig met de KOR)')}</div></div>
  <div class="pair"><div>${field('iban', 'IBAN', 'required')}</div><div>${field('email', 'E-mail op je facturen', 'required type="email" autocomplete="email"')}</div></div>
  ${period}
  ${kor}
  ${field('payment_term_days', 'Betaaltermijn in dagen', 'inputmode="numeric"')}
  <button class="plan-btn orange" type="submit">Opslaan <span class="raquo">»</span></button>
</form>`;
}

/** The form on its own page: for changes later, and to show what went wrong. */
export function businessPage(
  nonce: string,
  options: { values: BusinessFormValues; errors: BusinessFormErrors; fixed: boolean; message?: string | undefined },
): string {
  return shell(
    'Je bedrijf',
    `<span class="eyebrow">Bookiz Cloud</span>
<h1>Je bedrijf</h1>
<p>Deze gegevens komen op je facturen. Daarna doet je assistent de rest.</p>
${businessForm(options.values, options.errors, options.fixed, options.message)}
<p class="quiet"><a href="/app">Terug naar Mijn Bookiz</a></p>`,
    nonce,
    { signedIn: true },
  );
}

function businessSummary(business: Business): string {
  const tax = business.kor_since && !business.kor_until ? `KOR sinds ${esc(day(business.kor_since))}` : `btw-id ${esc(business.vat_id ?? 'nog niet ingevuld')}`;
  return `<h2>Je bedrijf</h2>
<div class="card"><ul class="todo">
  <li><strong>${esc(business.name)}</strong>${business.address_line ? `, ${esc(business.address_line)}, ${esc(business.postal_code ?? '')} ${esc(business.city ?? '')}` : ''}</li>
  <li>KvK-nummer ${esc(business.kvk_number ?? 'nog niet ingevuld')}, ${tax}</li>
  <li>IBAN ${esc(business.iban ?? 'nog niet ingevuld')}</li>
  <li>Btw-aangifte ${esc(PERIOD[business.vat_period] ?? business.vat_period)}</li>
</ul>
<p class="quiet">Iets wijzigen? Zeg het tegen je assistent, <a href="/app/bedrijf">of pas het hier aan</a>.</p></div>`;
}

export function loginPage(nonce: string, options: { next: string; error?: string | undefined; trialDays?: number }): string {
  return shell(
    'Inloggen',
    `<span class="eyebrow">Bookiz Cloud</span>
<h1>Gratis beginnen of inloggen</h1>
<p>Vul je e-mailadres in. Je krijgt een code per e-mail; een wachtwoord is niet nodig. Nieuw? Dan maken we je account meteen aan: ${options.trialDays ?? 30} dagen gratis, zonder betaalgegevens.</p>
${errorLine(options.error)}
<form method="post" action="/app/login" class="card accent">
  <input type="hidden" name="next" value="${esc(options.next)}">
  <label for="email">E-mailadres</label>
  <input class="field" id="email" name="email" type="email" autocomplete="email" required autofocus>
  <button class="plan-btn orange" type="submit">Stuur mij een code <span class="raquo">»</span></button>
</form>
<p class="quiet">Door in te loggen ga je akkoord met de <a href="/voorwaarden/">voorwaarden</a> en de <a href="/privacy/">privacyverklaring</a>.</p>`,
    nonce,
  );
}

export function codePage(nonce: string, options: { email: string; next: string; error?: string | undefined }): string {
  return shell(
    'Code invullen',
    `<span class="eyebrow">Bookiz Cloud</span>
<h1>Kijk in je mailbox</h1>
<p>Als ${esc(options.email)} een geldig adres is, staat daar nu een code van Bookiz. Die is een kwartier geldig.</p>
${errorLine(options.error)}
<form method="post" action="/app/verify" class="card accent">
  <input type="hidden" name="email" value="${esc(options.email)}">
  <input type="hidden" name="next" value="${esc(options.next)}">
  <label for="code">Code</label>
  <input class="field" id="code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" required autofocus>
  <button class="plan-btn orange" type="submit">Inloggen <span class="raquo">»</span></button>
</form>
<p class="quiet"><a href="/app/login">Ander e-mailadres of nieuwe code</a></p>`,
    nonce,
  );
}

type Overview = Record<string, any>;

/** Kept in step with web/site.json and the Stripe prices. */
const PRICE = { cloud: 99, dfy: 399 } as const;
const CONTACT = 'hallo@boekiehouder.nl';

const euro = (value: unknown) =>
  typeof value === 'number' ? `€ ${value.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'onbekend';
const day = (iso: string) => new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' });

const money = (cents: number | null | undefined) =>
  // `|| 0` turns -0 into 0, which would otherwise print as "€ -0,00".
  typeof cents === 'number' ? `€\u00a0${(cents / 100 || 0).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'n.v.t.';
const wholeEuros = (euros: number) => `€\u00a0${Math.abs(euros).toLocaleString('nl-NL')}`;
const moment = (iso: string) =>
  new Date(iso).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' });
const table = (head: string[], rows: string[][], numeric: number[] = []) =>
  `<div class="table-wrap"><table class="bk-table"><thead><tr>${head.map((h, i) => `<th${numeric.includes(i) ? ' class="num"' : ''}>${h}</th>`).join('')}</tr></thead>
<tbody>${rows.map((row) => `<tr>${row.map((cell, i) => `<td data-label="${head[i]}"${numeric.includes(i) ? ' class="num"' : ''}>${cell}</td>`).join('')}</tr>`).join('\n')}</tbody></table></div>`;

/**
 * The pot for the Belastingdienst. The bank balance is typed on the page and
 * never sent: Bookiz does not know it, and should not have to.
 */
function setAsideCard(books: Dashboard): string {
  const reserve = books.set_aside;
  const incomeTax = reserve.inkomstenbelasting_en_zvw_cents;
  return `<div class="card accent reserve" id="opzij">
  <span class="eyebrow">Opzij zetten voor belasting</span>
  <p class="big">${money(reserve.totaal_cents)}</p>
  <ul class="sums">
    <li><span>Btw die je nog moet betalen</span><strong>${money(reserve.btw_cents)}</strong></li>
    <li><span>Inkomstenbelasting en Zvw over ${reserve.year} tot nu toe (indicatie)</span><strong>${incomeTax === null ? 'nog niet te berekenen' : money(incomeTax)}</strong></li>
    ${reserve.eerder_jaar ? `<li class="quiet"><span>Aanslag inkomstenbelasting over ${reserve.eerder_jaar} nog niet betaald? Houd dat bedrag ook apart: <a href="/app?jaar=${reserve.eerder_jaar}#ib">bekijk ${reserve.eerder_jaar}</a></span></li>` : ''}
    ${reserve.btw_terug_cents > 0 ? `<li class="quiet"><span>Btw die je terugkrijgt (niet meegeteld tot het op je rekening staat)</span><strong>${money(reserve.btw_terug_cents)}</strong></li>` : ''}
  </ul>
  <label for="saldo">Wat staat er nu op je zakelijke rekening?</label>
  <div class="saldo"><span aria-hidden="true">€</span><input class="field" id="saldo" inputmode="decimal" autocomplete="off" placeholder="bijvoorbeeld 4.250,00" data-reserve="${reserve.totaal_cents}"></div>
  <p id="vrij" class="free" aria-live="polite">Vul je saldo in, dan zie je wat je vrij kunt besteden. Het bedrag blijft in je browser en wordt niet opgeslagen.</p>
  <p class="quiet">Btw is nooit van jou: die int je voor de Belastingdienst. De inkomstenbelasting is een indicatie over de winst die tot nu toe geboekt is, alsof het jaar vandaag eindigt. Vroeg in het jaar vangen de heffingskortingen de eerste winst op; elke nieuwe factuur maakt dit bedrag hoger. Geen belastingadvies.</p>
</div>`;
}

function vatSection(books: Dashboard): string {
  const amount = (payable: number | null) =>
    payable === null ? 'n.v.t.' : payable > 0 ? `${wholeEuros(payable)} betalen` : payable < 0 ? `${wholeEuros(payable)} terug` : '€ 0 (nihil)';
  const rows = books.vat.map((row) => [
    `<strong>${esc(row.period)}</strong>`,
    `<span class="tag${row.status === 'te laat' ? ' late' : row.status.startsWith('aangegeven') ? ' ok' : ''}">${esc(row.status)}</span>`,
    amount(row.payable),
    esc(day(row.deadline)),
  ]);
  return `<h2>Btw</h2>
${rows.length > 0 ? table(['Tijdvak', 'Status', 'Bedrag', 'Uiterlijk aangeven en betalen'], rows, [2]) : '<div class="card"><p>Nog geen btw-tijdvakken.</p></div>'}
<p class="quiet">In hele euro's, zoals op het formulier in Mijn Belastingdienst Zakelijk. Bookiz dient niet zelf in en weet niet of je betaald hebt: een aangegeven tijdvak telt mee tot de betaaldatum. Vraag je assistent om de aangifte per rubriek, bijvoorbeeld: “Laat de btw-aangifte ${esc(books.vat[0]?.period ?? '')} zien.”</p>`;
}

function incomeTaxSection(books: Dashboard): string {
  const tax = books.income_tax;
  if (!tax.report) {
    return `<h2 id="ib">Inkomstenbelasting ${books.year}</h2>\n<div class="card"><p>${esc(tax.unavailable ?? 'Nog niet te berekenen.')}</p></div>`;
  }
  const { report, estimate, facts } = tax;
  const line = (label: string, cents: number) => `<tr><td>${label}</td><td class="num">${money(cents)}</td></tr>`;
  // A deduction lowers the next line; on a loss the MKB-winstvrijstelling turns negative and adds back.
  const less = (label: string, cents: number) =>
    `<tr><td>${label}</td><td class="num">${cents > 0 ? `−\u00a0${money(cents)}` : cents < 0 ? `+\u00a0${money(-cents)}` : money(0)}</td></tr>`;
  const steps = [
    line('Omzet (excl. btw)', report.omzet_cents),
    less('Aftrekbare kosten', report.aftrekbare_kosten_cents),
    report.afschrijving_cents ? less('Afschrijvingen', report.afschrijving_cents) : '',
    `<tr class="sum"><td>Winst</td><td class="num">${money(report.winst_cents)}</td></tr>`,
    report.kia_cents ? less('Kleinschaligheidsinvesteringsaftrek', report.kia_cents) : '',
    less('Zelfstandigenaftrek', report.zelfstandigenaftrek_cents),
    report.startersaftrek_cents ? less('Startersaftrek', report.startersaftrek_cents) : '',
    less('MKB-winstvrijstelling', report.mkb_winstvrijstelling_cents),
    `<tr class="sum"><td>Belastbare winst</td><td class="num">${money(report.belastbare_winst_cents)}</td></tr>`,
    estimate ? line('Inkomstenbelasting door je bedrijf (na heffingskortingen)', estimate.extra_inkomstenbelasting_cents) : '',
    estimate ? line('Zvw-bijdrage', estimate.zvw_cents) : '',
    tax.net_after_tax_cents !== null ? `<tr class="sum total"><td>Netto winst na belasting</td><td class="num">${money(tax.net_after_tax_cents)}</td></tr>` : '',
  ].join('');
  const wage = facts.wage_income_cents === null ? 'niet opgegeven, gerekend met € 0' : money(facts.wage_income_cents);
  return `<h2 id="ib">Inkomstenbelasting ${books.year}</h2>
<p class="quiet">${books.year < Number(books.today.slice(0, 4)) ? `Over heel ${books.year}` : `Tussenstand tot en met ${esc(day(books.today))}`}, berekend met de regels van de Belastingdienst voor ${books.year}. Zelfde opbouw als de aangifte: van winst naar belastbare winst, dan de belasting.</p>
<div class="table-wrap"><table class="bk-table steps"><tbody>${steps}</tbody></table></div>
<div class="card"><span class="eyebrow">Hiermee is gerekend</span><ul class="todo">
  <li>Urencriterium gehaald: <strong>${facts.hours_criterion ? 'ja' : 'nee'}</strong></li>
  <li>Startersaftrek: <strong>${facts.starter ? 'ja' : 'nee'}</strong></li>
  <li>Loon uit een baan in ${books.year}: <strong>${esc(wage)}</strong></li>
  ${(estimate?.assumptions ?? []).slice(0, 2).map((a) => `<li>${esc(a)}</li>`).join('')}
  ${report.notes.map((note) => `<li>${esc(note)}</li>`).join('')}
</ul>
<p class="quiet">Klopt iets niet? Zeg het tegen je assistent, bijvoorbeeld: “Ik haal in ${books.year} het urencriterium” of “Mijn loon in ${books.year} is €&nbsp;30.000”.</p></div>`;
}

function korSection(books: Dashboard): string {
  const { kor } = books;
  const limit = kor.limit_cents;
  const turnover = kor.turnover_cents;
  const pct = limit && turnover !== null ? Math.min(100, Math.round((turnover / limit) * 100)) : null;
  const bar = pct === null ? '' : `<div class="bk-meter${pct >= 80 ? ' warn' : ''}" role="img" aria-label="${pct}% van de KOR-grens"><span style="width:${pct}%"></span></div>`;
  const where = `Omzet ${books.year}: <strong>${money(turnover)}</strong> van de grens van ${money(limit)} per kalenderjaar${pct === null ? '' : ` (${pct}%)`}.`;
  const source = kor.source ? ` <a href="${esc(kor.source)}" rel="noopener">Bron: Belastingdienst</a>` : '';
  const text = kor.active
    ? `<p>Je gebruikt de kleineondernemersregeling sinds ${esc(day(kor.since as string))}. Je facturen hebben geen btw en je trekt geen btw af.</p>
<p>${where}${pct !== null && pct >= 80 ? ' Let op: kom je erboven, dan vervalt de KOR vanaf de factuur waarmee je de grens passeert. Bookiz weigert die factuur en zegt het je.' : ''}</p>`
    : `<p>Je gebruikt de kleineondernemersregeling niet${kor.until ? ` meer (gestopt op ${esc(day(kor.until))})` : ''}: je rekent btw en trekt btw af.</p>
<p>${where}</p>`;
  return `<h2>Kleineondernemersregeling (KOR)</h2>
<div class="card">${text}${bar}<p class="quiet">De KOR is een keuze die je bij de Belastingdienst aanvraagt; Bookiz rekent met wat je hebt opgegeven.${source}</p></div>`;
}

function invoicesSection(books: Dashboard): string {
  // Taken over from another package: shown, but counted there, as in omzet and btw.
  const final = books.invoices.filter((invoice) => invoice.status !== 'concept' && !invoice.imported);
  const imported = books.invoices.filter((invoice) => invoice.imported).length;
  const rows = books.invoices.map((invoice) => [
    invoice.number ? `<strong>${esc(invoice.number)}</strong>` : '<em>concept</em>',
    esc(invoice.issue_date),
    `${esc(invoice.customer)}${invoice.imported ? ' <span class="tag">overgenomen</span>' : ''}`,
    money(invoice.net_cents),
    money(invoice.vat_cents),
    `<span class="tag${invoice.status === 'te laat' ? ' late' : invoice.status === 'betaald' ? ' ok' : ''}">${esc(invoice.status)}</span>`,
  ]);
  const net = final.reduce((total, invoice) => total + invoice.net_cents, 0);
  const vat = final.reduce((total, invoice) => total + invoice.vat_cents, 0);
  return `<h2>Inkomsten ${books.year}</h2>
${rows.length > 0
    ? `<p class="quiet">${final.length} definitieve ${final.length === 1 ? 'factuur' : 'facturen'}: ${money(net)} excl. btw, ${money(vat)} btw gefactureerd.${imported > 0 ? ` Daarnaast ${imported} overgenomen uit je vorige pakket; die telden daar al mee.` : ''}</p>
${table(['Factuur', 'Datum', 'Klant', 'Excl. btw', 'Btw', 'Status'], rows, [3, 4])}`
    : `<div class="card"><p>Nog geen facturen in ${books.year}. Zeg tegen je assistent: “Maak een factuur voor …”.</p></div>`}`;
}

function expensesSection(books: Dashboard): string {
  const rows = books.expenses.map((expense) => [
    `<strong>${esc(expense.ref)}</strong>`,
    esc(expense.date),
    `${esc(expense.vendor)}${expense.description ? `<br><small>${esc(expense.description)}</small>` : ''}`,
    `${esc(expense.category)}${expense.paid_from === 'private' ? '<br><small>privé betaald</small>' : ''}`,
    expense.kind === 'mileage' ? `${expense.km ?? 0} km` : money(expense.total_cents),
    expense.kind === 'mileage' ? '' : money(expense.vat_cents),
    expense.voided
      ? '<span class="tag">geannuleerd</span>'
      : `<span class="tag${expense.receipt === 'ontbreekt' ? ' late' : expense.receipt === 'bewaard' ? ' ok' : ''}">${esc(expense.receipt === 'n.v.t.' ? 'geen bon nodig' : `bon ${expense.receipt}`)}</span>`,
  ]);
  const tax = books.income_tax;
  const perCategory =
    tax.report && tax.report.kosten.length > 0
      ? `<div class="card"><span class="eyebrow">Kosten per soort (excl. aftrekbare btw)</span><ul class="sums">${tax.report.kosten
          .map((k) => `<li><span>${esc(k.label)}${k.deductible_cents !== k.cost_cents ? ` <small>(aftrekbaar ${money(k.deductible_cents)})</small>` : ''}</span><strong>${money(k.cost_cents)}</strong></li>`)
          .join('')}${tax.report.afschrijvingen
          .map((d) => `<li><span>Afschrijving ${esc(d.ref)} (${esc(d.description.slice(0, 40))})</span><strong>${money(d.this_year_cents)}</strong></li>`)
          .join('')}</ul></div>`
      : '';
  const privatePaid =
    books.private_paid_cents > 0
      ? `<p class="quiet">Je hebt in ${books.year} ${money(books.private_paid_cents)} aan zakelijke kosten privé voorgeschoten. Dat mag je jezelf terugbetalen van de zakelijke rekening.</p>`
      : '';
  return `<h2>Uitgaven ${books.year}</h2>
${rows.length > 0
    ? `${table(['Nummer', 'Datum', 'Leverancier', 'Soort', 'Bedrag incl. btw', 'Btw', 'Bon'], rows, [4, 5])}${perCategory}${privatePaid}`
    : `<div class="card"><p>Nog geen uitgaven in ${books.year}. Stuur je assistent een foto van een bon.</p></div>`}`;
}

function balanceSection(books: Dashboard): string {
  const b = books.balance;
  return `<h2>Balansposten die Bookiz kent</h2>
<div class="card"><ul class="sums">
  <li><span>Bedrijfsmiddelen (boekwaarde eind ${books.year})</span><strong>${money(b.book_value_cents)}</strong></li>
  <li><span>Nog te ontvangen van klanten (${b.debtors_count} ${b.debtors_count === 1 ? 'factuur' : 'facturen'}, incl. btw)</span><strong>${money(b.debtors_cents)}</strong></li>
  <li><span>Btw terug te krijgen</span><strong>${money(b.btw_back_cents)}</strong></li>
  <li><span>Btw te betalen</span><strong>${money(b.btw_to_pay_cents)}</strong></li>
</ul>
<p class="quiet">Geen volledige balans: je banksaldo en wat je privé opneemt kent Bookiz niet. Die haal je uit je bankafschriften, of je boekhouder maakt de balans.</p></div>`;
}

function activitySection(books: Dashboard): string {
  if (books.activity.length === 0) return '';
  return `<h2>Wat je assistent deed</h2>
<p class="quiet">De laatste wijzigingen in je administratie, nieuwste eerst. Alleen boekingen; vragen en overzichten staan hier niet.</p>
<div class="card"><ul class="log">${books.activity
    .map(
      (entry) =>
        `<li class="${entry.ok ? 'ok' : 'failed'}"><time datetime="${esc(entry.at)}">${esc(moment(entry.at))}</time> <strong>${esc(entry.action)}</strong>${entry.detail ? ` · ${esc(entry.detail)}` : ''} <span class="tag${entry.ok ? ' ok' : ' late'}">${esc(entry.outcome.slice(0, 140))}</span></li>`,
    )
    .join('')}</ul></div>`;
}

/** Everything about the books, on one page. */
function booksSections(books: Dashboard): string {
  const tax = books.income_tax;
  const report = tax.report ?? null;
  const years =
    books.years.length > 1
      ? `<nav class="years" aria-label="Jaar">${books.years
          .map((year) => `<a href="/app?jaar=${year}"${year === books.year ? ' aria-current="page"' : ''}>${year}</a>`)
          .join('')}</nav>`
      : '';
  return `${years}
<div class="figures">
  <div><strong>${money(report?.omzet_cents)}</strong><span>omzet ${books.year} (excl. btw)</span></div>
  <div><strong>${money(report ? report.aftrekbare_kosten_cents + report.afschrijving_cents : null)}</strong><span>kosten ${books.year}</span></div>
  <div><strong>${money(report?.winst_cents)}</strong><span>winst ${books.year}</span></div>
  <div><strong>${money(books.balance.debtors_cents)}</strong><span>nog te ontvangen (${books.balance.debtors_count})</span></div>
</div>
${vatSection(books)}
${incomeTaxSection(books)}
${korSection(books)}
${invoicesSection(books)}
${expensesSection(books)}
${balanceSection(books)}
${activitySection(books)}`;
}

export function dashboardPage(
  nonce: string,
  options: {
    account: Account;
    access: boolean;
    /** One of the operator's own accounts: always open. */
    admin?: boolean;
    mcpUrl: string;
    /** Which plans this account can buy now; false while a subscription is running. */
    checkout: { cloud: boolean; dfy: boolean };
    overview: Overview;
    missingReceipts: { ref: string; vendor: string; date: string; link: string | null }[];
    years: number[];
    grants: { clientId: string; name: string; since: string }[];
    /** The stored details, and the form to fill them in while there are none. */
    business: { details: Business | null; form: { values: BusinessFormValues; fixed: boolean } };
    /** Today in Dutch time, YYYY-MM-DD; picks the switch date the step-2 prompt suggests. */
    today: string;
    /** The full picture of the books, once the business is set up. */
    books?: Dashboard | undefined;
  },
): string {
  const { account, overview } = options;
  const paid = account.status !== 'trial' && account.paid_until !== null && options.access;
  const planName = account.plan === 'dfy' ? 'Done For You' : 'Abonnement';
  const until = account.paid_until ? esc(day(account.paid_until)) : '';
  const chip = options.admin
    ? '<span class="status-chip">Beheerder: altijd toegang</span>'
    : paid
    ? account.status === 'cancelled'
      ? `<span class="status-chip">Opgezegd: je kunt Bookiz gebruiken tot ${until}</span>`
      : `<span class="status-chip">${planName} loopt tot ${until}</span>`
    : options.access
      ? `<span class="status-chip">Gratis op proef tot ${esc(day(account.trial_ends_at))}</span>`
      : account.status === 'trial'
        ? '<span class="status-chip warn">Proefperiode afgelopen: bekijken en exporteren kan nog, boeken niet</span>'
        : '<span class="status-chip warn">Je abonnement is afgelopen: bekijken en exporteren kan nog, boeken niet</span>';
  const buttons = [
    options.checkout.cloud ? `<a class="plan-btn orange" href="/app/betalen?plan=cloud">Neem Bookiz Cloud, € ${PRICE.cloud} per jaar <span class="raquo">»</span></a>` : '',
    options.checkout.dfy ? `<a class="plan-btn outline" href="/app/betalen?plan=dfy">Kies Done For You, € ${PRICE.dfy} per jaar <span class="raquo">»</span></a>` : '',
  ].join('');
  const subscribe = buttons
    ? `<div class="choice">${buttons}</div>
<p class="quiet">Prijzen exclusief btw.${options.checkout.dfy ? ' Done For You start zodra de samenwerking met een zelfstandige boekhouder rond is; tot die start krijg je op verzoek je hele betaling terug.' : ''}</p>`
    : paid
      ? `${account.plan === 'dfy' ? '<div class="card accent"><p><strong>Done For You staat voor je klaar.</strong> We nemen contact met je op zodra de samenwerking met een zelfstandige boekhouder rond is. Tot die start werkt Bookiz Cloud gewoon en krijg je op verzoek je hele betaling terug.</p></div>' : ''}
<p class="quiet">Wisselen of opzeggen? Mail <a href="mailto:${CONTACT}">${CONTACT}</a> vanaf dit adres.</p>`
      : `<p class="quiet">Opnieuw beginnen of iets regelen rond je abonnement? Mail <a href="mailto:${CONTACT}">${CONTACT}</a>.</p>`;

  const isSetUp = overview.setup !== 'nog niet ingericht';
  const btw = overview.btw?.tussenstand_te_betalen;
  const todo = `<div class="card"><span class="eyebrow">Wat er nu te doen is</span><ul class="todo">${((overview.next_actions ?? []) as string[]).map((action) => `<li>${esc(action)}</li>`).join('')}</ul></div>`;
  const books = isSetUp && options.books
    ? `${todo}\n${setAsideCard(options.books)}\n${booksSections(options.books)}`
    : isSetUp
    ? `<div class="figures">
  <div><strong>${btw === null || btw === undefined ? 'n.v.t.' : `€ ${btw}`}</strong><span>btw dit tijdvak (${esc(String(overview.btw?.current_period ?? ''))})</span></div>
  <div><strong>${euro(overview.invoices?.unpaid_total)}</strong><span>openstaande facturen (${overview.invoices?.unpaid_count ?? 0})</span></div>
  <div><strong>${overview.year_to_date ? euro(overview.year_to_date.winst) : 'n.v.t.'}</strong><span>winst dit jaar</span></div>
</div>
<div class="card"><span class="eyebrow">Wat er nu te doen is</span><ul class="todo">${(overview.next_actions as string[]).map((action) => `<li>${esc(action)}</li>`).join('')}</ul></div>`
    : '';
  const receipts =
    options.missingReceipts.length > 0
      ? `<h2>Bonnen die nog ontbreken</h2>
<div class="card"><ul class="todo">${options.missingReceipts
          .map((r) => `<li>${esc(r.ref)}, ${esc(r.vendor)}, ${esc(r.date)}${r.link ? `: <a href="${esc(r.link)}">foto of pdf uploaden</a>` : ''}</li>`)
          .join('')}</ul></div>`
      : '';

  const grants =
    options.grants.length > 0
      ? `<h2>Gekoppelde assistenten</h2>
<div class="card"><ul class="todo">${options.grants
          .map(
            (grant) =>
              `<li>${esc(grant.name)}, sinds ${esc(day(grant.since))} <form method="post" action="/app/revoke" class="inline"><input type="hidden" name="client_id" value="${esc(grant.clientId)}"><button class="linkbutton" type="submit">toegang intrekken</button></form></li>`,
          )
          .join('')}</ul></div>`
      : '';

  const details = options.business.details;
  const connected = options.grants.length > 0;
  // Until the business is filled in and an assistant is connected, the page is a short path of three steps.
  const onboarding = !details || !connected;
  const copy = (text: string, label = 'Kopieer') => `<button class="copy" type="button" data-copy="${esc(text)}">${label}</button>`;
  const prompt = `Ik stap over naar Bookiz per ${day(nextQuarterStart(options.today))}. In de bijlage staat mijn export uit Moneybird. Zet mijn klanten, mijn onbetaalde facturen, mijn laatste factuurnummer en de bedrijfsmiddelen die ik nog afschrijf over naar Bookiz. Laat me eerst zien wat je gaat overzetten.`;

  const connect = `<h2 id="stap-3">${onboarding ? '3 · ' : ''}Koppel je AI-assistent</h2>
<p>Voeg in je assistent een eigen connector toe (ook wel MCP-server genoemd) met dit adres:</p>
<div class="card accent copyrow"><span class="address">${esc(options.mcpUrl)}</span>${copy(options.mcpUrl)}</div>
<div class="card"><ul class="todo">
  <li><strong>Claude</strong> (web, desktop, telefoon): Instellingen, Connectors, eigen connector toevoegen. Plak het adres.</li>
  <li><strong>Claude Code:</strong> <code>claude mcp add --transport http bookiz ${esc(options.mcpUrl)}</code></li>
  <li><strong>ChatGPT:</strong> eigen MCP-servers met schrijfrechten staan alleen open voor Business, Enterprise en Edu, op het web.</li>
  <li><strong>Grok:</strong> grok.com/connectors, nieuwe connector, Custom.</li>
</ul></div>
<p class="quiet">Je assistent vraagt je daarna in te loggen met ${esc(account.email)} en toestemming te geven. Zeg dan: <strong>“Hoe sta ik ervoor?”</strong></p>`;

  const steps = onboarding
    ? `${
        details
          ? `<h2>1 · Je bedrijf</h2>
<div class="card done"><p><strong>${esc(details.name)}</strong> staat erin. <a href="/app/bedrijf">Aanpassen</a></p></div>`
          : `<h2>1 · Je bedrijf</h2>
<p>Vul je gegevens één keer in; ze komen op je facturen.</p>
${businessForm(options.business.form.values, {}, options.business.form.fixed)}`
      }
<h2 id="stap-2">2 · Stap je over?</h2>
<details class="card">
  <summary><strong>Ja, ik kom van Moneybird of een ander pakket</strong></summary>
  <p>Maak in je oude pakket een export van je klanten en je onbetaalde facturen (<a href="/overstappen/moneybird/">zo doe je dat</a>). Sleep die bestanden in Claude en plak dit erbij:</p>
  <p class="prompt">${esc(prompt)}</p>
  ${copy(prompt, 'Kopieer deze tekst')}
</details>
<p class="quiet">Begin je nieuw? Sla deze stap over.</p>
${connect}`
    : '';

  const administration = isSetUp ? `<h2>Je administratie</h2>\n${books}` : '';
  const later = onboarding ? '' : connect;

  const page = `<span class="eyebrow">Bookiz Cloud</span>
<h1>Mijn Bookiz</h1>
<p class="quiet">Ingelogd als ${esc(account.email)}</p>
${chip}
${options.access ? '' : subscribe}
${steps}
${administration}
${receipts}
${later}
${grants}
${!onboarding && details ? businessSummary(details) : ''}
${options.access && buttons ? `<h2>Na je proefperiode</h2>\n${subscribe}` : options.access ? subscribe : ''}

${onboarding ? '' : `<h2>Je gegevens meenemen</h2>
<p><strong>Voor je boekhouder:</strong> een Excel-bestand met een tab Inkomsten (elke factuurregel) en een tab Uitgaven (elke bon), met datums, btw-tarief, bedragen excl. en incl. btw. De kolommen tellen op tot de cijfers in je jaaroverzicht.</p>
${options.years
  .map(
    (year) => `<div class="choice"><a class="plan-btn orange" href="/app/export?year=${year}&amp;format=xlsx">Excel ${year}</a><a class="plan-btn outline" href="/app/export?year=${year}&amp;format=csv&amp;tab=inkomsten">CSV inkomsten ${year}</a><a class="plan-btn outline" href="/app/export?year=${year}&amp;format=csv&amp;tab=uitgaven">CSV uitgaven ${year}</a></div>`,
  )
  .join('')}
<p class="quiet"><strong>Als back-up of om te vertrekken:</strong> alles van één jaar in één bestand, met aangiftes en het jaaroverzicht. Bewaar het; je moet je administratie zeven jaar kunnen tonen.</p>
<div class="choice">${options.years.map((year) => `<a class="plan-btn outline" href="/app/export?year=${year}">Volledige export ${year} (JSON)</a>`).join('')}</div>`}
<script nonce="${nonce}">
const saldo = document.getElementById('saldo');
saldo?.addEventListener('input', () => {
  const out = document.getElementById('vrij');
  // Dutch notation: dots group thousands, a comma marks the cents.
  const typed = saldo.value.replace(/[€\s.]/g, '').replace(',', '.');
  const cents = Math.round(Number(typed) * 100);
  const format = (c) => '€ ' + (c / 100).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (typed === '' || !Number.isFinite(cents)) {
    out.textContent = 'Vul je saldo in, dan zie je wat je vrij kunt besteden. Het bedrag blijft in je browser en wordt niet opgeslagen.';
    out.classList.remove('short');
    return;
  }
  const free = cents - Number(saldo.dataset.reserve);
  out.textContent = free >= 0
    ? 'Na deze reserve vrij (tussenstand): ' + format(free) + '. De rest laat je staan voor de Belastingdienst.'
    : 'Je komt ' + format(-free) + ' tekort om alle belasting te betalen. Neem voorlopig niets op.';
  out.classList.toggle('short', free < 0);
});
for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = 'Gekopieerd';
    } catch {
      button.textContent = 'Selecteer en kopieer zelf';
    }
  });
}
</script>`;
  return shell('Mijn Bookiz', page, nonce, { signedIn: true, wide: Boolean(options.books) });
}

/** The first day of a btw quarter on or after `today` (YYYY-MM-DD): a clean date to switch packages. */
export function nextQuarterStart(today: string): string {
  const [year, month, dayOfMonth] = today.split('-').map(Number) as [number, number, number];
  if (dayOfMonth === 1 && (month - 1) % 3 === 0) return today;
  const next = Math.floor((month - 1) / 3) * 3 + 4;
  return next > 12 ? `${year + 1}-01-01` : `${year}-${String(next).padStart(2, '0')}-01`;
}

export function consentPage(
  nonce: string,
  options: { authorizationId: string; clientName: string; returnTo: { host: string; known: boolean; local: boolean }; email: string },
): string {
  const where = options.returnTo.local
    ? `een programma op je eigen computer (<strong>${esc(options.returnTo.host)}</strong>)`
    : `<strong>${esc(options.returnTo.host)}</strong>`;
  const caution = options.returnTo.known || options.returnTo.local
    ? ''
    : `<p class="error" role="alert">Let op: ${esc(options.returnTo.host)} is geen adres van een assistent die wij kennen. De naam hierboven heeft deze toepassing zelf opgegeven. Ga alleen door als je zeker weet van wie dit adres is.</p>`;
  return shell(
    'Toegang geven',
    `<span class="eyebrow">Assistent koppelen</span>
<h1>Toegang geven tot je administratie</h1>
<p>Een toepassing die zich <strong>${esc(options.clientName)}</strong> noemt wil namens jou (${esc(options.email)}) met Bookiz werken.</p>
${caution}
<div class="card">
  <p>Als je toestemming geeft, kan deze toepassing:</p>
  <ul class="todo">
    <li>je administratie inzien: facturen, uitgaven, relaties en aangiftes;</li>
    <li>boeken: facturen maken en definitief maken, uitgaven en bonnen vastleggen;</li>
    <li>op jouw verzoek facturen per e-mail versturen en een btw-tijdvak afsluiten.</li>
  </ul>
  <p class="quiet">De toegang gaat naar ${where}. Geef alleen toestemming als je zojuist zelf Bookiz aan het koppelen was in je assistent. Kreeg je deze pagina via een link van iemand anders, weiger dan. Je kunt de toegang later intrekken op Mijn Bookiz.</p>
</div>
<form method="post" action="/oauth/consent" class="choice">
  <input type="hidden" name="authorization_id" value="${esc(options.authorizationId)}">
  <button class="plan-btn orange" type="submit" name="decision" value="approve">Toestemming geven</button>
  <button class="plan-btn outline" type="submit" name="decision" value="deny">Weigeren</button>
</form>`,
    nonce,
  );
}

/** After the decision: take the browser back to the assistant. */
export function forwardPage(nonce: string, target: string, host: string): string {
  return shell(
    'Terug naar je assistent',
    `<h1>Je gaat terug naar je assistent</h1>
<p>Gebeurt er niets? <a id="go" href="${esc(target)}">Ga verder naar ${esc(host)}</a>.</p>
<script nonce="${nonce}">location.replace(document.getElementById('go').href);</script>`,
    nonce,
  );
}

export function messagePage(nonce: string, title: string, text: string): string {
  return shell(title, `<h1>${esc(title)}</h1>\n<p>${esc(text)}</p>\n<div class="choice"><a class="plan-btn outline" href="/app">Naar Mijn Bookiz</a></div>`, nonce);
}

export function loginMail(code: string): { subject: string; text: string } {
  return {
    subject: `${code} is je inlogcode voor Bookiz`,
    text: [
      `Je inlogcode voor Bookiz is: ${code}`,
      '',
      'De code is een kwartier geldig. Heb je niet zelf geprobeerd in te loggen, dan kun je deze e-mail negeren.',
      '',
      'Bookiz zal je nooit om deze code vragen via telefoon of chat.',
    ].join('\n'),
  };
}
