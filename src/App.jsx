import React, { useEffect, useMemo, useState } from 'react';
import { channelLabel, formatCompact, getPrimaryText } from './data';
import { Badge } from './components/ui/badge';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Separator } from './components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';

const NAV = [
  { id: 'campaigns', label: 'Campaigns' },
  { id: 'overview', label: 'Overview' },
  { id: 'startups', label: 'Startups' },
];

const CHANNELS = ['google_ads', 'x', 'instagram', 'linkedin', 'tiktok', 'reddit'];

const CHANNEL_COLORS = {
  google_ads: '#2563eb',
  x: '#111111',
  instagram: '#c2410c',
  linkedin: '#0f766e',
  tiktok: '#7c3aed',
  reddit: '#dc2626',
};

const STRATEGY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'founders', label: 'Founders' },
  { id: 'teams', label: 'Teams' },
  { id: 'agencies', label: 'Agencies' },
  { id: 'developers', label: 'Developers' },
];

const ANGLE_FILTERS = [
  { id: 'all', label: 'All angles' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'trust', label: 'Trust' },
  { id: 'proof', label: 'Proof' },
  { id: 'distribution', label: 'Distribution' },
  { id: 'positioning', label: 'Positioning' },
];

const THEME_RULES = [
  { name: 'AI', regex: /\b(ai|agent|agents|prompt|gpt|claude|llm)\b/i },
  { name: 'Speed', regex: /\b(fast|faster|quick|instant|minutes?|launch|ship|build)\b/i },
  { name: 'Free', regex: /\bfree\b|\btrial\b/i },
  { name: 'Credits', regex: /\bcredits?\b|\btokens?\b|\busage-based\b|\bpay-as-you-go\b/i },
  { name: 'No-code', regex: /\bno code\b|\bno-code\b|\bwithout coding\b|\bzero code\b/i },
  { name: 'Enterprise', regex: /\benterprise\b|\bsso\b|\bsaml\b|\bsecurity\b|\bcompliance\b|\bprivate\b/i },
  { name: 'Ownership', regex: /\bexport your code\b|\bown your code\b|\bgithub\b|\bexport code\b/i },
  { name: 'Mobile', regex: /\bmobile\b|\bios\b|\bandroid\b/i },
  { name: 'Web', regex: /\bweb app\b|\bwebsite\b|\bwebsites\b|\blanding page\b/i },
  { name: 'Team', regex: /\bteam\b|\bworkspace\b|\bcollaborator\b|\bshared\b/i },
];

function cleanText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function metricValue(row, keys) {
  for (const key of keys) {
    const value = row?.[key] ?? row?.metrics?.[key] ?? row?.engagement?.[key];
    if (value != null && !Number.isNaN(Number(value))) return Number(value);
  }
  return 0;
}

function topItem(entries, key = 'count') {
  return entries.slice().sort((a, b) => (b[key] || 0) - (a[key] || 0))[0];
}

function sumBy(items, getter) {
  return items.reduce((sum, item) => sum + Number(getter(item) || 0), 0);
}

function groupBy(items, getter) {
  return items.reduce((acc, item) => {
    const key = getter(item);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});
}

