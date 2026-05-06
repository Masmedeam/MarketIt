# Ad Scrape Log

## Replit

- Advertiser: `Replit, Inc`
- Google Ads Transparency URL: `https://adstransparency.google.com/advertiser/AR15350349850482835457?hl=en&region=US`
- Actor: `silva95gustavo/google-ads-scraper`
- Apify endpoint: `https://api.apify.com/v2/acts/silva95gustavo~google-ads-scraper/run-sync-get-dataset-items`
- Local artifacts:
  - `data/replit_ads_sample.json`
  - `data/replit_ads_sample.csv`
  - `data/replit_ads_endpoint_response.json`
  - `data/replit_ads_ocr_test.json`
  - `data/startup_ad_campaigns.jsonl`

## What the first pass returns

- `adLibraryUrl`
- `advertiserId`
- `advertiserName`
- `creativeId`
- `format`
- `firstShown`
- `lastShown`
- `numServedDays`
- `previewUrl`
- `creativeRegions`
- `regionStats`
- `targeting`
- `variations`

## Notes

- The metadata-only pass does not expose clean headline/body copy fields.
- With `ocr: true`, the actor can populate campaign text inside `variations`, including `clickUrl`, `headline`, and `description` for some creatives.
- For indexing ads, the practical row key is still `advertiserId + creativeId`, but now we can also store the copy fields from `variations[0]`.

## Canonical dataset

- Use `data/startup_ad_campaigns.jsonl` as the single append-only file for all startup campaign rows.
- Current rows in the canonical dataset: `83`
- Rows by startup:
  - `Replit`: `3`
  - `Bolt`: `5`
  - `Lovable`: `5`
  - `Glide`: `5`
  - `v0 / Vercel`: `5`
  - `Base44`: `10`
  - `Thunkable`: `10`
  - `FlutterFlow`: `10`
  - `Softr`: `10`
  - `Kilo`: `10`
  - `Builder.ai`: `10`

## Unresolved

- `Base44` resolves in the public UI only as a domain-level bucket, but the Apify scrape for that bucket returned `WIX.COM LTD.`-attributed creatives pointing at Base44 URLs, so I appended those rows to the canonical file under `startupQuery: Base44`.
- `Flexity` returned no rows from the public bucket.
- `OnSpace` returned no rows from the public bucket.

## Social Pass

- Use `data/startup_social_posts.jsonl` as the raw tweet-level file for startup X data.
- Use `data/startup_social_summary.json` for startup-level engagement comparisons.
- Normalized engagement fields are stored under `engagement.likes`, `engagement.replies`, `engagement.reposts`, `engagement.views`, and `engagement.bookmarks`.
- Current successful social rows: `47`
- Startups with social rows:
  - `Replit`
  - `Bolt`
  - `Lovable`
  - `Base44`
  - `v0`
  - `FlutterFlow`
  - `Thunkable`
  - `Kilo`
  - `Softr`
  - `Glide`

## Unified Layer

- Use `data/startup_registry.json` as the canonical identity map for startups, domains, X handles, and coverage notes.
- Use `data/unified_startup_dataset.jsonl` as the joined row-level dataset across ads and social.
- Use `data/unified_startup_summary.json` for combined per-startup counts across both channels.
- Current unified row count: `130`
- Unified dataset coverage:
  - `ad` rows: `83`
  - `social` rows: `47`
- The unified schema adds:
  - `recordType`
  - `channel`
  - `canonicalName`
  - `canonicalDomain`
  - `xHandle`
  - `source`
  - `metrics`

## Instagram Pass

- Use `data/startup_instagram_posts.jsonl` as the raw Instagram post-level file.
- Use `data/startup_instagram_summary.json` for startup-level Instagram engagement comparisons.
- Official Instagram handles verified in this pass:
  - `Bolt` -> `@boltdotnew`
  - `Lovable` -> `@lovable.dev`
  - `FlutterFlow` -> `@flutterflow`
  - `Thunkable` -> `@thunkable`
  - `Glide` -> `@glideapps`
- Current successful Instagram rows: `24`
- Startups with Instagram rows:
  - `Bolt`
  - `Lovable`
  - `FlutterFlow`
  - `Thunkable`
  - `Glide`
