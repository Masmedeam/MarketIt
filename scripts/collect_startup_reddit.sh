#!/usr/bin/env bash
set -euo pipefail

if [ -z "${APIFY_TOKEN:-}" ] && [ -f ".env" ]; then
  set -a
  source .env
  set +a
fi

registry_file="data/startup_registry.json"
out_file="data/startup_reddit_posts.jsonl"
summary_file="data/startup_reddit_summary.json"

: > "$out_file"

search_json_for_startup() {
  case "$1" in
    Replit) echo '["Replit"]' ;;
    Bolt) echo '["Bolt.new"]' ;;
    Lovable) echo '["Lovable"]' ;;
    Base44) echo '["Base44"]' ;;
    v0) echo '["v0 vercel"]' ;;
    FlutterFlow) echo '["FlutterFlow"]' ;;
    Thunkable) echo '["Thunkable"]' ;;
    Kilo) echo '["Kilo.ai"]' ;;
    Softr) echo '["Softr"]' ;;
    Glide) echo '["Glide apps"]' ;;
    Builder.ai) echo '["Builder.ai"]' ;;
    Flexity) echo '["Flexity"]' ;;
    OnSpace) echo '["OnSpace"]' ;;
    *) echo '[]' ;;
  esac
}

startup_order=(
  Replit
  Bolt
  Lovable
  Base44
  v0
  FlutterFlow
  Thunkable
  Kilo
  Softr
  Glide
  Builder.ai
  Flexity
  OnSpace
)

for startup in "${startup_order[@]}"; do
  slug="$(printf '%s' "$startup" | tr '[:upper:]' '[:lower:]' | tr '. ' '__')"
  raw_file="data/reddit_${slug}_raw.json"
  input_file="$(mktemp)"
  search_json="$(search_json_for_startup "$startup")"

  jq -n --argjson searches "$search_json" '{
    searches: $searches,
    searchPosts: true,
    searchComments: false,
    skipComments: true,
    skipUserPosts: true,
    skipCommunity: true,
    ignoreStartUrls: true,
    sort: "top",
    time: "year",
    maxItems: 10,
    maxPostCount: 10,
    scrollTimeout: 20,
    includeNSFW: false,
    proxy: {
      useApifyProxy: true,
      apifyProxyGroups: ["RESIDENTIAL"]
    }
  }' > "$input_file"

  if APIFY_TOKEN="$APIFY_TOKEN" apify call trudax/reddit-scraper-lite --input-file "$input_file" --output-dataset --silent --timeout 1200 > "$raw_file"; then
    jq -c --arg startup "$startup" '
      if type == "array" then
        .[]
      else
        .
      end
      | select(. != null)
      | {
          startupQuery: $startup,
          platform: "reddit",
          recordType: .dataType,
          dataType: .dataType,
          postId: .postId,
          commentId: (if .dataType == "comment" then .id else null end),
          id: .id,
          url: .url,
          title: .title,
          body: .body,
          username: .username,
          userId: .userId,
          communityName: .communityName,
          parsedCommunityName: .parsedCommunityName,
          category: .category,
          createdAt: .createdAt,
          scrapedAt: .scrapedAt,
          upVotes: .upVotes,
          numberOfComments: .numberOfComments,
          numberOfreplies: .numberOfreplies,
          upVoteRatio: .upVoteRatio,
          imageUrls: .imageUrls,
          thumbnailUrl: .thumbnailUrl,
          link: .link,
          isVideo: .isVideo,
          isAd: .isAd,
          over18: .over18,
          html: .html,
          source: "apify/trudax-reddit-scraper-lite",
          metrics: {
            upvotes: .upVotes,
            comments: .numberOfComments,
            replies: .numberOfreplies,
            upVoteRatio: .upVoteRatio
          }
        }
    ' "$raw_file" >> "$out_file"
  else
    jq -n --arg startup "$startup" --arg file "$raw_file" '{
      startupQuery: $startup,
      error: "apify call failed",
      rawFile: $file
    }' > "$raw_file"
  fi

  rm -f "$input_file"
done

jq -s '
  sort_by(.startupQuery)
  | group_by(.startupQuery)
  | map({
      startupQuery: .[0].startupQuery,
      records: length,
      posts: (map(select(.recordType == "post")) | length),
      comments: (map(select(.recordType == "comment")) | length),
      avgPostUpVotes: (
        map(select(.recordType == "post") | .upVotes // empty)
        | if length > 0 then (add / length) else null end
      ),
      avgPostComments: (
        map(select(.recordType == "post") | .numberOfComments // empty)
        | if length > 0 then (add / length) else null end
      ),
      avgCommentUpVotes: (
        map(select(.recordType == "comment") | .upVotes // empty)
        | if length > 0 then (add / length) else null end
      ),
      maxPostUpVotes: (
        map(select(.recordType == "post") | .upVotes // empty)
        | if length > 0 then max else null end
      )
    })
' "$out_file" > "$summary_file"

wc -l "$out_file"
