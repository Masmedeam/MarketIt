#!/usr/bin/env bash
set -euo pipefail

out="data/startup_social_posts.jsonl"
: > "$out"

add_rows() {
  local startup="$1"
  local file="$2"
  jq -c --arg startup "$startup" '
    .[]
    | .recordType = (.type // "tweet")
    | .startupQuery = $startup
    | .platform = "x"
    | .source = "apify/maximedupre-twitter-scraper"
    | .engagement = {
        likes: .nbLikes,
        replies: .nbReplies,
        reposts: .nbReposts,
        views: .nbViews,
        bookmarks: .nbBookmarks
      }
  ' "$file" >> "$out"
}

add_rows Replit data/twitter_replit_social.json
add_rows Bolt data/twitter_bolt_social.json
add_rows Lovable data/twitter_lovable_social.json
add_rows Base44 data/twitter_base44_social.json
add_rows v0 data/twitter_v0_social.json
add_rows FlutterFlow data/twitter_flutterflow_social.json
add_rows Thunkable data/twitter_thunkable_social.json
add_rows Kilo data/twitter_kilo_social.json
add_rows Softr data/twitter_softr_social.json
add_rows Glide data/twitter_glide_social.json

wc -l "$out"

jq -s '
  group_by(.startupQuery)
  | map({
      startupQuery: .[0].startupQuery,
      posts: length,
      avgLikes: (map(.engagement.likes) | add / length),
      avgReplies: (map(.engagement.replies) | add / length),
      avgReposts: (map(.engagement.reposts) | add / length),
      avgViews: (map(.engagement.views) | add / length),
      maxLikes: (map(.engagement.likes) | max),
      maxReplies: (map(.engagement.replies) | max)
    })
' "$out" > data/startup_social_summary.json
