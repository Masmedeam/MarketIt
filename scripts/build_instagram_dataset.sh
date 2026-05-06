#!/usr/bin/env bash
set -euo pipefail

registry_file="data/startup_registry.json"
input_file="data/instagram_batch_raw.json"
out_file="data/startup_instagram_posts.jsonl"

: > "$out_file"

registry_json="$(cat "$registry_file")"

jq -s -c --argjson registry "$registry_json" '
  ($registry
  | to_entries
  | map(select(.value.instagramHandle != null))
  | map({key: .value.instagramHandle, value: .key})
  | from_entries) as $handleMap
  | .[0][]
  | ($handleMap[.owner.username]) as $startup
  | select($startup != null)
  | .startupQuery = $startup
  | .recordType = "post"
  | .channel = "instagram"
  | .canonicalName = $registry[.startupQuery].canonicalName
  | .canonicalDomain = $registry[.startupQuery].website
  | .instagramHandle = $registry[.startupQuery].instagramHandle
  | .source = "apify/instagram-profile-posts-scraper"
  | .metrics = {
      likes: .like_count,
      comments: .comment_count,
      views: .view_count,
      plays: .play_count
    }
  | .postId = .id
  | .postUrl = .url
  | .postedAt = .taken_at
  | .mediaType = (if .is_video then "video" else "image" end)
  | .mediaUrl = (.video_url // .image)
  | .thumbnailUrl = .image
  | .ownerUsername = .owner.username
  | .ownerFollowers = .owner.followers
  | .ownerVerified = .owner.is_verified
' "$input_file" > "$out_file"

jq -s '
  sort_by(.startupQuery)
  | group_by(.startupQuery)
  | map({
      startupQuery: .[0].startupQuery,
      posts: length,
      avgLikes: (map(.metrics.likes // 0) | add / length),
      avgComments: (map(.metrics.comments // 0) | add / length),
      avgViews: (map(.metrics.views // 0) | add / length),
      maxLikes: (map(.metrics.likes // 0) | max),
      maxComments: (map(.metrics.comments // 0) | max)
    })
' "$out_file" > data/startup_instagram_summary.json

wc -l "$out_file"
