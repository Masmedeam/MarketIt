export async function loadText(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.text();
}

export async function loadJson(path) {
  const text = await loadText(path);
  return JSON.parse(text);
}

export async function loadJsonl(path) {
  const text = await loadText(path);
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

export function formatCurrency(value) {
  if (value == null || Number.isNaN(Number(value))) return 'Custom';
  const n = Number(value);
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  return `$${n.toLocaleString('en-US')}`;
}

export function formatCompact(value) {
  if (value == null || Number.isNaN(Number(value))) return '—';
  return Number(value).toLocaleString('en-US');
}

export function titleCase(text) {
  return String(text || '')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function parseMonthlyPrice(text) {
  const match = String(text || '').match(/\$([0-9]+(?:\.[0-9]+)?)/);
  return match ? Number(match[1]) : null;
}

export function channelLabel(channel) {
  if (channel === 'google_ads') return 'Ads';
  return titleCase(channel);
}

export function getPrimaryText(row) {
  return row.headline || row.title || row.description || row.postText || row.content || row.caption || row.text || row.body || '';
}
