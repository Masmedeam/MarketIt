import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const DATA_FILE = path.join(ROOT, 'data', 'startup_ad_campaigns.jsonl');
const ENV_FILE = path.join(ROOT, '.env');
const APIFY_ACTOR = 'silva95gustavo/google-ads-scraper';
const APIFY_ENDPOINT = `https://api.apify.com/v2/acts/${APIFY_ACTOR.replace('/', '~')}/run-sync-get-dataset-items`;

const STARTUPS = [
  { query: 'Replit', match: 'Replit, Inc' },
  { query: 'Bolt', match: 'Bolt' },
  { query: 'Base44', match: 'Base44' },
  { query: 'Lovable', match: 'Lovable' },
  { query: 'v0', match: 'v0' },
  { query: 'Glide', match: 'Glide' },
];

function parseEnv(content) {
  const env = {};
  for (const line of content.split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf('=');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    env[key] = value;
  }
  return env;
}

async function readApiToken() {
  if (process.env.APIFY_TOKEN) return process.env.APIFY_TOKEN;
  try {
    const raw = await fs.readFile(ENV_FILE, 'utf8');
    const env = parseEnv(raw);
    if (env.APIFY_TOKEN) return env.APIFY_TOKEN;
  } catch {
    // ignore
  }
  throw new Error('APIFY_TOKEN is missing from the environment and .env');
}

async function ensureDataDir() {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
}

async function readExistingKeys() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const keys = new Set();
    for (const line of raw.split(/\r?\n/)) {
      if (!line.trim()) continue;
      try {
        const obj = JSON.parse(line);
        if (obj.advertiserId && obj.creativeId) {
          keys.add(`${obj.advertiserId}:${obj.creativeId}`);
        }
      } catch {
        // ignore bad rows
      }
    }
    return keys;
  } catch {
    return new Set();
  }
}

async function findAdvertiserUrl(page, query, match) {
  console.log(`Searching: ${query}`);
  await page.goto('https://adstransparency.google.com/?hl=en&region=US', {
    waitUntil: 'networkidle',
  });
  const input = page.locator('input[type="text"]').first();
  await input.fill(query);
  await page.waitForTimeout(1500);

  const candidateTexts = [match, query];
  for (const text of candidateTexts) {
    const locator = page.getByText(text, { exact: true });
    if (await locator.count()) {
      console.log(`Resolved search result: ${text}`);
      await locator.first().click();
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(1000);
      console.log(`Advertiser page: ${page.url()}`);
      return page.url();
    }
  }

  throw new Error(`Could not resolve advertiser URL for ${query}`);
}

async function apifyScrape(token, advertiserUrl) {
  console.log(`Scraping: ${advertiserUrl}`);
  const input = {
    startUrls: [{ url: advertiserUrl }],
    resultsLimit: 20,
    skipDetails: false,
    ocr: true,
    proxyConfiguration: {
      apifyProxyGroups: [],
      useApifyProxy: true,
    },
  };

  const resp = await fetch(`${APIFY_ENDPOINT}?token=${encodeURIComponent(token)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!resp.ok) {
    throw new Error(`Apify request failed: ${resp.status} ${await resp.text()}`);
  }

  const data = await resp.json();
  console.log(`Received ${data.length} ads`);
  return Array.isArray(data) ? data : [];
}

function normalizeRecord({ startupQuery, advertiserUrl, ad }) {
  const variation = Array.isArray(ad.variations) ? ad.variations[0] ?? null : null;
  return {
    startupQuery,
    collectedAt: new Date().toISOString(),
    advertiserPageUrl: advertiserUrl,
    advertiserId: ad.advertiserId ?? null,
    advertiserName: ad.advertiserName ?? null,
    creativeId: ad.creativeId ?? null,
    format: ad.format ?? null,
    firstShown: ad.firstShown ?? null,
    lastShown: ad.lastShown ?? null,
    numServedDays: ad.numServedDays ?? null,
    creativeRegions: ad.creativeRegions ?? [],
    regionStats: ad.regionStats ?? [],
    adLibraryUrl: ad.adLibraryUrl ?? null,
    previewUrl: ad.previewUrl ?? null,
    headline: variation?.headline ?? null,
    description: variation?.description ?? null,
    clickUrl: variation?.clickUrl ?? null,
    variation: variation ?? null,
    targeting: ad.targeting ?? null,
  };
}

async function appendRecords(records) {
  if (!records.length) return;
  const payload = records.map((r) => JSON.stringify(r)).join('\n') + '\n';
  await fs.appendFile(DATA_FILE, payload, 'utf8');
}

async function main() {
  const token = await readApiToken();
  await ensureDataDir();
  const seen = await readExistingKeys();

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 1200 } });
  const appended = [];

  try {
    for (const startup of STARTUPS) {
      try {
        const advertiserUrl = await findAdvertiserUrl(page, startup.query, startup.match);
        const ads = await apifyScrape(token, advertiserUrl);
        for (const ad of ads) {
          const key = `${ad.advertiserId}:${ad.creativeId}`;
          if (seen.has(key)) continue;
          seen.add(key);
          appended.push(normalizeRecord({ startupQuery: startup.query, advertiserUrl, ad }));
        }
      } catch (err) {
        console.error(`Failed for ${startup.query}:`, err.message);
      }
    }
  } finally {
    await browser.close();
  }

  await appendRecords(appended);
  console.log(JSON.stringify({ appended: appended.length, file: DATA_FILE }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
