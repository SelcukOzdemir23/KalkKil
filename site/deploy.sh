#!/usr/bin/env bash
# Siteyi yerelde derler ve gh-pages dalına sıradan bir commit olarak iter.
# GitHub Actions kullanılmaz; Pages "Deploy from a branch: gh-pages /" ayarıyla yayınlar.
set -euo pipefail

SITE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(git -C "$SITE" rev-parse --show-toplevel)"
SHA="$(git -C "$REPO" rev-parse --short HEAD)"
WT="$(mktemp -d)"
trap 'git -C "$REPO" worktree remove --force "$WT" >/dev/null 2>&1 || true; rm -rf "$WT"' EXIT

(cd "$SITE" && npx astro build)

if git -C "$REPO" fetch -q origin gh-pages 2>/dev/null; then
  git -C "$REPO" worktree add -q -B gh-pages "$WT" origin/gh-pages
else
  git -C "$REPO" worktree add -q --detach "$WT"
  git -C "$WT" checkout -q --orphan gh-pages
  git -C "$WT" rm -rq --cached . >/dev/null 2>&1 || true
fi

# Eski dosyaları sil, yenilerini koy (.git hariç).
find "$WT" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R "$SITE/dist/." "$WT/"
touch "$WT/.nojekyll"

git -C "$WT" add -A
if git -C "$WT" diff --cached --quiet; then
  echo "Değişiklik yok."
  exit 0
fi
git -C "$WT" commit -q -m "site: $SHA"
git -C "$WT" push -q origin gh-pages
echo "Gönderildi: https://selcukozdemir23.github.io/KalkKil/"
