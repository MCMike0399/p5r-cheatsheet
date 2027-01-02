#!/bin/bash
# Decide and publish one iOS release.
#
# plan writes version, sha, and release=true|false to GITHUB_OUTPUT when that
# variable is set. release=true only when vX.Y.Z does not exist yet, the
# marketing version is at least 1.2.0, and CHANGELOG.md has a real section.
# A tag that already exists is left where it is. The same version on a later
# commit releases nothing.
#
# publish creates the lightweight tag and the GitHub Release for that commit.
# It does not upload to TestFlight. release.yml calls the TestFlight workflow
# after publish, and only when plan said release=true.
set -euo pipefail

SCRIPT_ROOT=$(cd "$(dirname "$0")/.." && pwd)
ROOT="${ROOT:-$SCRIPT_ROOT}"
GUARD="$SCRIPT_ROOT/ios/scripts/release-guard.sh"
REPO="${REPO:-MCMike0399/p5r-cheatsheet}"
SHA="${RELEASE_SHA:-$(git -C "$ROOT" rev-parse HEAD)}"

marketing_at() {
   git -C "$ROOT" show "$1:ios/Config/Version.xcconfig" | sed -n 's/^MARKETING_VERSION = //p' | head -1 | tr -d '[:space:]'
}

tag_commit() {
   git -C "$ROOT" rev-parse --verify "$1^{commit}" 2>/dev/null || true
}

version_at_least_120() {
   python3 -c '
import sys
parts = [int(x) for x in sys.argv[1].split(".")]
while len(parts) < 3:
    parts.append(0)
sys.exit(0 if tuple(parts[:3]) >= (1, 2, 0) else 1)
' "$1"
}

write_output() {
   key="$1"
   value="$2"
   if [ -n "${GITHUB_OUTPUT:-}" ]; then
      printf '%s=%s\n' "$key" "$value" >>"$GITHUB_OUTPUT"
   else
      printf '%s=%s\n' "$key" "$value"
   fi
}

plan() {
   ver=$(marketing_at "$SHA")
   if ! printf '%s' "$ver" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$'; then
      echo "MARKETING_VERSION at $SHA is not x.y.z" >&2
      return 1
   fi
   if ! version_at_least_120 "$ver"; then
      echo "version $ver is below 1.2.0" >&2
      return 1
   fi
   if ! notes=$("$GUARD" notes "$ver" "$SHA"); then
      return 1
   fi
   if printf '%s\n' "$notes" | grep -q 'Write what testers should try'; then
      echo "CHANGELOG section for $ver is still the placeholder" >&2
      return 1
   fi
   existing=$(tag_commit "v$ver")
   release=false
   if [ -z "$existing" ]; then
      release=true
   elif [ "$existing" = "$SHA" ]; then
      echo "v$ver already points at $SHA" >&2
   else
      echo "v$ver already points at $existing, not $SHA. This commit is not a new version." >&2
   fi
   write_output version "$ver"
   write_output sha "$SHA"
   write_output release "$release"
}

publish() {
   ver=$(marketing_at "$SHA")
   tag="v$ver"
   existing=$(tag_commit "$tag")
   if [ -n "$existing" ] && [ "$existing" != "$SHA" ]; then
      echo "refusing to move $tag from $existing to $SHA" >&2
      return 1
   fi
   if [ -z "$existing" ]; then
      gh api --method POST "repos/$REPO/git/refs" -f ref="refs/tags/$tag" -f sha="$SHA" >/dev/null
   fi
   pointed=$(gh api "repos/$REPO/git/ref/tags/$tag" --jq .object.sha)
   if [ "$pointed" != "$SHA" ]; then
      echo "$tag points at $pointed, not $SHA" >&2
      return 1
   fi
   if gh release view "$tag" --repo "$REPO" >/dev/null 2>&1; then
      echo "GitHub Release $tag already exists" >&2
      return 0
   fi
   notes=$("$GUARD" notes "$ver" "$SHA")
   printf '%s\n' "$notes" | gh release create "$tag" --repo "$REPO" --target "$SHA" --title "$ver" --notes-file -
}

cmd="${1:-}"
case "$cmd" in
   plan) plan ;;
   publish) publish ;;
   *)
      echo "usage: release.sh <plan|publish>" >&2
      exit 2
      ;;
esac
