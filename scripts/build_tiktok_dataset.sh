#!/usr/bin/env bash
set -euo pipefail

registry_file="data/startup_registry.json"
input_file="data/tiktok_batch_raw.json"
out_file="data/startup_tiktok_posts.jsonl"

: > "$out_file"

registry_json="$(cat "$registry_file")"

jq -s -c --argjson registry "$registry_json" '
  ($registry
   | to_entries
   | map(select(.value.tiktokHandle != null))
   | map({key: .value.tiktokHandle, value: .key})
   | from_entries) as $handleMap
  | .[0][]
  | ($handleMap[.input]) as $startup
  | select($startup != null)
  | .startupQuery = $startup
  | .recordType = "post"
  | .channel = "tiktok"
  | .platform = "tiktok"
  | .canonicalName = $registry[.startupQuery].canonicalName
  | .canonicalDomain = $registry[.startupQuery].website
  | .tiktokHandle = $registry[.startupQuery].tiktokHandle
  | .source = "apify/clockworks-tiktok-profile-scraper"
  | .text = .text
  | .postedAt = .createTimeISO
  | .postId = .id
  | .postUrl = .webVideoUrl
  | .authorName = .authorMeta.name
  | .authorNickname = .authorMeta.nickName
  | .authorUrl = .authorMeta.profileUrl
  | .mediaUrls = ([.webVideoUrl] + (.mediaUrls // []))
  | .metrics = {
      likes: .diggCount,
      comments: .commentCount,
      shares: .shareCount,
      views: .playCount,
      collects: .collectCount,
      reposts: .repostCount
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
      avgViews: (map(.metrics.views // 0) | add / length),
      maxLikes: (map(.metrics.likes // 0) | max),
      maxComments: (map(.metrics.comments // 0) | max)
    })
' "$out_file" > data/startup_tiktok_summary.json

wc -l "$out_file"
