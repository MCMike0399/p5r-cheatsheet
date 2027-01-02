#!/bin/bash
# Plan decisions for scripts/release.sh. No network and no tag creation.
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
release="$root/scripts/release.sh"
fail() {
   echo "FAIL: $*" >&2
   exit 1
}

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
git -C "$work" init -q -b main
git -C "$work" config user.email "release@example.com"
git -C "$work" config user.name "release"
mkdir -p "$work/ios/Config"

write_tree() {
   ver="$1"
   notes="$2"
   printf 'MARKETING_VERSION = %s\n' "$ver" >"$work/ios/Config/Version.xcconfig"
   if [ -n "$notes" ]; then
      printf '## %s\n\n%s\n' "$ver" "$notes" >"$work/CHANGELOG.md"
   else
      rm -f "$work/CHANGELOG.md"
   fi
   git -C "$work" add -A
   git -C "$work" commit -q -m "$ver"
}

plan_of() {
   sha="$1"
   out=$(mktemp)
   if ! GITHUB_OUTPUT="$out" ROOT="$work" RELEASE_SHA="$sha" "$release" plan >/dev/null; then
      rm -f "$out"
      return 1
   fi
   cat "$out"
   rm -f "$out"
}

write_tree 1.0.0 "Too old."
old=$(git -C "$work" rev-parse HEAD)
if plan_of "$old" >/dev/null 2>&1; then
   fail "plan accepted 1.0.0"
fi

write_tree 1.2.0 ""
empty=$(git -C "$work" rev-parse HEAD)
if plan_of "$empty" >/dev/null 2>&1; then
   fail "plan accepted an empty changelog"
fi

write_tree 1.2.0 "Write what testers should try."
placeholder=$(git -C "$work" rev-parse HEAD)
if plan_of "$placeholder" >/dev/null 2>&1; then
   fail "plan accepted the placeholder"
fi

write_tree 1.2.0 "Internal TestFlight build for the interno group."
first=$(git -C "$work" rev-parse HEAD)
planned=$(plan_of "$first")
printf '%s\n' "$planned" | grep -q 'release=true' || fail "first 1.2.0 should release"
printf '%s\n' "$planned" | grep -q "sha=$first" || fail "plan sha"
printf '%s\n' "$planned" | grep -q 'version=1.2.0' || fail "plan version"

git -C "$work" tag v1.2.0 "$first"
planned=$(plan_of "$first")
printf '%s\n' "$planned" | grep -q 'release=false' || fail "the tagged commit should not release again"

write_tree 1.2.0 "Same version, later commit."
second=$(git -C "$work" rev-parse HEAD)
planned=$(plan_of "$second")
printf '%s\n' "$planned" | grep -q 'release=false' || fail "a later commit with the same version should not release"
if git -C "$work" rev-parse 'v1.2.0^{commit}' | grep -q "$second"; then
   fail "plan moved the existing tag"
fi

echo "release plan ok"