function countMap(items, getter) {
  return items.reduce((acc, item) => {
    const key = getter(item);
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

function hashString(value) {
  return String(value || '')
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
}

function startupColor(value) {
  const palette = ['#2563eb', '#0f766e', '#c2410c', '#7c3aed', '#dc2626', '#0f172a'];
  return palette[hashString(value) % palette.length];
}

function StartupLogos({ profiles, selected, onPick }) {
  return (
    <div className="startup-logo-row">
      {profiles.map((profile) => {
        return (
          <button
            key={profile.startup}
            type="button"
            className={profile.startup === selected ? 'startup-logo is-selected' : 'startup-logo'}
            title={profile.startup}
            onClick={() => onPick?.(profile.startup)}
          >
            {profile.logoUrl ? (
              <img className="startup-logo-mark startup-logo-img" src={profile.logoUrl} alt="" aria-hidden="true" />
            ) : (
              <span className="startup-logo-mark" style={{ backgroundColor: startupColor(profile.startup) }}>
                {profile.startup
                  .split(/[^A-Za-z0-9]+/)
                  .filter(Boolean)
                  .map((part) => part[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            )}
            <span className="startup-logo-name">{profile.startup}</span>
          </button>
        );
      })}
    </div>
  );
}

function IconGlyph({ kind }) {
  const common = { viewBox: '0 0 24 24', width: 16, height: 16, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (kind) {
    case 'social':
      return (
        <svg {...common}>
          <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3z" />
        </svg>
      );
    case 'reddit':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M9 12h6" />
          <path d="M10 15c1.3.9 2.7.9 4 0" />
        </svg>
      );
    case 'paid':
      return (
        <svg {...common}>
          <path d="M4 7h16v10H4z" />
          <path d="M8 12h8" />
        </svg>
      );
    case 'capital':
      return (
        <svg {...common}>
          <path d="M4 10h16" />
          <path d="M6 10v8" />
          <path d="M10 10v8" />
          <path d="M14 10v8" />
          <path d="M18 10v8" />
          <path d="M3 18h18" />
          <path d="M12 4l8 4H4l8-4z" />
        </svg>
      );
    case 'price':
      return (
        <svg {...common}>
          <path d="M12 4v16" />
          <path d="M16 7.5c0-1.7-1.8-3-4-3s-4 1.3-4 3 1.5 2.5 4 3 4 1.3 4 3-1.8 3-4 3-4-1.3-4-3" />
        </svg>
      );
    case 'warning':
      return (
        <svg {...common}>
          <path d="M12 4l9 16H3z" />
          <path d="M12 10v4" />
          <path d="M12 17h.01" />
        </svg>
      );
    case 'target':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'eye':
      return (
        <svg {...common}>
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      );
    case 'copy':
      return (
        <svg {...common}>
          <path d="M9 7h10v12H9z" />
          <path d="M5 5h10v12" />
        </svg>
      );
    case 'spark':
    default:
      return (
        <svg {...common}>
          <path d="M12 3l1.5 5.2L19 10l-5.5 1.8L12 17l-1.5-5.2L5 10l5.5-1.8L12 3z" />
        </svg>
      );
  }
}

function StatIcon({ kind }) {
  return (
    <span className="stat-icon">
      <IconGlyph kind={kind} />
    </span>
  );
}

function GoogleAdsLogo() {
  return (
    <span className="google-ads-logo" aria-hidden="true">
      <span className="google-ads-leg google-ads-blue" />
      <span className="google-ads-leg google-ads-green" />
      <span className="google-ads-dot" />
    </span>
  );
}

function CampaignAssetPreview({ strategy }) {
  const [failed, setFailed] = useState(false);
  const assetUrl = `/campaign-assets/${strategy.id}.png`;

  if (failed) {
    return (
      <div className="campaign-asset-placeholder">
        <div className="asset-label">Asset preview</div>
        <h3>{strategy.copy[0]}</h3>
        <p>{strategy.promise}</p>
        <span>{assetUrl}</span>
      </div>
    );
  }

  return (
    <img
      className="campaign-asset-image"
      src={assetUrl}
      alt={`${strategy.title} first campaign asset`}
      onError={() => setFailed(true)}
    />
  );
}

function TriMetricBars({ rows, series }) {
  const max = Math.max(1, ...rows.flatMap((row) => series.map((item) => Number(row[item.key] || 0))));

  return (
    <div className="tri-chart">
      {rows.map((row) => (
        <div className="tri-row" key={row.label}>
          <div className="tri-label">{row.label}</div>
          <div className="tri-bars">
            {series.map((item) => (
              <div className="tri-series" key={item.key}>
                <span className="tri-series-name">{item.label}</span>
                <div className="chart-track">
                  <div
                    className="chart-fill"
                    style={{
                      width: `${Math.max(4, Math.round((Number(row[item.key] || 0) / max) * 100))}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
                <span className="tri-series-value">{formatCompact(Number(row[item.key] || 0))}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function countThemes(texts) {
  const counts = Object.fromEntries(THEME_RULES.map((rule) => [rule.name, 0]));
  for (const text of texts) {
    const source = cleanText(text);
    for (const rule of THEME_RULES) {
      if (rule.regex.test(source)) counts[rule.name] += 1;
    }
  }
  return counts;
}

function orderedThemes(counts) {
  return Object.entries(counts)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));
}

function polarToCartesian(cx, cy, r, angle) {
  const radians = ((angle - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(radians),
    y: cy + r * Math.sin(radians),
  };
}

function describePieSlice(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
  return [`M`, cx, cy, `L`, start.x, start.y, `A`, r, r, 0, largeArcFlag, 0, end.x, end.y, 'Z'].join(' ');
}

function pricingSnapshot(page) {
  const raw = cleanText(`${page?.text || ''} ${page?.markdown || ''}`);
  if (!raw) return { posture: 'unlisted', priceLabel: '—', note: 'No pricing page captured.' };

  const prices = [...new Set((raw.match(/\$[0-9]+(?:\.[0-9]+)?/g) || []).map((value) => value.replace('$', '')))];
  let posture = 'flat';
  if (/credits?|tokens?|usage-based|pay-as-you-go/i.test(raw)) posture = 'credits';
  if (/custom|contact us|talk to sales|quote/i.test(raw)) posture = 'custom';
  if (/free/i.test(raw) && prices.length <= 1) posture = posture === 'flat' ? 'free' : posture;

  const priceLabel = prices.length ? prices.map((value) => `$${value}`).join(' / ') : (posture === 'free' ? 'Free' : posture === 'custom' ? 'Custom' : '—');
  const note = raw.slice(0, 220);

  return { posture, priceLabel, note };
}

function summarizeCapital(capital) {
  if (capital.capitalStatus === 'acquired') return 'Acquired';
  if (String(capital.capitalStatus || '').includes('parent')) return 'Parent backed';
  if (String(capital.capitalStatus || '').includes('insolvent')) return 'Insolvent';
  if (capital.publicFundingFound) return 'Venture backed';
  return 'No public funding';
}

function buildProfile(startup, model) {
  const registry = model.registry[startup] || {};
  const capital = model.capital[startup] || {};
  const website = model.website.find((row) => row.startupQuery === startup) || null;
  const rows = model.dataset.filter((row) => row.startupQuery === startup);
  const ads = rows.filter((row) => row.channel === 'google_ads');
  const socials = rows.filter((row) => ['x', 'instagram', 'linkedin', 'tiktok'].includes(row.channel));
  const reddit = rows.filter((row) => row.channel === 'reddit');
  const channelCounts = Object.fromEntries(CHANNELS.map((channel) => [channel, rows.filter((row) => row.channel === channel).length]));
  const channelsPresent = CHANNELS.filter((channel) => channelCounts[channel] > 0).length;
  const socialLikes = socials.reduce((sum, row) => sum + metricValue(row, ['likes', 'diggCount']), 0);
  const socialViews = socials.reduce((sum, row) => sum + metricValue(row, ['views', 'playCount']), 0);
  const socialReplies = socials.reduce((sum, row) => sum + metricValue(row, ['replies', 'comments', 'commentCount']), 0);
  const socialReposts = socials.reduce((sum, row) => sum + metricValue(row, ['reposts', 'shares', 'shareCount']), 0);
  const redditUpvotes = reddit.reduce((sum, row) => sum + metricValue(row, ['upVotes', 'upvotes']), 0);
  const redditComments = reddit.reduce((sum, row) => sum + metricValue(row, ['numberOfComments', 'comments']), 0);
  const earnedAttention = socialLikes + redditUpvotes;
  const discussion = socialReplies + redditComments;

  const allTexts = rows.map((row) => getPrimaryText(row));
  const adThemes = orderedThemes(countThemes(ads.map((row) => getPrimaryText(row))));
  const socialThemes = orderedThemes(countThemes(socials.map((row) => getPrimaryText(row))));
  const websiteThemes = orderedThemes(countThemes([website?.text, website?.markdown]));
  const allThemes = orderedThemes(countThemes(allTexts.concat([website?.text, website?.markdown])));
  const pricing = pricingSnapshot(website);

  const topAd = topItem(
    ads.map((row) => ({
      row,
      count: (getPrimaryText(row).length || 0) + ((row.description || '').length || 0),
    }))
  )?.row || ads[0] || null;

  const topSocial = topItem(
    socials.map((row) => ({
      row,
      count: row.metrics?.likes || 0,
    }))
  )?.row || socials[0] || null;

  const topReddit = topItem(
    reddit.map((row) => ({
      row,
      count: row.upVotes || 0,
    }))
  )?.row || reddit[0] || null;

  const attentionScore = earnedAttention;

  const blindspots = [];
  if (!ads.length) blindspots.push('no paid footprint');
  if (!socials.length) blindspots.push('thin social proof');
  if (!reddit.length) blindspots.push('quiet Reddit presence');
  if (pricing.posture === 'credits') blindspots.push('usage math');
  if (pricing.posture === 'custom') blindspots.push('quote-led pricing');
  if (capital.capitalStatus === 'acquired') blindspots.push('not independent');
  if (String(capital.capitalStatus || '').includes('parent')) blindspots.push('parent-product');
  if (!capital.publicFundingFound && capital.capitalStatus !== 'acquired') blindspots.push('no public funding trail');
  if ((adThemes[0]?.name || '') !== (websiteThemes[0]?.name || '') && websiteThemes.length) blindspots.push('ad / website mismatch');
  if (channelsPresent < 3) blindspots.push('narrow channel mix');
  if (ads.length >= 8 && socialLikes < 250) blindspots.push('paid-heavy, low social pull');
  if (!ads.length && redditUpvotes > 5000) blindspots.push('unowned demand');
  if (socialViews > 50000 && socialLikes < 500) blindspots.push('reach without affinity');
  if (discussion > 5000 && socialLikes < 500) blindspots.push('conversation without owned audience');

  const attack = buildAttack(startup, blindspots, pricing.posture, capital.capitalStatus);
  const capitalLabel = summarizeCapital(capital);

  return {
    startup,
    registry,
    logoUrl: registry.logoUrl || null,
    capital,
    website,
    ads,
    socials,
    reddit,
    rows,
    channelCounts,
    channelsPresent,
    adThemes,
    socialThemes,
    websiteThemes,
    allThemes,
    pricing,
    topAd,
    topSocial,
    topReddit,
    attentionScore,
    socialLikes,
    socialViews,
    socialReplies,
    socialReposts,
    redditUpvotes,
    redditComments,
    earnedAttention,
    discussion,
    capitalLabel,
    blindspots,
    attack,
  };
}

function buildAttack(startup, blindspots, pricingPosture, capitalStatus) {
  const ideas = [];
  const has = (label) => blindspots.includes(label);

  if (has('usage math') || has('quote-led pricing')) ideas.push('Lead with a fixed price and remove billing ambiguity.');
  if (has('ad / website mismatch')) ideas.push('Match the landing page to the ad promise instead of adding more features.');
  if (has('thin social proof')) ideas.push('Show shipping proof: one build, one result, one outcome.');
  if (has('quiet Reddit presence')) ideas.push('Seed founder-led posts and honest build logs where builders talk.');
  if (has('no paid footprint')) ideas.push('Use paid search to own the highest-intent keyword cluster.');
  if (has('not independent') || has('parent-product')) ideas.push('Position as the independent alternative for teams that want control.');
  if (has('no public funding trail')) ideas.push('Use credibility signals: customer logos, demos, and concrete deliverables.');
  if (pricingPosture === 'credits') ideas.push('Sell predictability, not credits.');
  if (!ideas.length) ideas.push('Attack the generic AI-builder story with one vertical use case.');

  return ideas.slice(0, 3);
}

function buildCampaignPropositions(profiles) {
  const templates = [
    {
      angle: 'pricing',
      audience: 'founders',
      title: 'Fixed price launch sprint',
      trigger: (profile) => ['credits', 'custom'].includes(profile.pricing.posture) || profile.blindspots.includes('usage math'),
      copy: (profile) => [
        `Build your first ${profile.allThemes[0]?.name === 'Mobile' ? 'mobile app' : 'app'} without guessing token costs.`,
        'One price. One launch plan. No credit math.',
        'From idea to working app for a fixed monthly budget.',
      ],
    },
    {
      angle: 'trust',
      audience: 'teams',
      title: 'Independent control',
      trigger: (profile) => profile.blindspots.includes('not independent') || profile.blindspots.includes('parent-product'),
      copy: () => [
        'Your app builder should not be someone else\'s add-on.',
        'Own the workflow, the code, and the roadmap.',
        'A focused builder for teams that need control from day one.',
      ],
    },
    {
      angle: 'proof',
      audience: 'founders',
      title: 'Build receipt campaign',
      trigger: (profile) => profile.blindspots.includes('thin social proof') || profile.socialLikes < 300,
      copy: () => [
        'Watch a real product go from prompt to paying customer.',
        'Not a demo. A shipped app with users, payments, and admin tools.',
        'Every week: one build, one launch, one result.',
      ],
    },
    {
      angle: 'distribution',
      audience: 'developers',
      title: 'Own the Reddit demand',
      trigger: (profile) => profile.blindspots.includes('unowned demand') || profile.blindspots.includes('conversation without owned audience'),
      copy: (profile) => [
        `${profile.startup} is being debated. Builders still need a calmer answer.`,
        'Ship with logs, rollback, export, and human-readable changes.',
        'For builders who want AI speed without losing control.',
      ],
    },
    {
      angle: 'positioning',
      audience: 'agencies',
      title: 'Client-ready deliverables',
      trigger: (profile) => profile.blindspots.includes('ad / website mismatch') || profile.adThemes[0]?.name === 'AI',
      copy: () => [
        'AI app building that ends in client-ready software.',
        'Brief, build, revise, hand off. No vague prototype stage.',
        'Launch websites, portals, and internal tools your clients can maintain.',
      ],
    },
    {
      angle: 'trust',
      audience: 'teams',
      title: 'Safety over magic',
      trigger: (profile) => profile.discussion > 3000,
      copy: () => [
        'Fast is useful only when the app survives production.',
        'Preview every AI change before it touches your database.',
        'Ship faster with approvals, backups, and audit trails built in.',
      ],
    },
  ];

  return profiles.flatMap((profile) =>
    templates
      .filter((template) => template.trigger(profile))
      .map((template) => ({
        startup: profile.startup,
        angle: template.angle,
        audience: template.audience,
        title: template.title,
        blindspots: profile.blindspots.slice(0, 4),
        copy: template.copy(profile),
        evidence: [
          `${profile.ads.length} ad rows`,
          `${formatCompact(profile.socialLikes)} social likes`,
          `${formatCompact(profile.redditUpvotes)} Reddit upvotes`,
          profile.pricing.posture,
        ],
      }))
  );
}

function topStartups(profiles, score, limit = 4) {
  return profiles
    .slice()
    .filter((profile) => score(profile) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}

function buildMarketEntrySignals(profiles) {
  const pricingAmbiguous = profiles.filter((profile) => ['credits', 'custom'].includes(profile.pricing.posture));
  const paidHeavy = profiles.filter((profile) => profile.ads.length >= 8 && profile.socialLikes < 300);
  const ownershipRisk = profiles.filter((profile) =>
    profile.capital.capitalStatus === 'acquired' ||
    String(profile.capital.capitalStatus || '').includes('parent') ||
    String(profile.capital.capitalStatus || '').includes('insolvent')
  );
  const discussionHeavy = profiles.filter((profile) => profile.discussion > 1000 || profile.redditUpvotes > 10000);
  const socialProofGap = profiles.filter((profile) => profile.socialLikes < 500 && profile.ads.length > 0);

  return {
    pricingAmbiguous,
    paidHeavy,
    ownershipRisk,
    discussionHeavy,
    socialProofGap,
    topAttention: topStartups(profiles, (profile) => profile.attentionScore, 3),
    topPaid: topStartups(profiles, (profile) => profile.ads.length, 3),
    topDiscussion: topStartups(profiles, (profile) => profile.discussion, 3),
  };
}

function buildMarketEntryCampaigns(profiles) {
  const signals = buildMarketEntrySignals(profiles);
  const names = (items, limit = 4) => items.slice(0, limit).map((profile) => profile.startup);
  const allAdRows = sumBy(profiles, (profile) => profile.ads.length);
  const totalSocialLikes = sumBy(profiles, (profile) => profile.socialLikes);
  const totalRedditUpvotes = sumBy(profiles, (profile) => profile.redditUpvotes);

  return [
    {
      id: 'fixed-price',
      title: 'No-credit launch plan',
      audience: 'founders',
      angle: 'pricing',
      priority: 'Primary wedge',
      thesis: 'Most competitors hide cost behind credits, custom quotes, or usage math. A new entrant can make budget certainty the product.',
      promise: 'Build and launch without credit anxiety.',
      competitors: names(signals.pricingAmbiguous, 6),
      evidence: [
        `${signals.pricingAmbiguous.length} startups use custom or credit-style pricing`,
        `${allAdRows} paid ad rows in the dataset`,
        'pricing is a repeated blindspot',
      ],
      channels: ['Google Search', 'LinkedIn', 'comparison pages'],
      copy: [
        'Build your app for one clear monthly price.',
        'No credits. No surprise usage bills. Just a launch plan.',
        'Your first production app, budgeted before you start.',
      ],
      moves: [
        'Create landing pages for "Replit pricing", "Lovable credits", and "Bolt alternative".',
        'Show a calculator that compares fixed plan vs credit usage.',
        'Retarget visitors with proof of shipped apps and fixed delivery scope.',
      ],
    },
    {
      id: 'production-trust',
      title: 'Production-safe AI builder',
      audience: 'teams',
      angle: 'trust',
      priority: 'Conversion wedge',
      thesis: 'The market says "ship fast"; the missing reassurance is control, rollback, review, and data safety.',
      promise: 'AI speed with production controls.',
      competitors: names(signals.discussionHeavy, 5),
      evidence: [
        `${formatCompact(totalRedditUpvotes)} Reddit upvotes across tracked discussions`,
        `${formatCompact(sumBy(profiles, (profile) => profile.discussion))} comments and replies`,
        'high discussion means trust questions are active',
      ],
      channels: ['Reddit', 'YouTube demos', 'developer newsletters'],
      copy: [
        'Every AI change comes with a diff, rollback, and audit trail.',
        'Move fast without letting an agent touch production blind.',
        'The app builder for teams that need speed and control.',
      ],
      moves: [
        'Publish teardown posts around failed AI builds and how to prevent them.',
        'Run demos showing database rollback, approval flows, and deployment history.',
        'Target technical founders who tried vibe coding but hit production risk.',
      ],
    },
    {
      id: 'proof-led',
      title: 'Build receipt series',
      audience: 'founders',
      angle: 'proof',
      priority: 'Trust builder',
      thesis: 'Competitors repeat "AI app builder" and "build fast". A new entrant should publish proof: real build, real workflow, real result.',
      promise: 'One build, one launch, one result.',
      competitors: names(signals.socialProofGap, 6),
      evidence: [
        `${signals.paidHeavy.length} paid-heavy startups have weak owned social pull`,
        `${formatCompact(totalSocialLikes)} total owned social likes`,
        'proof is more scarce than ad volume',
      ],
      channels: ['X', 'LinkedIn', 'YouTube Shorts', 'landing page embeds'],
      copy: [
        'Watch a founder ship a real product in one afternoon.',
        'Not a prototype. Auth, database, payments, and admin included.',
        'Every week: one app, one customer problem, one working launch.',
      ],
      moves: [
        'Turn each shipped app into a short case study, ad creative, and demo clip.',
        'Use before/after screens instead of generic AI claims.',
        'Invite early users to request builds publicly and vote on the next build.',
      ],
    },
    {
      id: 'developer-ownership',
      title: 'Own the code',
      audience: 'developers',
      angle: 'positioning',
      priority: 'Developer wedge',
      thesis: 'Developer-facing tools win when they make escape, inspection, and collaboration obvious.',
      promise: 'Build with AI. Leave with clean code.',
      competitors: names(profiles.filter((profile) => profile.adThemes[0]?.name === 'AI' || profile.blindspots.includes('parent-product')), 5),
      evidence: [
        `${signals.ownershipRisk.length} companies are parent-owned, acquired, or financially exposed`,
        'ownership language appears less often than speed language',
        'developer channels show meaningful discussion volume',
      ],
      channels: ['GitHub', 'Reddit', 'Hacker News', 'search ads'],
      copy: [
        'AI builds the app. You own the repo.',
        'Readable code, clear commits, no platform trap.',
        'For developers who want acceleration, not abstraction debt.',
      ],
      moves: [
        'Release sample repos for every template and ad claim.',
        'Run ads on "export code", "own your code", and "v0 alternative".',
        'Publish migration guides from no-code and vibe-code tools.',
      ],
    },
    {
      id: 'agency-delivery',
      title: 'Client-ready delivery kit',
      audience: 'agencies',
      angle: 'distribution',
      priority: 'Revenue wedge',
      thesis: 'Agencies need repeatable handoff more than magic. The market underplays scopes, revisions, QA, and client maintenance.',
      promise: 'From client brief to maintainable app.',
      competitors: names(profiles.filter((profile) => profile.allThemes.some((theme) => ['Web', 'No-code', 'AI'].includes(theme.name))), 6),
      evidence: [
        'ads cluster around fast building, not client handoff',
        `${formatCompact(sumBy(profiles, (profile) => profile.ads.length))} ad rows mostly sell speed or no-code`,
        'agency-specific copy is underrepresented',
      ],
      channels: ['LinkedIn', 'partner webinars', 'template marketplace'],
      copy: [
        'Turn client briefs into apps your team can revise and hand off.',
        'AI-assisted delivery with scopes, QA, and client-ready docs.',
        'Ship portals, dashboards, and internal tools without rebuilding from scratch.',
      ],
      moves: [
        'Create vertical agency packs for portals, booking flows, and internal tools.',
        'Offer a certified expert program before the market gets crowded.',
        'Publish fixed-scope packages agencies can resell.',
      ],
    },
    {
      id: 'continuity',
      title: 'Continuity promise',
      audience: 'teams',
      angle: 'trust',
      priority: 'Risk wedge',
      thesis: 'Acquisitions, parent products, and insolvency create anxiety. A new entrant can turn continuity into a buying reason.',
      promise: 'Your app builder should not become someone else\'s roadmap.',
      competitors: names(signals.ownershipRisk, 5),
      evidence: [
        `${signals.ownershipRisk.length} tracked competitors have parent, acquisition, or insolvency context`,
        'Builder.ai creates a visible reliability warning',
        'Base44 and v0 are tied to larger platforms',
      ],
      channels: ['LinkedIn', 'search conquesting', 'sales leave-behind'],
      copy: [
        'A focused app builder with a continuity plan.',
        'Exportable code, portable data, and clear support commitments.',
        'Choose the builder that stays aligned with your product.',
      ],
      moves: [
        'Create competitor pages around ownership, portability, and roadmap control.',
        'Add public uptime, export, and support policy pages.',
        'Use sales copy for teams evaluating parent-platform risk.',
      ],
    },
    {
      id: 'vertical-apps',
      title: 'Vertical app wedges',
      audience: 'founders',
      angle: 'positioning',
      priority: 'Search wedge',
      thesis: 'Generic "build any app" copy is crowded. Vertical offers create clearer intent and easier proof.',
      promise: 'Launch the app your industry already understands.',
      competitors: names(profiles.filter((profile) => profile.allThemes.some((theme) => theme.name === 'AI' || theme.name === 'No-code')), 6),
      evidence: [
        'most ad copy is horizontal',
        'specific use cases are easier to prove than generic AI claims',
        `${formatCompact(allAdRows)} paid ads leave room for vertical conquesting`,
      ],
      channels: ['Google Search', 'industry newsletters', 'LinkedIn'],
      copy: [
        'Build a client portal for your service business this week.',
        'Launch an internal tool your team can actually maintain.',
        'Pick a vertical. Start with the workflow. Ship the app.',
      ],
      moves: [
        'Create landing pages for clinics, real estate, schools, agencies, and operations teams.',
        'Pair every vertical with a live demo and fixed launch checklist.',
        'Use vertical keywords instead of fighting only on "AI app builder".',
      ],
    },
    {
      id: 'calm-alternative',
      title: 'Calm builder alternative',
      audience: 'developers',
      angle: 'distribution',
      priority: 'Community wedge',
      thesis: 'The loudest competitors win attention. A new entrant can win trust by being calmer, clearer, and more technical in public communities.',
      promise: 'Less hype. More shipped software.',
      competitors: names(signals.topAttention, 5),
      evidence: [
        `${signals.topAttention.map((profile) => profile.startup).join(', ')} dominate attention`,
        `${formatCompact(totalRedditUpvotes)} Reddit upvotes show category demand`,
        'community demand is larger than owned social reach',
      ],
      channels: ['Reddit', 'X', 'developer forums', 'docs SEO'],
      copy: [
        'The AI app builder for people who read the diff.',
        'No magic claims. Just a faster path to working software.',
        'Build publicly, inspect everything, ship when it is ready.',
      ],
      moves: [
        'Answer comparison threads with useful build artifacts, not promo replies.',
        'Publish transparent changelogs and benchmark builds.',
        'Turn community objections into product pages and demo scripts.',
      ],
    },
  ];
}

function LaunchDrawer({ strategy, onClose }) {
  if (!strategy) return null;

  return (
    <div className="launch-layer" role="presentation">
      <button className="launch-backdrop" type="button" aria-label="Close launch panel" onClick={onClose} />
      <aside className="launch-panel" aria-label="Launch campaign panel">
        <div className="launch-panel-head">
          <div>
            <div className="priority-label">Google Ads launch</div>
            <h2>{strategy.title}</h2>
            <p>{strategy.promise}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>Close</Button>
        </div>

        <div className="launch-asset-frame">
          <CampaignAssetPreview strategy={strategy} />
        </div>

        <div className="launch-section">
          <div className="copy-label">First ad copy</div>
          <div className="copy-stack campaign-copy">
            {strategy.copy.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>

        <div className="launch-section">
          <div className="copy-label">Targeting</div>
          <div className="launch-target-grid">
            <Metric label="Audience" value={strategy.audience} />
            <Metric label="Angle" value={strategy.angle} />
          </div>
        </div>

        <div className="launch-section">
          <div className="copy-label">Evidence</div>
          <div className="evidence-row">
            {strategy.evidence.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

function textOf(row) {
  return row ? cleanText(getPrimaryText(row)) : '';
}

function Metric({ label, value, note }) {
  return (
    <Card className="metric-card">
      <CardContent className="metric-card-content">
        <div className="metric-label">{label}</div>
        <div className="metric-value">{value}</div>
        {note ? <div className="metric-note">{note}</div> : null}
      </CardContent>
    </Card>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <Card className="section-card">
      <CardHeader className="section-head">
        <div>
          <CardTitle>{title}</CardTitle>
          {subtitle ? <CardDescription>{subtitle}</CardDescription> : null}
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function ChartRows({ rows, color = '#111827' }) {
  const max = Math.max(...rows.map((row) => row.value), 1);
  return (
    <div className="chart-list">
      {rows.map((row) => (
        <div className="chart-row" key={row.label}>
          <div className="chart-name">{row.label}</div>
          <div className="chart-track">
            <div className="chart-fill" style={{ width: `${Math.max(6, Math.round((row.value / max) * 100))}%`, backgroundColor: row.color || color }} />
          </div>
          <div className="chart-value">{row.value}</div>
        </div>
      ))}
    </div>
  );
}

function PieChart({ slices, size = 180, inner = 0 }) {
  const total = Math.max(sumBy(slices, (slice) => slice.value), 1);
  let start = 0;
  return (
    <div className="pie-block">
      <svg className="pie-chart" viewBox={`0 0 ${size} ${size}`} aria-label="Pie chart">
        {slices
          .filter((slice) => slice.value > 0)
          .map((slice) => {
            const angle = (slice.value / total) * 360;
            const end = start + angle;
            const path = describePieSlice(size / 2, size / 2, size / 2 - 8, start, end);
            const segment = (
              <path key={slice.label} d={path} fill={slice.color} stroke="#fff" strokeWidth="1" />
            );
            start = end;
            return segment;
          })}
        {inner > 0 ? <circle cx={size / 2} cy={size / 2} r={inner} fill="#fff" /> : null}
      </svg>
      <div className="pie-legend">
        {slices
          .filter((slice) => slice.value > 0)
          .map((slice) => (
            <div className="pie-legend-row" key={slice.label}>
              <span className="swatch" style={{ backgroundColor: slice.color }} />
              <span>{slice.label}</span>
              <strong>{slice.value}</strong>
            </div>
          ))}
      </div>
    </div>
  );
}

function EvidenceCards({ rows, page, onPageChange, pageSize = 3, mode = 'source' }) {
  const totalPages = Math.max(Math.ceil(rows.length / pageSize), 1);
  const visible = rows.slice(page * pageSize, page * pageSize + pageSize);

  return (
    <div className="evidence-cards">
      <div className="pager">
        <Button variant="outline" size="sm" onClick={() => onPageChange(Math.max(page - 1, 0))} disabled={page <= 0}>
          Prev
        </Button>
        <div className="pager-label">
          {page + 1} / {totalPages}
        </div>
        <Button variant="outline" size="sm" onClick={() => onPageChange(Math.min(page + 1, totalPages - 1))} disabled={page >= totalPages - 1}>
          Next
        </Button>
      </div>
      <div className={mode === 'startup' ? 'startup-grid' : 'source-grid'}>
        {visible.map((item) => (
          <Card key={mode === 'startup' ? item.startup : item.source} className="evidence-card">
            <CardHeader className="campaign-head">
              <div>
                <CardTitle>{mode === 'startup' ? item.startup : item.label}</CardTitle>
                <CardDescription>
                  {mode === 'startup' ? `${item.rows.length} ads` : `${item.rows} rows`}
                </CardDescription>
              </div>
              <div className="tag-stack">
                {mode === 'startup' ? <Badge variant="secondary">{item.rows[0]?.source || 'source'}</Badge> : null}
                {mode === 'startup' ? <Badge variant="outline">{item.rows[0]?.advertiserName || 'Advertiser'}</Badge> : <Badge variant="secondary">{item.startups} startups</Badge>}
                {mode === 'source' ? <Badge variant="outline">{item.channelLabel}</Badge> : <Badge variant="secondary">{item.rows[0]?.regionStats?.length || 0} regions</Badge>}
              </div>
            </CardHeader>
            <CardContent>
              {mode === 'source' ? (
                <div className="source-body">
                  <div className="source-lead">
                    <span>Top startup</span>
                    <strong>{item.topStartup}</strong>
                  </div>
                  <div className="source-lead">
                    <span>Coverage</span>
                    <strong>{item.topChannel}</strong>
                  </div>
                  <ChartRows rows={item.breakdown} color={item.color} />
                  <div className="thumb-grid compact">
                    {item.examples?.slice(0, 2).map((row) => (
                      <a
                        key={row.creativeId}
                        className="thumb-link"
                        href={row.adLibraryUrl || row.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img className="thumb-image" src={row.previewUrl} alt={`${row.startupQuery} ad preview`} />
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="startup-evidence">
                  <div className="thumb-grid">
                    {item.rows.slice(0, 4).map((row) => (
                      <a
                        key={row.creativeId}
                        className="thumb-link"
                        href={row.adLibraryUrl || row.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img className="thumb-image" src={row.previewUrl} alt={`${row.startupQuery} ad preview`} />
                        <div className="thumb-meta">
                          <span>{row.format || 'ad'}</span>
                          <span>{row.numServedDays || 0} days</span>
                        </div>
                      </a>
                    ))}
                  </div>
                  <div className="source-body">
                    <div className="source-lead">
                      <span>Rows</span>
                      <strong>{item.rows.length}</strong>
                    </div>
                    <div className="source-lead">
                      <span>Top source</span>
                      <strong>{item.rows[0]?.source || '—'}</strong>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Segmented({ value, options, onChange }) {
  return (
    <div className="segmented">
      {options.map((option) => (
        <button key={option.id} className={option.id === value ? 'segment active' : 'segment'} onClick={() => onChange(option.id)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

function QuadrantChart({ rows }) {
  const maxPaid = Math.max(...rows.map((row) => row.paid), 1);
  const maxEarned = Math.max(...rows.map((row) => row.earned), 1);
  return (
    <div className="quadrant">
      <div className="axis y-axis">Earned attention</div>
      <div className="axis x-axis">Paid activity</div>
      {rows.map((row, index) => (
        <div
          className="dot"
          key={row.startup}
          title={row.label}
          style={{
            left: `${8 + (row.paid / maxPaid) * 82}%`,
            bottom: `${10 + (row.earned / maxEarned) * 76}%`,
            backgroundColor: ['#2563eb', '#dc2626', '#0f766e', '#c2410c', '#7c3aed'][index % 5],
          }}
        >
          <span>{row.startup}</span>
        </div>
      ))}
    </div>
  );
}

function ThemePills({ themes }) {
  if (!themes.length) return <div className="muted">No clear theme.</div>;
  return (
    <div className="pill-row">
      {themes.slice(0, 4).map((theme) => (
        <span className="pill" key={theme.name}>
          {theme.name}
        </span>
      ))}
    </div>
  );
}

function App() {
  const [active, setActive] = useState('campaigns');
  const [selectedStartup, setSelectedStartup] = useState('Replit');
  const [audienceFilter, setAudienceFilter] = useState('all');
  const [angleFilter, setAngleFilter] = useState('all');
  const [launchStrategy, setLaunchStrategy] = useState(null);
  const [sourcePage, setSourcePage] = useState(0);
  const [startupEvidencePage, setStartupEvidencePage] = useState(0);
  const [evidenceTab, setEvidenceTab] = useState('startup');
  const [model, setModel] = useState({
    ready: false,
    dataset: [],
    registry: {},
    capital: {},
    website: [],
    websiteSummary: [],
    redditSummary: [],
    unifiedSummary: [],
    socialSummary: [],
    instagramSummary: [],
    linkedinSummary: [],
    tiktokSummary: [],
  });
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const res = await fetch('/app-data.json');
        if (!res.ok) throw new Error('Failed to load app-data.json');
        const data = await res.json();
        if (cancelled) return;
        setModel({
          ready: true,
          dataset: data.dataset || [],
          registry: data.registry || {},
          capital: data.capital || {},
          website: data.websitePages || [],
          websiteSummary: data.websiteSummary || [],
          redditSummary: data.redditSummary || [],
          unifiedSummary: data.unifiedSummary || [],
          socialSummary: data.socialSummary || [],
          instagramSummary: data.instagramSummary || [],
          linkedinSummary: data.linkedinSummary || [],
          tiktokSummary: data.tiktokSummary || [],
        });
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load data');
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const startups = Object.keys(model.registry);
  const profiles = useMemo(() => startups.map((startup) => buildProfile(startup, model)), [startups, model]);
  const selected = useMemo(() => {
    const query = cleanText(selectedStartup).toLowerCase();
    if (!profiles.length) return null;
    return (
      profiles.find((profile) => profile.startup.toLowerCase() === query) ||
      profiles.find((profile) => profile.startup.toLowerCase().includes(query)) ||
      profiles[0]
    );
  }, [profiles, selectedStartup]);

  const counts = {
    startups: profiles.length,
    rows: model.dataset.length,
    funded: profiles.filter((profile) => profile.capital.publicFundingFound).length,
    acquired: profiles.filter((profile) => profile.capital.capitalStatus === 'acquired').length,
    parent: profiles.filter((profile) => String(profile.capital.capitalStatus || '').includes('parent')).length,
    unlisted: profiles.filter((profile) => !profile.capital.publicFundingFound && profile.capital.capitalStatus !== 'acquired').length,
  };

  const adRows = model.dataset.filter((row) => row.channel === 'google_ads');

  const sourceCoverageRows = Object.entries(groupBy(adRows, (row) => row.source || 'unknown'))
    .map(([source, rows]) => {
      const startups = Object.keys(groupBy(rows, (row) => row.startupQuery)).length;
      const topStartup = topItem(
        Object.entries(countMap(rows, (row) => row.startupQuery)).map(([label, value]) => ({ label, value })),
        'value'
      )?.label;
      const topChannel = topItem(
        Object.entries(countMap(rows, (row) => row.channel)).map(([label, value]) => ({ label, value })),
        'value'
      )?.label;
      const breakdown = Object.entries(countMap(rows, (row) => row.channel))
        .map(([label, value]) => ({
          label: channelLabel(label),
          value,
          color: CHANNEL_COLORS[label] || '#4b5563',
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 4);
      return {
        source,
        label: source.replace(/^apify\//, '').replace(/-/g, ' '),
        rows: rows.length,
        startups,
        topStartup,
        topChannel: channelLabel(topChannel || 'unknown'),
        channelLabel: breakdown.map((item) => item.label).join(' · ') || 'mixed',
        breakdown,
        examples: rows
          .slice()
          .sort((a, b) => (b.numServedDays || 0) - (a.numServedDays || 0) || (b.previewUrl || '').length - (a.previewUrl || '').length)
          .slice(0, 3),
        color: breakdown[0]?.color || '#4b5563',
      };
    })
    .sort((a, b) => b.rows - a.rows);

  const startupEvidenceRows = Object.entries(groupBy(adRows, (row) => row.startupQuery || 'unknown'))
    .map(([startup, rows]) => ({
      startup,
      rows: rows
        .slice()
        .sort((a, b) => (b.numServedDays || 0) - (a.numServedDays || 0) || cleanText(b.headline).length - cleanText(a.headline).length),
    }))
    .sort((a, b) => b.rows.length - a.rows.length);

  const sourceEvidenceRows = sourceCoverageRows.slice();

  const channelPresence = CHANNELS.map((channel) => ({
    label: channelLabel(channel),
    value: profiles.filter((profile) => profile.channelCounts[channel] > 0).length,
  }));

  const totalByChannel = CHANNELS.map((channel) => ({
    label: channelLabel(channel),
    value: profiles.reduce((sum, profile) => sum + (profile.channelCounts[channel] || 0), 0),
    color: CHANNEL_COLORS[channel],
  }));

  const pricingBuckets = profiles.reduce(
    (acc, profile) => {
      const key = profile.pricing.posture;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    },
    { free: 0, flat: 0, credits: 0, custom: 0, unlisted: 0 }
  );

  const fundingBuckets = profiles.reduce(
    (acc, profile) => {
      const key =
        profile.capital.capitalStatus === 'acquired'
          ? 'acquired'
          : String(profile.capital.capitalStatus || '').includes('parent')
            ? 'parent'
            : profile.capital.publicFundingFound
              ? 'funded'
              : 'unlisted';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    },
    { funded: 0, acquired: 0, parent: 0, unlisted: 0 }
  );

  const breadthLeader = profiles.slice().sort((a, b) => b.channelsPresent - a.channelsPresent)[0];
  const paidLeader = profiles.slice().sort((a, b) => b.ads.length - a.ads.length)[0];
  const attentionLeader = profiles.slice().sort((a, b) => b.attentionScore - a.attentionScore)[0];
  const redditLeader = profiles.slice().sort((a, b) => b.redditUpvotes - a.redditUpvotes)[0];
  const socialLeader = profiles.slice().sort((a, b) => b.socialLikes - a.socialLikes)[0];
  const paidHeavyLeader = profiles
    .slice()
    .sort((a, b) => (b.ads.length - b.socialLikes / 100) - (a.ads.length - a.socialLikes / 100))[0];
  const opaquePricing = profiles
    .slice()
    .sort((a, b) => {
      const score = (profile) => (profile.pricing.posture === 'credits' || profile.pricing.posture === 'custom' ? 1 : 0);
      return score(b) - score(a) || b.rows.length - a.rows.length;
    })[0];
  const mismatchLeader = profiles
    .slice()
    .sort((a, b) => {
      const score = (profile) => {
        if (!profile.websiteThemes.length || !profile.adThemes.length) return 0;
        return profile.adThemes[0].name !== profile.websiteThemes[0].name ? 1 : 0;
      };
      return score(b) - score(a);
    })[0];

  const marketSignals = useMemo(() => buildMarketEntrySignals(profiles), [profiles]);
  const strategyRows = useMemo(() => buildMarketEntryCampaigns(profiles), [profiles]);
  const filteredStrategies = strategyRows.filter((row) => {
    const audienceOk = audienceFilter === 'all' || row.audience === audienceFilter;
    const angleOk = angleFilter === 'all' || row.angle === angleFilter;
    return audienceOk && angleOk;
  });

  const insightRows = [
    {
      label: 'Social winner',
      startup: socialLeader?.startup || '—',
      detail: `${formatCompact(socialLeader?.socialLikes || 0)} likes across owned social posts`,
      icon: 'social',
      tone: 'blue',
    },
    {
      label: 'Reddit gravity',
      startup: redditLeader?.startup || '—',
      detail: `${formatCompact(redditLeader?.redditUpvotes || 0)} upvotes and ${formatCompact(redditLeader?.redditComments || 0)} comments`,
      icon: 'reddit',
      tone: 'red',
    },
    {
      label: 'Paid without pull',
      startup: paidHeavyLeader?.startup || '—',
      detail: `${paidHeavyLeader?.ads.length || 0} ad rows, ${formatCompact(paidHeavyLeader?.socialLikes || 0)} social likes`,
      icon: 'paid',
      tone: 'amber',
    },
    {
      label: 'Capital risk angle',
      startup: profiles.find((profile) => String(profile.capital.capitalStatus || '').includes('insolvent'))?.startup || '—',
      detail: 'Use reliability and continuity as a wedge',
      icon: 'capital',
      tone: 'green',
    },
  ];

  const comparisonRows = profiles
    .slice()
    .sort((a, b) => b.attentionScore - a.attentionScore)
    .slice(0, 8)
    .map((profile) => ({
      label: profile.startup,
      paid: profile.ads.length,
      social: profile.socialLikes,
      reddit: profile.redditUpvotes,
    }));

  const scorecardFundingSlices = Object.entries(countMap(profiles, (profile) => profile.capitalLabel))
    .map(([label, value]) => ({
      label,
      value,
      color:
        label === 'Venture backed'
          ? '#2563eb'
          : label === 'Acquired'
            ? '#0f766e'
            : label === 'Parent backed'
              ? '#7c3aed'
              : label === 'Insolvent'
                ? '#dc2626'
                : '#64748b',
    }))
    .sort((a, b) => b.value - a.value);
  const scorecardPricingSlices = Object.entries(countMap(profiles, (profile) => profile.pricing.posture))
    .map(([label, value]) => ({
      label: label === 'unlisted' ? 'Unlisted' : label.charAt(0).toUpperCase() + label.slice(1),
      value,
      color:
        label === 'free'
          ? '#2563eb'
          : label === 'flat'
            ? '#0f766e'
            : label === 'credits'
              ? '#c2410c'
              : label === 'custom'
                ? '#7c3aed'
                : '#64748b',
    }))
    .sort((a, b) => b.value - a.value);
  const scorecardAttentionRows = profiles
    .slice()
    .sort((a, b) => b.attentionScore - a.attentionScore)
    .slice(0, 8)
    .map((profile) => ({
      label: profile.startup,
      value: profile.attentionScore,
      color: '#2563eb',
    }));

  if (error) {
    return (
      <div className="app-shell">
        <div className="blank-state">
          <h1>Data load failed</h1>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!model.ready) {
    return (
      <div className="app-shell">
        <div className="blank-state">
          <h1>Loading</h1>
          <p>Reading local datasets.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">MarketIt</div>
          <div className="sidebar-note">App-builder competitive report.</div>
        </div>
        <nav className="nav">
          {NAV.map((item) => (
            <Button key={item.id} variant={item.id === active ? 'secondary' : 'ghost'} className="nav-button" onClick={() => setActive(item.id)}>
              {item.label}
            </Button>
          ))}
        </nav>
        <div className="sidebar-meta">
          <div>{counts.startups} startups</div>
          <div>{formatCompact(counts.rows)} rows</div>
          <div>{counts.funded} funded</div>
        </div>
      </aside>

      <main className="main">
        <header className="hero">
          <div>
            <h1>Competitive analysis</h1>
            <StartupLogos
              profiles={profiles}
              selected={selected?.startup}
              onPick={(name) => {
                setActive('startups');
                setSelectedStartup(name);
              }}
            />
          </div>
        </header>

        {active === 'overview' && (
          <>
            <section className="insight-strip">
              {insightRows.map((insight) => (
                <article className={`insight ${insight.tone}`} key={insight.label}>
                  <div className="insight-head">
                    <StatIcon kind={insight.icon} />
                    <div className="metric-label">{insight.label}</div>
                  </div>
                  <div className="insight-name">{insight.startup}</div>
                  <p>{insight.detail}</p>
                </article>
              ))}
            </section>

            <section className="signal-row">
              <Metric label="Most paid" value={paidLeader?.startup || '—'} note={`${paidLeader?.ads.length || 0} ad rows`} />
              <Metric label="Broadest" value={breadthLeader?.startup || '—'} note={`${breadthLeader?.channelsPresent || 0} channels`} />
              <Metric label="Most attention" value={attentionLeader?.startup || '—'} note={formatCompact(attentionLeader?.attentionScore || 0)} />
              <Metric label="Opaque pricing" value={opaquePricing?.startup || '—'} note={opaquePricing?.pricing.posture} />
              <Metric label="Mismatch" value={mismatchLeader?.startup || '—'} note={mismatchLeader?.adThemes[0]?.name && mismatchLeader?.websiteThemes[0]?.name ? `${mismatchLeader.adThemes[0].name} vs ${mismatchLeader.websiteThemes[0].name}` : '—'} />
            </section>

            <div className="overview-grid">
              <Section title="Channel presence" subtitle="How many startups show up on each channel">
                <ChartRows rows={channelPresence} />
              </Section>

              <Section title="Dataset volume" subtitle="Rows collected by channel">
                <ChartRows rows={totalByChannel} />
              </Section>

              <Section title="Pricing posture" subtitle="Free, flat, credits, custom">
                <ChartRows
                  rows={[
                    { label: 'Free', value: pricingBuckets.free },
                    { label: 'Flat', value: pricingBuckets.flat },
                    { label: 'Credits', value: pricingBuckets.credits },
                    { label: 'Custom', value: pricingBuckets.custom },
                    { label: 'Unlisted', value: pricingBuckets.unlisted },
                  ]}
                  color="#444444"
                />
              </Section>

              <Section title="Attention mix" subtitle="Paid rows, social likes, and Reddit upvotes across the top startups">
                <TriMetricBars
                  rows={comparisonRows}
                  series={[
                    { key: 'paid', label: 'Paid', color: CHANNEL_COLORS.google_ads },
                    { key: 'social', label: 'Social', color: CHANNEL_COLORS.x },
                    { key: 'reddit', label: 'Reddit', color: CHANNEL_COLORS.reddit },
                  ]}
                />
              </Section>

              <Section title="Funding structure" subtitle="Independent, parent product, or acquired">
                <ChartRows
                  rows={[
                    { label: 'Funded', value: fundingBuckets.funded },
                    { label: 'Acquired', value: fundingBuckets.acquired },
                    { label: 'Parent', value: fundingBuckets.parent },
                    { label: 'Unlisted', value: fundingBuckets.unlisted },
                  ]}
                  color="#444444"
                />
              </Section>

              <Section title="Top themes" subtitle="From ad copy, social, and pricing pages">
                <div className="top-theme-list">
                  {profiles
                    .slice()
                    .sort((a, b) => b.allThemes.length - a.allThemes.length)
                    .slice(0, 5)
                    .map((profile) => (
                      <div className="theme-line" key={profile.startup}>
                        <span>{profile.startup}</span>
                        <span>{profile.allThemes.slice(0, 3).map((theme) => theme.name).join(' · ') || '—'}</span>
                      </div>
                    ))}
                </div>
              </Section>
            </div>

            <Section title="Evidence" subtitle="Startup coverage and source coverage in one view">
              <Tabs value={evidenceTab} onValueChange={setEvidenceTab} className="evidence-tabs">
                <TabsList>
                  <TabsTrigger value="startup">By startup</TabsTrigger>
                  <TabsTrigger value="source">By source</TabsTrigger>
                </TabsList>

                <TabsContent value="startup">
                  <EvidenceCards rows={startupEvidenceRows} page={startupEvidencePage} onPageChange={setStartupEvidencePage} pageSize={4} mode="startup" />
                </TabsContent>

                <TabsContent value="source">
                  <EvidenceCards rows={sourceEvidenceRows} page={sourcePage} onPageChange={setSourcePage} pageSize={3} mode="source" />
                </TabsContent>
              </Tabs>
            </Section>

            <Section title="Scorecard" subtitle="Charts instead of one dense table">
              <div className="scorecard-grid">
                <article className="chart-panel">
                  <div className="section-head">
                    <div>
                      <h2>Funding split</h2>
                      <p>Who is funded, parent-backed, acquired, or exposed.</p>
                    </div>
                  </div>
                  <PieChart slices={scorecardFundingSlices} />
                </article>
                <article className="chart-panel">
                  <div className="section-head">
                    <div>
                      <h2>Pricing split</h2>
                      <p>Free, flat, credits, or custom pricing posture.</p>
                    </div>
                  </div>
                  <PieChart slices={scorecardPricingSlices} />
                </article>
                <article className="chart-panel">
                  <div className="section-head">
                    <div>
                      <h2>Attention leaders</h2>
                      <p>Highest earned attention across the sample.</p>
                    </div>
                  </div>
                  <ChartRows rows={scorecardAttentionRows} color="#2563eb" />
                </article>
                <article className="chart-panel">
                  <div className="section-head">
                    <div>
                      <h2>Ad volume</h2>
                      <p>Where paid intensity is concentrated.</p>
                    </div>
                  </div>
                  <ChartRows
                    rows={profiles
                      .slice()
                      .sort((a, b) => b.ads.length - a.ads.length)
                      .slice(0, 8)
                      .map((profile) => ({
                        label: profile.startup,
                        value: profile.ads.length,
                        color: CHANNEL_COLORS.google_ads,
                      }))}
                  />
                </article>
              </div>
            </Section>
          </>
        )}

        {active === 'startups' && selected && (
          <Section title="Startup" subtitle="Theme, price, capital, and gaps">
            <div className="startup-header">
              <Input
                className="startup-select"
                value={selectedStartup}
                onChange={(event) => setSelectedStartup(event.target.value)}
                list="startup-list"
                placeholder="Type a startup name"
              />
              <div className="helper-text">Type to filter startups.</div>
              <datalist id="startup-list">
                {profiles.map((profile) => (
                  <option key={profile.startup} value={profile.startup}>
                    {profile.startup}
                  </option>
                ))}
              </datalist>
              <div className="startup-badges">
                <Badge variant="secondary">{selected.capitalLabel}</Badge>
                <Badge variant="outline">{selected.pricing.posture}</Badge>
                <Badge variant="secondary">{selected.channelsPresent} channels</Badge>
              </div>
            </div>

            <Tabs defaultValue="signals" className="startup-tabs">
              <TabsList>
                <TabsTrigger value="signals">Signals</TabsTrigger>
                <TabsTrigger value="copy">Copy</TabsTrigger>
                <TabsTrigger value="evidence">Evidence</TabsTrigger>
                <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
              </TabsList>

              <TabsContent value="signals">
                <div className="detail-grid">
                  <Card>
                    <CardHeader>
                      <CardTitle>
                        <span className="title-with-icon"><StatIcon kind="spark" /> Position</span>
                      </CardTitle>
                      <CardDescription>Ad, site, and social language.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ThemePills themes={selected.allThemes} />
                      <div className="mini-copy">
                        <div><span>Ad theme</span><strong>{selected.adThemes[0]?.name || '—'}</strong></div>
                        <div><span>Site theme</span><strong>{selected.websiteThemes[0]?.name || '—'}</strong></div>
                        <div><span>Social theme</span><strong>{selected.socialThemes[0]?.name || '—'}</strong></div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>
                        <span className="title-with-icon"><StatIcon kind="social" /> Attention</span>
                      </CardTitle>
                      <CardDescription>Owned reach and discussion.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <PieChart
                        slices={[
                          { label: 'Social likes', value: selected.socialLikes, color: CHANNEL_COLORS.x },
                          { label: 'Reddit upvotes', value: selected.redditUpvotes, color: CHANNEL_COLORS.reddit },
                          { label: 'Discussion', value: selected.discussion, color: CHANNEL_COLORS.instagram },
                        ]}
                      />
                      <div className="mini-metrics">
                        <Metric label="Social likes" value={formatCompact(selected.socialLikes)} />
                        <Metric label="Social views" value={formatCompact(selected.socialViews)} />
                        <Metric label="Reddit upvotes" value={formatCompact(selected.redditUpvotes)} />
                        <Metric label="Comments" value={formatCompact(selected.discussion)} />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>
                        <span className="title-with-icon"><StatIcon kind="price" /> Pricing</span>
                      </CardTitle>
                      <CardDescription>Captured from the site crawl.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="big-value">{selected.pricing.priceLabel}</div>
                      <div className="muted">{selected.pricing.posture}</div>
                      <p className="body-copy">{selected.pricing.note}</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>
                        <span className="title-with-icon"><StatIcon kind="capital" /> Capital</span>
                      </CardTitle>
                      <CardDescription>Public funding posture.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="big-value">{selected.capitalLabel}</div>
                      <div className="muted">{selected.capital.linkedCompany || 'Independent'}</div>
                      <p className="body-copy">{selected.capital.businessModel || 'No public model note.'}</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="copy">
                <div className="detail-grid">
                  <Card>
                    <CardHeader>
                      <CardTitle>
                        <span className="title-with-icon"><StatIcon kind="copy" /> Top copy</span>
                      </CardTitle>
                      <CardDescription>Most visible lines across channels.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="copy-stack">
                        <div>
                          <span className="copy-label">Ad</span>
                          <p>{textOf(selected.topAd).slice(0, 220) || '—'}</p>
                        </div>
                        <div>
                          <span className="copy-label">Ad source</span>
                          <p>{selected.topAd?.source || '—'}</p>
                        </div>
                        <Separator />
                        <div>
                          <span className="copy-label">Social</span>
                          <p>{textOf(selected.topSocial).slice(0, 220) || '—'}</p>
                        </div>
                        <div>
                          <span className="copy-label">Reddit</span>
                          <p>{textOf(selected.topReddit).slice(0, 220) || '—'}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>
                        <span className="title-with-icon"><StatIcon kind="warning" /> Blindspots</span>
                      </CardTitle>
                      <CardDescription>Where the current story is thin.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="bullet-list">
                        {selected.blindspots.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                        {!selected.blindspots.length ? <li>No obvious gap surfaced from the current sample.</li> : null}
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="evidence">
                <div className="detail-grid">
                  <Card>
                    <CardHeader>
                      <CardTitle>
                        <span className="title-with-icon"><StatIcon kind="eye" /> Ad examples</span>
                      </CardTitle>
                      <CardDescription>Clickable previews from Google Ads Transparency.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="thumb-grid">
                        {(adRows.filter((row) => row.startupQuery === selected.startup).slice(0, 4)).map((row) => (
                          <a
                            key={row.creativeId}
                            className="thumb-link"
                            href={row.adLibraryUrl || row.previewUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <img className="thumb-image" src={row.previewUrl} alt={`${selected.startup} ad preview`} />
                            <div className="thumb-meta">
                              <span>{row.format || 'ad'}</span>
                              <span>{row.numServedDays || 0} days</span>
                            </div>
                          </a>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>
                        <span className="title-with-icon"><StatIcon kind="spark" /> Channel mix</span>
                      </CardTitle>
                      <CardDescription>Presence by channel.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ChartRows
                        rows={CHANNELS.map((channel) => ({
                          label: channelLabel(channel),
                          value: selected.channelCounts[channel] || 0,
                        })).filter((row) => row.value > 0)}
                      />
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>
                        <span className="title-with-icon"><StatIcon kind="target" /> Theme mix</span>
                      </CardTitle>
                      <CardDescription>Theme spread across the dataset.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ChartRows
                        rows={[
                          { label: 'Ad', value: selected.adThemes.length, color: CHANNEL_COLORS.google_ads },
                          { label: 'Site', value: selected.websiteThemes.length, color: CHANNEL_COLORS.linkedin },
                          { label: 'Social', value: selected.socialThemes.length, color: CHANNEL_COLORS.x },
                          { label: 'All', value: selected.allThemes.length, color: CHANNEL_COLORS.reddit },
                        ]}
                      />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="campaigns">
                <div className="detail-grid">
                  <Card className="full-width-card">
                    <CardHeader>
                      <CardTitle>
                        <span className="title-with-icon"><StatIcon kind="target" /> Campaign openings</span>
                      </CardTitle>
                      <CardDescription>Initial attack angles from the blindspots.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="strategy-mini-grid">
                        {buildCampaignPropositions([selected]).slice(0, 4).map((strategy) => (
                          <div className="strategy-mini" key={`${strategy.title}-${strategy.audience}`}>
                            <div className="ad-meta">
                              <span>{strategy.audience}</span>
                              <span>{strategy.angle}</span>
                            </div>
                            <strong>{strategy.title}</strong>
                            <p>{strategy.copy[0]}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </Section>
        )}

        {active === 'campaigns' && (
          <Section title="Market entry campaigns" subtitle="Campaigns for a new app-builder competitor">
            <div className="campaign-entry">
              <div className="entry-thesis">
                <div className="metric-label">Recommended wedge</div>
                <h2>Predictable production app builder</h2>
                <p>Enter against the market's sameness: less "AI magic", more fixed pricing, production controls, clean ownership, and visible proof.</p>
              </div>
              <div className="entry-score-grid">
                <Metric label="Pricing gap" value={marketSignals.pricingAmbiguous.length} note="custom or credits" />
                <Metric label="Paid-heavy gaps" value={marketSignals.paidHeavy.length} note="ads without strong social pull" />
                <Metric label="Trust risk" value={marketSignals.ownershipRisk.length} note="parent, acquired, or exposed" />
                <Metric label="Community demand" value={formatCompact(sumBy(profiles, (profile) => profile.redditUpvotes))} note="Reddit upvotes" />
              </div>
            </div>

            <div className="market-gap-grid">
              <article className="market-gap">
                <div className="title-with-icon"><StatIcon kind="price" /> Pricing ambiguity</div>
                <p>{marketSignals.pricingAmbiguous.map((profile) => profile.startup).join(', ')}</p>
              </article>
              <article className="market-gap">
                <div className="title-with-icon"><StatIcon kind="warning" /> Proof gap</div>
                <p>{marketSignals.paidHeavy.map((profile) => profile.startup).join(', ') || 'No obvious paid-heavy gap'}</p>
              </article>
              <article className="market-gap">
                <div className="title-with-icon"><StatIcon kind="capital" /> Ownership risk</div>
                <p>{marketSignals.ownershipRisk.map((profile) => profile.startup).join(', ')}</p>
              </article>
              <article className="market-gap">
                <div className="title-with-icon"><StatIcon kind="reddit" /> Community demand</div>
                <p>{marketSignals.topDiscussion.map((profile) => profile.startup).join(', ')}</p>
              </article>
            </div>

            <div className="filter-row campaign-filter-row">
              <Segmented value={audienceFilter} options={STRATEGY_FILTERS} onChange={setAudienceFilter} />
              <Segmented value={angleFilter} options={ANGLE_FILTERS} onChange={setAngleFilter} />
            </div>

            <div className="strategy-grid market-strategy-grid">
              {filteredStrategies.map((strategy) => (
                <article className="strategy-block market-strategy" key={strategy.id}>
                  <div className="campaign-head">
                    <div>
                      <div className="priority-label">{strategy.priority}</div>
                      <h3>{strategy.title}</h3>
                      <div className="muted">{strategy.promise}</div>
                    </div>
                    <div className="tag-stack">
                      <span>{strategy.audience}</span>
                      <span>{strategy.angle}</span>
                    </div>
                  </div>

                  <p className="strategy-thesis">{strategy.thesis}</p>

                  <div className="competitor-strip">
                    {strategy.competitors.map((name) => {
                      const competitor = profiles.find((profile) => profile.startup === name);
                      return (
                        <span className="competitor-chip" key={name}>
                          {competitor?.logoUrl ? <img src={competitor.logoUrl} alt="" aria-hidden="true" /> : null}
                          {name}
                        </span>
                      );
                    })}
                  </div>

                  <div className="strategy-columns">
                    <div>
                      <div className="copy-label">Ad copy</div>
                      <div className="copy-stack campaign-copy">
                        {strategy.copy.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="copy-label">Launch moves</div>
                      <ul className="bullet-list">
                        {strategy.moves.map((move) => (
                          <li key={move}>{move}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="strategy-footer">
                    <div className="evidence-row">
                      {strategy.evidence.map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                    <div className="strategy-action-row">
                      <div className="channel-row">
                        {strategy.channels.map((channel) => (
                          <Badge key={channel} variant="outline">{channel}</Badge>
                        ))}
                      </div>
                      <Button className="launch-button" variant="default" onClick={() => setLaunchStrategy(strategy)}>
                        <GoogleAdsLogo />
                        Launch campaign
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {!filteredStrategies.length ? <div className="blank-state">No strategy matches this filter.</div> : null}
          </Section>
        )}
      </main>
      <LaunchDrawer strategy={launchStrategy} onClose={() => setLaunchStrategy(null)} />
    </div>
  );
}

export default App;
