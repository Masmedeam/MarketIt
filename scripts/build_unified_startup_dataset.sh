#!/usr/bin/env bash
set -euo pipefail

registry_file="data/startup_registry.json"
ad_file="data/startup_ad_campaigns.jsonl"
social_file="data/startup_social_posts.jsonl"
instagram_file="data/startup_instagram_posts.jsonl"
linkedin_file="data/startup_linkedin_posts.jsonl"
tiktok_file="data/startup_tiktok_posts.jsonl"
reddit_file="data/startup_reddit_posts.jsonl"
out_file="data/unified_startup_dataset.jsonl"

: > "$out_file"

registry_json="$(cat "$registry_file")"

jq -s -c --argjson registry "$registry_json" '
  .[]
  | .recordType = "ad"
  | .channel = "google_ads"
  | .canonicalName = $registry[.startupQuery].canonicalName
  | .canonicalDomain = $registry[.startupQuery].website
  | .xHandle = $registry[.startupQuery].xHandle
  | .source = "apify/silva95gustavo-google-ads-scraper"
  | .metrics = null
' "$ad_file" >> "$out_file"

jq -s -c --argjson registry "$registry_json" '
  .[]
  | .recordType = "social"
  | .channel = "x"
  | .canonicalName = $registry[.startupQuery].canonicalName
  | .canonicalDomain = $registry[.startupQuery].website
  | .xHandle = $registry[.startupQuery].xHandle
  | .source = "apify/maximedupre-twitter-scraper"
  | .metrics = {
      likes: .engagement.likes,
      replies: .engagement.replies,
      reposts: .engagement.reposts,
      views: .engagement.views,
      bookmarks: .engagement.bookmarks
    }
' "$social_file" >> "$out_file"

jq -s -c --argjson registry "$registry_json" '
  .[]
  | .recordType = "post"
  | .channel = "instagram"
  | .canonicalName = $registry[.startupQuery].canonicalName
  | .canonicalDomain = $registry[.startupQuery].website
  | .xHandle = $registry[.startupQuery].xHandle
  | .instagramHandle = $registry[.startupQuery].instagramHandle
  | .source = "apify/instagram-profile-posts-scraper"
  | .metrics = {
      likes: .like_count,
      comments: .comment_count,
      views: .view_count,
      plays: .play_count
    }
' "$instagram_file" >> "$out_file"

jq -s -c --argjson registry "$registry_json" '
  .[]
  | .recordType = "post"
  | .channel = "linkedin"
  | .canonicalName = $registry[.startupQuery].canonicalName
  | .canonicalDomain = $registry[.startupQuery].website
  | .xHandle = $registry[.startupQuery].xHandle
  | .linkedinHandle = $registry[.startupQuery].linkedinHandle
  | .source = "apify/harvestapi-linkedin-company-posts"
  | .metrics = {
      likes: .metrics.likes,
      comments: .metrics.comments,
      shares: .metrics.shares
    }
' "$linkedin_file" >> "$out_file"

jq -s -c --argjson registry "$registry_json" '
  .[]
  | .recordType = "post"
  | .channel = "tiktok"
  | .canonicalName = $registry[.startupQuery].canonicalName
  | .canonicalDomain = $registry[.startupQuery].website
  | .xHandle = $registry[.startupQuery].xHandle
  | .tiktokHandle = $registry[.startupQuery].tiktokHandle
  | .source = "apify/clockworks-tiktok-profile-scraper"
  | .metrics = {
      likes: .metrics.likes,
      comments: .metrics.comments,
      shares: .metrics.shares,
      views: .metrics.views,
      collects: .metrics.collects,
      reposts: .metrics.reposts
    }
' "$tiktok_file" >> "$out_file"

jq -s -c --argjson registry "$registry_json" '
  .[]
  | .recordType = .recordType
  | .channel = "reddit"
  | .canonicalName = $registry[.startupQuery].canonicalName
  | .canonicalDomain = $registry[.startupQuery].website
  | .xHandle = $registry[.startupQuery].xHandle
  | .source = "apify/trudax-reddit-scraper-lite"
  | .metrics = {
      upvotes: .upVotes,
      comments: .numberOfComments,
      replies: .numberOfreplies,
      upVoteRatio: .upVoteRatio
    }
' "$reddit_file" >> "$out_file"

jq -s '
  sort_by(.startupQuery)
  | group_by(.startupQuery)
  | map({
      startupQuery: .[0].startupQuery,
      recordCount: length,
      channelCounts: (
        sort_by(.channel)
        | group_by(.channel)
        | map({key: .[0].channel, value: length})
        | from_entries
      ),
      adCount: (map(select(.channel == "google_ads")) | length),
      xCount: (map(select(.channel == "x")) | length),
      instagramCount: (map(select(.channel == "instagram")) | length),
      linkedinCount: (map(select(.channel == "linkedin")) | length),
      tiktokCount: (map(select(.channel == "tiktok")) | length),
      redditCount: (map(select(.channel == "reddit")) | length)
    })
' "$out_file" > data/unified_startup_summary.json

wc -l "$out_file"
