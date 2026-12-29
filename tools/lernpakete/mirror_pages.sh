#!/usr/bin/env bash
# GitHub Pages of this repo is served from branch $PAGES_BRANCH (/docs), not from main.
# Copies docs/lernpakete + docs/study-packs from main into that branch when they differ.
# If Pages is ever switched to main /docs (Settings -> Pages), set PAGES_BRANCH to "" in the workflow -> no-op.
set -e
PB="${PAGES_BRANCH:-}"; [ -z "$PB" ] && exit 0
W=/tmp/pages_mirror; rm -rf $W
git fetch -q --depth 1 origin "$PB" || { echo "Pages-Branch $PB nicht gefunden"; exit 0; }
git worktree add -q -f $W FETCH_HEAD
mkdir -p $W/docs
for d in lernpakete study-packs mathe math; do rm -rf $W/docs/$d; [ -d docs/$d ] && cp -r docs/$d $W/docs/; done
for f in sitemap.xml robots.txt; do [ -f docs/$f ] && cp docs/$f $W/docs/; done
cd $W
git add docs
if ! git diff --cached --quiet; then
  git commit -q -m "Lernpakete: Pages-Seite aktualisiert"
  git push -q origin HEAD:refs/heads/"$PB" && echo "Pages aktualisiert ($PB)"
fi
cd - >/dev/null; git worktree remove -f $W
