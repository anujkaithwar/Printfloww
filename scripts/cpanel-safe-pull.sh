#!/usr/bin/env bash
set -euo pipefail

# Safe GitHub -> cPanel update script (zero rebuild, preserves data/ and .env)
BRANCH="${1:-main}"

mkdir -p data/uploads tmp

if [ -f data/store.json ]; then
  cp -f data/store.json "data/store.pre-update.json" || true
fi

# Discard accidental local modifications on tracked build files (e.g. index.html / CRLF diffs)
# Untracked/gitignored runtime files (data/, .env, node_modules/) remain completely untouched.
git fetch origin "$BRANCH"
git reset --hard "origin/$BRANCH"

if [ -f scripts/sync-cpanel-htaccess.sh ]; then
  bash scripts/sync-cpanel-htaccess.sh .htaccess
fi

# Restart cPanel Phusion Passenger gracefully without running npm run build
touch tmp/restart.txt
echo "Updated from origin/$BRANCH and signaled Passenger restart (no rebuild needed)."
