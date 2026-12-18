#!/usr/bin/env bash
set -euo pipefail

TAG="v$(node -p "require('./package.json').version")"

if ! command -v gh >/dev/null 2>&1; then
  echo "Fehler: GitHub CLI (gh) ist nicht installiert oder nicht im PATH." >&2
  exit 1
fi

if git show-ref --verify --quiet "refs/tags/$TAG"; then
  echo "Fehler: Tag '$TAG' existiert bereits lokal." >&2
  exit 1
fi

if git ls-remote --exit-code --tags origin "refs/tags/$TAG" >/dev/null; then
  echo "Fehler: Tag '$TAG' existiert bereits auf origin." >&2
  exit 1
else
  status=$?
  if [ "$status" -ne 2 ]; then
    echo "Fehler: Remote-Tags konnten nicht geprüft werden." >&2
    exit "$status"
  fi
fi

npm run release:package -- --mac-arm64

DMG="$(find out/make -type f -name '*-macos-arm64.dmg' -print -quit)"
if [ -z "$DMG" ] || [ ! -s "$DMG" ]; then
  echo "Fehler: Kein nicht-leeres macOS-arm64-DMG gefunden." >&2
  exit 1
fi

git tag "$TAG"
git push origin "$TAG"
gh release create "$TAG" "$DMG" \
  --draft \
  --title "$TAG" \
  --generate-notes \
  --verify-tag
gh workflow run release.yml \
  --ref main \
  -f tag="$TAG"
