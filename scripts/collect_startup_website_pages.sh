#!/usr/bin/env bash
set -euo pipefail

if [ -z "${APIFY_TOKEN:-}" ] && [ -f ".env" ]; then
  set -a
  source .env
  set +a
fi

registry_file="data/startup_registry.json"
out_file="data/startup_website_pages.jsonl"
summary_file="data/startup_website_summary.json"

: > "$out_file"

registry_json="$(cat "$registry_file")"

targets=(
  'Replit|https://replit.com/pricing|pricing'
  'Bolt|https://bolt.new/pricing|pricing'
  'Lovable|https://lovable.dev/pricing|pricing'
  'Base44|https://base44.com/pricing|pricing'
  'v0|https://vercel.com/blog/updated-v0-pricing|pricing'
  'FlutterFlow|https://flutterflow.io/pricing|pricing'
  'Thunkable|https://thunkable.com/pricing|pricing'
  'Kilo|https://kilo.ai/about|about'
  'Softr|https://www.softr.io/pricing|pricing'
  'Glide|https://www.glideapps.com/pricing|pricing'
  'Builder.ai|https://www.builder.ai/pricing|pricing'
  'Flexity|https://www.flexity.ai/pricing|pricing'
  'OnSpace|https://www.onspace.ai/pricing|pricing'
)

for entry in "${targets[@]}"; do
  IFS='|' read -r startup url kind <<< "$entry"
  startup_slug="$(printf '%s' "$startup" | tr '[:upper:]' '[:lower:]')"
  kind_slug="$(printf '%s' "$kind" | tr '/' '_')"
  raw_file="data/website_${startup_slug}_${kind_slug}_raw.json"

  if [ -f "$raw_file" ]; then
    rm "$raw_file"
  fi

  curl -sS -X POST "https://api.apify.com/v2/acts/apify~website-content-crawler/run-sync-get-dataset-items?token=${APIFY_TOKEN}" \
    -H 'Content-Type: application/json' \
    -d "$(jq -n --arg url "$url" '{
      startUrls: [{url: $url}],
      maxCrawlDepth: 0,
      maxCrawlPages: 1,
      crawlerType: "playwright:adaptive",
      useSitemaps: false,
      respectRobotsTxtFile: true,
      keepUrlFragments: false,
      blockMedia: true,
      debug: false
    }')" > "$raw_file"

  jq -c --argjson registry "$registry_json" --arg startup "$startup" --arg url "$url" --arg kind "$kind" '
    if type == "array" then
      .[]
    else
      .
    end
    | select(.error == null)
    | {
        startupQuery: $startup,
        kind: $kind,
        pageUrl: .url,
        loadedUrl: .crawl.loadedUrl,
        httpStatusCode: .crawl.httpStatusCode,
        title: .metadata.title,
        description: .metadata.description,
        text: .text,
        markdown: .markdown,
        htmlUrl: .htmlUrl,
        screenshotUrl: .screenshotUrl,
        canonicalName: $registry[$startup].canonicalName,
        canonicalDomain: $registry[$startup].website,
        source: "apify/website-content-crawler"
      }
  ' "$raw_file" >> "$out_file"
done

jq -s '
  group_by(.startupQuery)
  | map({
      startupQuery: .[0].startupQuery,
      pages: length,
      kinds: (map(.kind) | unique),
      pagesWithPriceKeyword: (map(select((.text // "" | ascii_downcase | test("pricing|plan|plans|price|billing|credits")))) | length)
    })
' "$out_file" > "$summary_file"

wc -l "$out_file"
