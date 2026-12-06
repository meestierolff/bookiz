import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { COLUMNS, comparisonTable, loadCompetitors, NOT_STATED, planRow, priceRange, rangeSentence, rows } from '../web/compare.ts';
import { ledgerStart, scenarios } from '../web/landing-data.ts';
import { COMPETITORS } from '../web/sources.ts';

const root = new URL('../', import.meta.url);
// Built once into a folder of its own; other test files build web/dist at the same time.
const dist = `${mkdtempSync(join(tmpdir(), 'bookiz-site-'))}/`;
execFileSync(process.execPath, ['web/build.ts', dist], { cwd: root, stdio: 'pipe' });
const read = (path: string) => readFileSync(join(dist, path), 'utf8');
const facts = { cloudYear: 99, cloudYearIncl: 119.79, trialDays: 30, repoUrl: 'https://github.com/meestierolff/bookiz', siteUrl: 'https://boekiehouder.nl' };

/** Visible text of a page: no scripts, no tags. */
const visible = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');

function allPages(dir = dist): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return allPages(path);
    return name === 'index.html' ? [path] : [];
  });
}

test('competitors.json: every plan has a source and a date, and the loader refuses one without', () => {
  for (const plan of COMPETITORS.plans) {
    assert.match(plan.source, /^https:\/\//, plan.id);
    assert.match(plan.checked_on, /^\d{4}-\d{2}-\d{2}$/, plan.id);
  }
  const broken = { ...COMPETITORS, plans: [{ ...COMPETITORS.plans[0], checked_on: '' }] };
  const file = join(mkdtempSync(join(tmpdir(), 'bookiz-competitors-')), 'competitors.json');
  writeFileSync(file, JSON.stringify(broken));
  assert.throws(() => loadCompetitors(pathToFileURL(file)), /checked_on/);
});

test('comparison: a value the source does not state renders as "niet vermeld", never as a guess', () => {
  const plan = { ...COMPETITORS.plans[0]!, limit: null, bank_link: null, direct_filing: null, vat_stated: null };
  const html = comparisonTable([planRow(COMPETITORS, plan)], (text) => text, 'test');
  assert.equal((html.match(new RegExp(NOT_STATED, 'g')) ?? []).length, 3);
  assert.match(html, /btw niet vermeld/);
});

test('comparison: the price range sentence is built from the same rows as the table', () => {
  const list = rows(COMPETITORS, facts);
  const { min, max } = priceRange(list);
  assert.equal(min, 0);
  assert.equal(max, Math.max(...list.map((row) => row.year)));
  const sentence = rangeSentence(list, 99);
  assert.ok(sentence.includes(`€ ${max.toLocaleString('nl-NL', { minimumFractionDigits: Number.isInteger(max) ? 0 : 2 })}`), sentence);
});

test('built site: every comparison table has the same columns, from competitors.json', () => {
  const header = `<thead><tr>${COLUMNS.map((column) => `<th scope="col">${column}</th>`).join('')}</tr></thead>`;
  const pages = ['index.html', 'vergelijken/index.html', 'moneybird-kosten/index.html', 'goedkoop-boekhoudprogramma-zzp/index.html', 'alternatief/jortt/index.html', 'alternatief/e-boekhouden/index.html'];
  for (const page of pages) {
    const html = read(page);
    assert.ok(html.includes(header), `${page}: comparison columns differ`);
    for (const plan of COMPETITORS.plans.filter((p) => ['moneybird-start', 'eboekhouden-zzp', 'jortt-zzp'].includes(p.id))) {
      assert.ok(html.includes(`href="${plan.source}"`), `${page}: no source link for ${plan.id}`);
    }
    assert.ok(html.includes(`<time datetime="${COMPETITORS.checked_on}">`), `${page}: no read date`);
  }
});

test('homepage: outcome hero, one plan, honest CTAs, no usage-looking counters', () => {
  const html = read('index.html');
  const text = visible(html);
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? '';
  assert.match(h1, /die paar factuurtjes/);
  assert.doesNotMatch(h1, /AI agents/);
  for (const gone of ['OpenClaw', 'Hermes', 'Grok Bot', 'Acht agents', 'video volgt', 'vandaag', 'zet je op de lijst voor Cloud', 'PRESALE', 'AANRADER']) {
    assert.ok(!text.includes(gone), `homepage still says "${gone}"`);
  }
  const ctas = [...html.matchAll(/<a class="(cta-primary|cta-big|plan-btn orange|pill pill-orange)" href="\/app">([^<]*)/g)].map((m) => m[2]?.trim());
  assert.ok(ctas.length >= 4);
  for (const cta of ctas) assert.equal(cta, 'Start 30 dagen gratis');
  assert.match(text, /Geen betaalgegevens nodig/);
  assert.equal((html.match(/class="plan-ring"/g) ?? []).length, 1);
  assert.match(text, /start zodra de samenwerking met een zelfstandige boekhouder rond is/i);
  const data = JSON.parse(/<script type="application\/json" id="bz-data">([\s\S]*?)<\/script>/.exec(html)?.[1] ?? '{}');
  assert.deepEqual(Object.keys(data).sort(), ['assistant', 'scenarios', 'start']);
});

test('built site: no claim that still needs proof, no invented proof, no em dashes', () => {
  for (const file of allPages()) {
    const html = readFileSync(file, 'utf8');
    const text = visible(html);
    const page = file.slice(dist.length);
    // Claims gate (landing/proof/claims-gate-2026-12-05.md): not before the owner confirms the test.
    assert.doesNotMatch(text, /Claude Code/, `${page}: Claude Code self-install is not yet proven`);
    assert.doesNotMatch(text, /\bCSV\b/, `${page}: bank CSV processing is not yet proven`);
    assert.doesNotMatch(text, /je neemt je klanten|zet (mijn|je) klanten.*over/i, `${page}: Moneybird carry-over is not yet proven`);
    assert.doesNotMatch(text, /\d+\s+(tevreden )?(klanten|gebruikers|ondernemers) (gebruiken|gingen je voor)/i, `${page}: invented usage`);
    assert.ok(!text.includes('—'), `${page}: em dash`);
  }
});

test('built site: titles fit in 60 characters and descriptions in 155 as whole sentences, as the search brief asks', () => {
  for (const file of allPages()) {
    const html = readFileSync(file, 'utf8').replace(/&amp;/g, '&');
    const page = file.slice(dist.length);
    const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '';
    const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '';
    assert.ok(title.length <= 60, `${page}: title is ${title.length} characters`);
    assert.ok(description.length <= 155, `${page}: description is ${description.length} characters`);
    assert.match(description, /[.?!]$/, `${page}: description stops mid-sentence`);
  }
});

test('homepage example: rates and the Q4 date come from the rules, not from the copy', () => {
  const text = JSON.stringify(scenarios({ vatHigh: 9, deductiblePct: 50, q4Deadline: '1 maart' }));
  assert.match(text, /€ 850,00 \+ € 76,50 btw = € 926,50/);
  assert.match(text, /50% telt als kosten/);
  assert.match(text, /vóór 1 maart/);
  assert.equal(ledgerStart(9).amount, '+ € 1.090,00');
  const rules = JSON.parse(readFileSync(new URL('rules/nl-2026.json', root), 'utf8')) as { rules: Record<string, { value: number }> };
  assert.ok(read('index.html').includes(`Btw ${rules.rules.btw_tarief_hoog?.value}%`));
});

test('redirects: the old alternative pages land on their rebuilt pages', () => {
  const vercel = JSON.parse(readFileSync(new URL('vercel.json', root), 'utf8')) as { redirects: { source: string; destination: string }[] };
  const rule = vercel.redirects.find((r) => r.source.includes('-alternatief') && r.source.includes('jortt'));
  assert.equal(rule?.destination, 'https://boekiehouder.nl/alternatief/:brand/');
  assert.match(rule?.source ?? '', /\(jortt\|e-boekhouden\)/);
});