- Instagram handles still unresolved or returning no usable public rows:
  - `Replit`
  - `Base44`
  - `v0`
  - `Kilo`
  - `Softr`
  - `Builder.ai`
  - `Flexity`
  - `OnSpace`

## Capital / Ownership Pass

- Use `data/startup_capital_registry.json` for the current funding and ownership summary by startup.
- Main outcomes from the web pass:
  - `Replit`: venture-backed; latest public round reported at $400M / $9B valuation.
  - `Bolt`: product of `StackBlitz`; secondary sources point to a 2025 Series B around $105.5M.
  - `Lovable`: venture-backed; latest public round reported at $330M / $6.6B valuation.
  - `Base44`: acquired by `Wix` for about $80M cash.
  - `v0`: product of `Vercel`; latest public parent round was Vercel's $300M Series F.
  - `FlutterFlow`: venture-backed; latest public round reported at $25.5M Series A.
  - `Thunkable`: venture-backed; latest public round reported at $30M Series B.
  - `Kilo`: venture-backed; latest public round reported at $8M seed.
  - `Softr`: venture-backed; latest public round reported at $13.5M Series A.
  - `Glide`: venture-backed; latest public round reported at $20M Series A.
  - `Builder.ai`: venture-backed but now in insolvency proceedings.
  - `Flexity`: no public funding found in this pass.
  - `OnSpace`: no public funding found in this pass.

## Official Social Handles Found On Startup Sites

- Added `linkedinHandle` and `tiktokHandle` fields to `data/startup_registry.json` where the official site exposed them.
- LinkedIn handles found:
  - `Replit` -> `repl-it`
  - `Bolt` -> `boltdotnew`
  - `Lovable` -> `lovable-dev`
  - `Base44` -> `base44`
  - `v0` -> `v0dev`
  - `FlutterFlow` -> `flutterflow`
  - `Thunkable` -> `thunkable`
  - `Softr` -> `softr`
  - `Glide` -> `glideapps`
- TikTok handles found:
  - `Replit` -> `replit`

## LinkedIn / TikTok Pass

- Raw LinkedIn actor output: `data/linkedin_batch_raw.json`, `data/linkedin_batch_extra_raw.json`
- Combined LinkedIn raw file: `data/linkedin_batch_all_raw.json`
- Normalized LinkedIn rows: `data/startup_linkedin_posts.jsonl`
- LinkedIn summary: `data/startup_linkedin_summary.json`
- Raw TikTok actor output: `data/tiktok_batch_raw.json`
- Normalized TikTok rows: `data/startup_tiktok_posts.jsonl`
- TikTok summary: `data/startup_tiktok_summary.json`
- Current usable rows:
  - LinkedIn: `45`
  - TikTok: `5`
- Current LinkedIn coverage:
  - `Replit`
  - `Bolt`
  - `Lovable`
  - `Base44`
  - `v0`
  - `FlutterFlow`
  - `Thunkable`
  - `Softr`
  - `Glide`
- Current TikTok coverage:
  - `Replit`
- Unified dataset updated to `204` total rows across ads, X, Instagram, LinkedIn, and TikTok.

## Website Content Crawler Pass

- Actor used: `apify/website-content-crawler`
- Raw site crawls saved as `data/website_*_raw.json`
- Normalized page rows: `data/startup_website_pages.jsonl`
- Website summary: `data/startup_website_summary.json`
- Pricing notes: `data/startup_website_pricing_notes.md`
- This pass focused on pricing and about pages for startup positioning and pricing comparison.

## Reddit Pass

- Actor used: `trudax/reddit-scraper-lite`
- Raw Reddit outputs saved as `data/reddit_*_raw.json`
- Normalized Reddit rows: `data/startup_reddit_posts.jsonl`
- Reddit summary: `data/startup_reddit_summary.json`
- Current usable Reddit rows: `130`
- Collection mode: post-level search results only, with `upVotes` and `numberOfComments` as the main engagement signals
- Unified dataset updated to `334` total rows across ads, X, Instagram, LinkedIn, TikTok, and Reddit
