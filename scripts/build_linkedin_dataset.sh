#!/usr/bin/env bash
set -euo pipefail

registry_file="data/startup_registry.json"
input_file="data/linkedin_batch_all_raw.json"
out_file="data/startup_linkedin_posts.jsonl"

: > "$out_file"

registry_json="$(cat "$registry_file")"

jq -s -c --argjson registry "$registry_json" '
  ($registry
   | to_entries
   | map(select(.value.linkedinHandle != null))
   | map({key: ("https://www.linkedin.com/company/" + .value.linkedinHandle), value: .key})
   | from_entries) as $urlMap
  | .[0][]
  | (.query.targetUrl | sub("\\?.*$";"") | rtrimstr("/")) as $targetUrl
  | ($urlMap[$targetUrl]) as $startup
  | select($startup != null)
  | .startupQuery = $startup
  | .recordType = "post"
  | .channel = "linkedin"
  | .platform = "linkedin"
  | .canonicalName = $registry[.startupQuery].canonicalName
  | .canonicalDomain = $registry[.startupQuery].website
  | .linkedinHandle = $registry[.startupQuery].linkedinHandle
  | .source = "apify/harvestapi-linkedin-company-posts"
  | .text = .content
  | .postedAt = .postedAt.date
  | .postId = .id
  | .postUrl = .linkedinUrl
  | .authorName = .author.name
  | .authorUrl = .author.linkedinUrl
  | .authorType = .author.type
  | .mediaUrls = (.postImages // [] | map(.url))
  | .metrics = {
      likes: .engagement.likes,
      comments: .engagement.comments,
      shares: .engagement.shares,
      reactions: (.engagement.reactions // [] | map({type, count}))
    }
' "$input_file" > "$out_file"

jq -s '
  sort_by(.startupQuery)
  | group_by(.startupQuery)
  | map({
      startupQuery: .[0].startupQuery,
      posts: length,
      avgLikes: (map(.metrics.likes // 0) | add / length),
      avgComments: (map(.metrics.comments // 0) | add / length),
      avgShares: (map(.metrics.shares // 0) | add / length),
      maxLikes: (map(.metrics.likes // 0) | max),
      maxComments: (map(.metrics.comments // 0) | max)
    })
' "$out_file" > data/startup_linkedin_summary.json

wc -l "$out_file"
