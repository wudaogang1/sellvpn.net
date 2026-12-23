#!/usr/bin/env bash
# Publish from the repository root. Each workflow owns a disjoint set of paths.
set -euo pipefail

case "${1:-}" in
  site)
    source_dir=docs/.vuepress/dist
    test -s "$source_dir/index.html"
    message="Deploy to GitHub pages"
    ;;
  sub)
    source_dir=docs/.vuepress/public/sub
    files=(clash.yaml v2ray.txt status.json)
    for file in "${files[@]}"; do
      if [[ ! -f "$source_dir/$file" || ! -s "$source_dir/$file" || -L "$source_dir/$file" ]]; then
        echo "Missing or empty subscription file: $file" >&2
        exit 1
      fi
    done
    jq -e '
      .method == "mihomo-https" and .checkOrigin == "github" and .autoSelect == true and
      (.updatedAt | sub("[.][0-9]+Z$"; "Z") | fromdateiso8601 > 0) and
      (.count | type == "number" and . > 0 and . == floor) and
      (.removed | type == "number" and . >= 0 and . == floor)
    ' "$source_dir/status.json" >/dev/null
    message="Refresh free subscriptions"
    ;;
  *) echo "Usage: $0 site|sub" >&2; exit 2 ;;
esac

# Never push a snapshot taken before the build or node checks. If the other
# workflow publishes first, apply our files again on top of its new commit.
git fetch --no-tags origin refs/heads/gh-pages
for attempt in 1 2 3; do
  base=$(git rev-parse FETCH_HEAD)
  pages=$(mktemp -d)
  git worktree add --detach "$pages" "$base"
  trap 'git worktree remove --force "$pages"' EXIT

  if [[ "$1" == sub ]]; then
    mkdir -p "$pages/sub"
    for file in "${files[@]}"; do
      cp "$source_dir/$file" "$pages/sub/$file"
      git -C "$pages" add -f -- "sub/$file"
    done
  else
    # Keep prior hashed assets, just like the previous keep_history deployment.
    rsync -ac --exclude='/.git' --exclude='/sub' "$source_dir/" "$pages/"
    git -C "$pages" add -f -- . ':(exclude)sub'
  fi

  if git -C "$pages" diff --cached --quiet; then
    echo 'Already up to date.'
    exit 0
  fi
  git -C "$pages" -c user.name='github-actions[bot]' \
    -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit -qm "$message"
  head=$(git -C "$pages" rev-parse HEAD)
  if git push origin "$head:refs/heads/gh-pages"; then
    exit 0
  fi

  git fetch --no-tags origin refs/heads/gh-pages
  if [[ "$(git rev-parse FETCH_HEAD)" == "$base" || "$attempt" == 3 ]]; then
    exit 1
  fi
  git worktree remove "$pages"
  trap - EXIT
done
