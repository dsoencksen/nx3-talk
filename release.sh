TAG="v$(node -p "require('./package.json').version")"
npm run release:package -- --mac-arm64
DMG="$(find out/make -type f -name '*-macos-arm64.dmg' -print -quit)"
test -n "$DMG"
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
