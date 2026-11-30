#!/usr/bin/env node
/**
 * check-source-coverage.mjs — pre-preview coverage gate for the weekly digest.
 *
 * Why this exists: a fetch once classified Lenny's as "needs manual review"
 * because the feed was read through a rendered/truncated view; raw RSS parsing
 * showed two in-range items that should have been included. This script makes
 * that class of miss fail loudly before a build is handed over for preview.
 *
 * What it checks, for every RSS-capable source in sources.md:
 *   1. The source has an explicit coverage classification in the checkpoint.
 *   2. If the source is classified "included", every feed item whose pubDate
 *      falls inside the checkpoint week must either match an external card
 *      (by URL or title) or be documented as skipped in the checkpoint
 *      coverage text (title words must appear there).
 *   3. Sources classified "no new UX-relevant update" list their in-range
 *      items as INFO so the classification can be sanity-checked.
 *   4. Any "needs manual review" entry is a WARNING that must be acknowledged.
 *   5. Every checkpoint card's published_date falls inside the week.
 *
 * Usage: node scripts/check-source-coverage.mjs [--checkpoint drafts/weekly-cards-YYYY-MM-DD.json]
 * Exit: 0 = no undocumented gaps, 1 = gaps or unaudited sources found.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const cpArg = args[args.indexOf('--checkpoint') + 1] || null;

const RSS_SOURCES = [
  { name: "Lenny's Newsletter", feed: 'https://www.lennysnewsletter.com/feed' },
  { name: 'UX Collective', feed: 'https://uxdesign.cc/feed', row: 'Community' },
  // NN/g has no working RSS (404 on /rss.xml and /feed/): audit nngroup.com/articles manually.
  { name: 'Nielsen Norman Group', feed: null },
];
// Coverage rows whose classification may be written under a different label.
const ROW_ALIASES = { 'Community': ['ux collective'], 'UX Collective': ['community'] };
// Every source row in sources.md must appear in one of the coverage buckets.
const ALL_SOURCES = [
  'Anthropic / Claude', 'OpenAI', 'Figma', 'Google Stitch', 'Miro', 'Bolt',
  'YouTube', 'Community', 'Nielsen Norman Group', "Lenny's Newsletter",
  'Google Design', 'Google PAIR', 'UX Collective',
];

function newestCheckpoint() {
  const files = readdirSync(join(ROOT, 'drafts'))
    .filter(f => /^weekly-cards-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
  if (!files.length) { console.error('No drafts/weekly-cards-*.json found'); process.exit(1); }
  return join(ROOT, 'drafts', files.at(-1));
}

const cpPath = cpArg || newestCheckpoint();
const checkpoint = JSON.parse(readFileSync(cpPath, 'utf8'));
const cpText = JSON.stringify(checkpoint).toLowerCase();
const start = new Date(checkpoint.start_date + 'T00:00:00+08:00');
const end = new Date(checkpoint.end_date + 'T23:59:59+08:00');

const cov = checkpoint.coverage?.external || {};
const bucketOf = (name) => {
  const labels = [name.toLowerCase(), ...(ROW_ALIASES[name] || [])];
  const has = (arr = []) => arr.some(e => labels.some(l => e.toLowerCase().startsWith(l)));
  if (has(cov.included)) return 'included';
  if (has(cov.no_new_ux_relevant_update)) return 'none';
  if (has(cov.needs_manual_review)) return 'review';
  return null;
};

const normUrl = (u = '') => u.toLowerCase()
  .replace(/^https?:\/\//, '').replace(/^www\./, '')
  .replace(/[?#].*$/, '').replace(/\/+$/, '');
const normTitle = (t = '') => t.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const cards = checkpoint.external || [];
const cardUrls = cards.map(c => normUrl(c.url));
const cardTitles = cards.map(c => normTitle(c.title));
const cardMatch = (item) =>
  cardUrls.includes(normUrl(item.link)) ||
  cardTitles.some(t => t && (t.includes(normTitle(item.title)) || normTitle(item.title).includes(t)));
const cpNorm = normTitle(cpText);
const documented = (item) => {
  const words = normTitle(item.title).split(' ').filter(w => w.length > 3);
  // Skip is documented when the first two significant title words both appear in the checkpoint text.
  return words.length >= 2 && cpNorm.includes(words[0]) && cpNorm.includes(words[1]);
};

function parseFeed(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => {
    const b = m[1];
    const pick = (tag) => (b.match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`)) || [])[1]?.trim() || '';
    return { title: pick('title'), link: pick('link'), date: new Date(pick('pubDate')) };
  }).filter(it => it.title && !Number.isNaN(+it.date));
}

let errors = 0, warnings = 0;
console.log(`Checkpoint: ${cpPath}`);
console.log(`Week: ${checkpoint.iso_year}-W${checkpoint.iso_week} (${checkpoint.start_date}..${checkpoint.end_date})\n`);

// 5. card dates inside the week
for (const c of cards) {
  const d = new Date(c.published_date + 'T12:00:00+08:00');
  if (d < start || d > end) { console.error(`ERROR card out of week: ${c.title} (${c.published_date})`); errors++; }
}

// 1. every sources.md row classified
for (const name of ALL_SOURCES) {
  if (!bucketOf(name)) { console.error(`ERROR source not classified in coverage: ${name}`); errors++; }
}

// 2-4. RSS cross-check
for (const src of RSS_SOURCES) {
  const cls = bucketOf(src.name);
  if (!src.feed) {
    console.log(`  INFO ${src.name}: no RSS feed; confirm the coverage classification was made from the articles page.`);
    continue;
  }
  let items = [];
  try {
    const res = await fetch(src.feed, { signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    items = parseFeed(await res.text());
  } catch (e) {
    console.log(`WARNING ${src.name}: feed unavailable (${e.message}); verify coverage manually.`);
    warnings++; continue;
  }
  const inRange = items.filter(it => it.date >= start && it.date <= end);
  if (cls === 'included') {
    for (const it of inRange) {
      if (cardMatch(it)) continue;
      if (documented(it)) { console.log(`  skip documented: [${src.name}] ${it.title.slice(0, 70)}`); continue; }
      console.error(`ERROR in-range item neither included nor documented: [${src.name}] ${it.title} (${it.date.toISOString().slice(0, 10)})\n  ${it.link}`);
      errors++;
    }
  } else if (cls === 'none') {
    for (const it of inRange) console.log(`  INFO classified no-update, in-range: [${src.name}] ${it.title.slice(0, 70)} (${it.date.toISOString().slice(0, 10)})`);
  } else if (cls === 'review') {
    // A working feed exposes exact dates, so "manual review" is not a valid end state when items fall in-range.
    if (inRange.length) {
      console.error(`ERROR ${src.name}: marked needs-manual-review but the feed exposes ${inRange.length} dated in-range item(s); include or document-skipped each one.`);
      inRange.forEach(it => console.error(`    - ${it.title.slice(0, 80)} (${it.date.toISOString().slice(0, 10)})`));
      errors++;
    } else {
      console.log(`WARNING ${src.name}: marked needs-manual-review; no in-range feed items found, acknowledge before publish.`);
      warnings++;
    }
  }
}

console.log(`\n${errors} error(s), ${warnings} warning(s).`);
process.exit(errors ? 1 : 0);
