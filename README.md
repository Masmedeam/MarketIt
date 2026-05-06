# MarketIt

MarketIt is a local competitive analysis app for app-builder startups.

It collects and compares:

- Google Ads Transparency data
- X, Instagram, LinkedIn, TikTok, and Reddit posts
- website pricing and positioning pages
- funding and ownership context
- campaign strategy ideas based on blindspots in the data

## What the app does

- `Campaigns` is the main workspace.
- It turns the dataset into market-entry strategies for a new competitor.
- Each strategy includes evidence, copy, and a launch panel.
- Clicking `Launch campaign` opens a right-side panel with the first asset preview.

## Local assets

Campaign preview images live in `public/campaign-assets/`.

The app expects this naming pattern:

```text
public/campaign-assets/{campaign-id}.png
```

Example campaign ids:

- `fixed-price.png`
- `production-trust.png`
- `build-receipt.png`
- `developer-ownership.png`

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The app is designed as a static client and can be served without a backend.
