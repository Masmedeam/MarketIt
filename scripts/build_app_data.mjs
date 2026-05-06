import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const dataDir = path.join(root, 'data');
const publicDir = path.join(root, 'public');

async function readJson(file) {
  return JSON.parse(await fs.readFile(path.join(dataDir, file), 'utf8'));
}

async function readJsonl(file) {
  const text = await fs.readFile(path.join(dataDir, file), 'utf8');
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

async function fetchHtml(url) {
  const res = await fetch(url, {
    redirect: 'follow',
    headers: {
      'user-agent': 'Mozilla/5.0 (compatible; MarketIt/1.0)',
      accept: 'text/html,application/xhtml+xml',
    },
  });
  if (!res.ok) throw new Error(`Failed to fetch ${url}`);
  return await res.text();
}

function firstMatch(html, regexes) {
  for (const regex of regexes) {
    const match = html.match(regex);
    if (match?.[1]) return match[1];
  }
  return null;
}

async function resolveLogoUrl(website) {
  if (!website) return null;
  try {
    const homepage = new URL(website);
    const html = await fetchHtml(homepage.href);
    const candidate =
      firstMatch(html, [
        /<img[^>]+(?:class=["'][^"']*logo[^"']*["'][^>]*|[^>]*alt=["'][^"']*logo[^"']*["'][^>]*)src=["']([^"']+)["']/i,
        /<img[^>]+src=["']([^"']+)["'][^>]+(?:class=["'][^"']*logo[^"']*["']|alt=["'][^"']*logo[^"']*["'])/i,
        /<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]+href=["']([^"']+)["']/i,
        /<link[^>]+rel=["']apple-touch-icon[^"']*["'][^>]+href=["']([^"']+)["']/i,
        /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
        /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
      ]) || `${homepage.origin}/favicon.ico`;
    return new URL(candidate, homepage.href).href;
  } catch {
    try {
      const homepage = new URL(website);
      return `https://www.google.com/s2/favicons?domain=${homepage.hostname}&sz=128`;
    } catch {
      return null;
    }
  }
}

async function main() {
  await fs.mkdir(publicDir, { recursive: true });

  const excludedStartups = new Set(['OnSpace']);
  const keepRow = (row) => !excludedStartups.has(row.startupQuery || row.canonicalName);
  const keepKey = (key) => !excludedStartups.has(key);

  const registry = await readJson('startup_registry.json');
  const capital = await readJson('startup_capital_registry.json');
  const websitePages = await readJsonl('startup_website_pages.jsonl');
  const websiteSummary = await readJson('startup_website_summary.json');
  const redditSummary = await readJson('startup_reddit_summary.json');
  const unifiedSummary = await readJson('unified_startup_summary.json');
  const socialSummary = await readJson('startup_social_summary.json');
  const instagramSummary = await readJson('startup_instagram_summary.json');
  const linkedinSummary = await readJson('startup_linkedin_summary.json');
  const tiktokSummary = await readJson('startup_tiktok_summary.json');
  const dataset = await readJsonl('unified_startup_dataset.jsonl');

  const registryWithLogos = {};
  for (const [key, value] of Object.entries(registry)) {
    const logoUrl = await resolveLogoUrl(value.website);
    registryWithLogos[key] = {
      ...value,
      logoUrl,
    };
  }

  const bundle = {
    registry: Object.fromEntries(Object.entries(registryWithLogos).filter(([key]) => keepKey(key))),
    capital: Object.fromEntries(Object.entries(capital).filter(([key]) => keepKey(key))),
    websitePages: websitePages.filter(keepRow),
    websiteSummary: websiteSummary.filter(keepRow),
    redditSummary: redditSummary.filter(keepRow),
    unifiedSummary: unifiedSummary.filter(keepRow),
    socialSummary: socialSummary.filter(keepRow),
    instagramSummary: instagramSummary.filter(keepRow),
    linkedinSummary: linkedinSummary.filter(keepRow),
    tiktokSummary: tiktokSummary.filter(keepRow),
    dataset: dataset.filter(keepRow),
  };

  await fs.writeFile(
    path.join(publicDir, 'app-data.json'),
    `${JSON.stringify(bundle)}\n`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
