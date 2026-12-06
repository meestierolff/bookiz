import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Checks the built site the way a crawler sees it. Every page in the sitemap
 * must exist, have one title, a description, a canonical that points at
 * itself and one h1; its JSON-LD must parse; its internal links and anchors
 * must resolve; no page may be an orphan; llms.txt may only list real pages.
 * Run after `npm run web:build`.
 */
const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'web', 'dist');
const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1] as string));
if (locs.length === 0) throw new Error('sitemap.xml lists no pages');
const origin = (locs[0] as URL).origin;
/** Paths served by the Cloud function, not by static files. */
const DYNAMIC = ['/app', '/mcp', '/oauth', '/k', '/api', '/.well-known'];

const problems: string[] = [];
const notes: string[] = [];
const pages = new Map<string, string>();
const ids = new Map<string, Set<string>>();
const linkedFrom = new Map<string, Set<string>>();

for (const loc of locs) {
  const file = join(dist, loc.pathname, 'index.html');
  if (!existsSync(file)) {
    problems.push(`${loc.pathname}: in the sitemap, but there is no page`);
    continue;
  }
  const html = readFileSync(file, 'utf8');
  pages.set(loc.pathname, html);
  ids.set(loc.pathname, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1] as string)));
}

for (const [path, html] of pages) {
  const titles = [...html.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => m[1] as string);
  if (titles.length !== 1) problems.push(`${path}: ${titles.length} titles`);
  else if ((titles[0] as string).length > 75) notes.push(`${path}: title is ${(titles[0] as string).length} characters; search results may cut it`);
  const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1];
  if (!description) problems.push(`${path}: no meta description`);
  else if (description.length > 175) notes.push(`${path}: description is ${description.length} characters; search results may cut it`);
  const canonical = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1];
  if (canonical !== `${origin}${path}`) problems.push(`${path}: canonical is ${canonical ?? 'missing'}, expected ${origin}${path}`);
  const share = /<meta property="og:image" content="([^"]*)"/.exec(html)?.[1];
  if (!share?.startsWith(`${origin}/`)) problems.push(`${path}: og:image is ${share ?? 'missing'}, expected an image on ${origin}`);
  else if (!existsSync(join(dist, new URL(share).pathname))) problems.push(`${path}: og:image ${share} is not in the build`);
  const h1s = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1s !== 1) problems.push(`${path}: ${h1s} h1 elements`);
  // The privacy statement says the public pages count visits with Vercel Web Analytics.
  const analytics = (html.match(/<script src="\/_vercel\/insights\/script\.js" defer><\/script>/g) ?? []).length;
  if (analytics !== 1) problems.push(`${path}: ${analytics} Web Analytics scripts, expected 1`);
  // One click from any page to signing up: the header's main button goes straight to /app.
  if (!html.includes('<a class="pill pill-orange" href="/app">')) problems.push(`${path}: the header button does not lead to /app`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1] as string);
    } catch {
      problems.push(`${path}: JSON-LD does not parse`);
    }
  }

  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    const href = (m[1] as string).replace(/&amp;/g, '&');
    if (href.startsWith('#')) {
      if (href !== '#top' && !ids.get(path)?.has(href.slice(1))) problems.push(`${path}: anchor ${href} does not exist on the page`);
      continue;
    }
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    const url = new URL(href, origin);
    if (DYNAMIC.some((prefix) => url.pathname === prefix || url.pathname.startsWith(`${prefix}/`))) continue;
    if (/\.[a-z0-9]+$/i.test(url.pathname)) {
      if (!existsSync(join(dist, url.pathname))) problems.push(`${path}: link to a missing file ${href}`);
      continue;
    }
    const target = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
    if (!pages.has(target)) {
      problems.push(`${path}: link to ${href}, which is not a page in the sitemap`);
      continue;
    }
    if (url.hash && !ids.get(target)?.has(decodeURIComponent(url.hash.slice(1)))) problems.push(`${path}: link to ${href}, but that anchor does not exist`);
    if (target !== path) linkedFrom.set(target, (linkedFrom.get(target) ?? new Set()).add(path));
  }
}

for (const path of pages.keys()) {
  if (path !== '/' && !linkedFrom.has(path)) problems.push(`${path}: no other page links to it`);
}

const llms = readFileSync(join(dist, 'llms.txt'), 'utf8');
for (const m of llms.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) {
  const url = new URL(m[1] as string);
  if (url.origin === origin && !pages.has(url.pathname)) problems.push(`llms.txt: ${url.href} is not a page in the sitemap`);
}

// Redirects: every page has a 308 from its path without the slash (Google otherwise picks that as canonical),
// and every fixed redirect target is a real page.
const vercel = JSON.parse(readFileSync(join(dist, '..', '..', 'vercel.json'), 'utf8')) as { redirects: { source: string; destination: string }[] };
const slashRule = vercel.redirects.find((r) => r.destination.endsWith('/:page/'));
const slashPages = new Set(/^\/:page\(([^)]*)\)$/.exec(slashRule?.source ?? '')?.[1]?.split('|') ?? []);
for (const path of pages.keys()) {
  if (path !== '/' && !slashPages.has(path.slice(1, -1))) problems.push(`vercel.json: no redirect from ${path.slice(0, -1)} to ${path}`);
}
for (const redirect of vercel.redirects) {
  const url = new URL(redirect.destination, origin);
  if (url.origin !== origin || redirect.destination.includes('/:')) continue;
  if (!pages.has(url.pathname)) problems.push(`vercel.json: ${redirect.source} redirects to ${url.pathname}, which is not a page`);
  else if (url.hash && !ids.get(url.pathname)?.has(url.hash.slice(1))) problems.push(`vercel.json: ${redirect.source} redirects to ${url.pathname}${url.hash}, but that anchor does not exist`);
}
for (const brand of ['jortt', 'e-boekhouden']) {
  if (!pages.has(`/alternatief/${brand}/`)) problems.push(`vercel.json: /${brand}-alternatief redirects to /alternatief/${brand}/, which is not a page`);
}

for (const note of notes) console.warn(`  note: ${note}`);
if (problems.length > 0) {
  for (const problem of problems) console.error(`  problem: ${problem}`);
  process.exit(1);
}
console.log(`site check: ${pages.size} pages, titles, canonicals, h1, JSON-LD, internal links and llms.txt in order`);
