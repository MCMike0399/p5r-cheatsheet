#!/bin/bash
# Refusal checks for the TestFlight guard. No network and no signing.
set -euo pipefail

root=$(cd "$(dirname "$0")/../.." && pwd)
guard="$root/ios/scripts/release-guard.sh"
reserve="$root/ios/scripts/reserve-build.sh"
retry="$root/ios/scripts/retry-unstarted.sh"
fail() {
   echo "FAIL: $*" >&2
   exit 1
}

"$root/ios/scripts/release-guard.sh" ci

# shellcheck disable=SC1090
. "$reserve"
[ "$(next_build "" 20270101)" = "2027010101" ] || fail "empty highest"
[ "$(next_build 2026123101 20270101)" = "2027010101" ] || fail "seed is below today"
[ "$(next_build 2027010102 20270101)" = "2027010103" ] || fail "increment"
[ "$(next_build 2027010101 20261231)" = "2027010102" ] || fail "highest wins over an earlier day"
if next_build 2027010199 20270101 >/dev/null 2>&1; then
   fail "day 99 should stop"
fi

# shellcheck disable=SC1090
. "$retry"
is_unstarted_message "The job was not acquired by Runner of type hosted" || fail "unstarted message"
if is_unstarted_message "xcodebuild failed"; then
   fail "a test failure must not count as an unstarted runner"
fi

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
git -C "$work" init -q -b main
git -C "$work" config user.email "guard@example.com"
git -C "$work" config user.name "guard"
mkdir -p "$work/ios/Config"

write_versions() {
   dir="$1"
   pkg="$2"
   mkt="$3"
   notes="$4"
   printf '{"version":"%s"}\n' "$pkg" >"$dir/package.json"
   printf 'MARKETING_VERSION = %s\n' "$mkt" >"$dir/ios/Config/Version.xcconfig"
   if [ -n "$notes" ]; then
      printf '## %s\n\n%s\n' "$pkg" "$notes" >"$dir/CHANGELOG.md"
   else
      rm -f "$dir/CHANGELOG.md"
   fi
}

commit() {
   git -C "$work" add -A
   git -C "$work" commit -q -m "$1"
}

write_versions "$work" 1.1.2 1.0.0 ""
commit "pre-shared"
ROOT="$work" "$guard" ci

write_versions "$work" 1.2.0 1.0.0 ""
commit "mismatch"
if ROOT="$work" "$guard" ci >/dev/null 2>&1; then
   fail "ci accepted a mismatch"
fi

write_versions "$work" 1.2.0 1.2.0 "First shared release for testers."
commit "shared"
ROOT="$work" "$guard" ci
git -C "$work" tag v1.2.0

run_upload() {
   ROOT="$work" REPO="${REPO:-MCMike0399/p5r-cheatsheet}" EVENT="$1" REF="$2" INPUT_TAG="${3:-}" "$guard" upload
}

if REPO=other/repo EVENT=workflow_dispatch REF=refs/tags/v1.2.0 INPUT_TAG=v1.2.0 ROOT="$work" "$guard" upload >/dev/null 2>&1; then
   fail "upload accepted another repository"
fi
if run_upload pull_request refs/heads/main v1.2.0 >/dev/null 2>&1; then
   fail "upload accepted pull_request"
fi
if run_upload pull_request_target refs/heads/main v1.2.0 >/dev/null 2>&1; then
   fail "upload accepted pull_request_target"
fi
if run_upload workflow_dispatch refs/heads/main "" >/dev/null 2>&1; then
   fail "upload accepted a branch"
fi

git -C "$work" checkout -q -b side
write_versions "$work" 1.3.0 1.3.0 "Side release."
commit "side"
git -C "$work" tag v1.3.0
if run_upload workflow_dispatch refs/heads/side v1.3.0 >/dev/null 2>&1; then
   fail "upload accepted a tag that is not on main"
fi

git -C "$work" checkout -q main
write_versions "$work" 1.4.0 1.2.0 "Mismatch on main."
commit "mismatch on main"
git -C "$work" tag v1.4.0
if run_upload workflow_dispatch refs/heads/main v1.4.0 >/dev/null 2>&1; then
   fail "upload accepted a mismatched version"
fi

# Tag name and marketing version disagree, and the commit is on main.
git -C "$work" tag v1.2.1 v1.2.0
if run_upload workflow_dispatch refs/tags/v1.2.1 v1.2.1 >/dev/null 2>&1; then
   fail "upload accepted a tag that does not match the version"
fi

out=$(mktemp)
GITHUB_OUTPUT="$out" ROOT="$work" REPO=MCMike0399/p5r-cheatsheet EVENT=workflow_dispatch \
   REF=refs/heads/main INPUT_TAG=v1.2.0 "$guard" upload >/dev/null
grep -q 'destination=upload' "$out" || fail "missing destination output"
grep -q 'tag=v1.2.0' "$out" || fail "missing tag output"
grep -q "sha=$(git -C "$work" rev-parse 'v1.2.0^{commit}')" "$out" || fail "missing sha output"
grep -q 'version=1.2.0' "$out" || fail "missing version output"

# Export may build the branch it was dispatched from, and still refuses a pull request.
git -C "$work" checkout -q side
if ROOT="$work" REPO=MCMike0399/p5r-cheatsheet EVENT=pull_request REF=refs/heads/side "$guard" export >/dev/null 2>&1; then
   fail "export accepted pull_request"
fi
ROOT="$work" REPO=MCMike0399/p5r-cheatsheet EVENT=workflow_dispatch REF=refs/heads/side "$guard" export >/dev/null

# A push that is not main or a release tag is refused, including for export.
if ROOT="$work" REPO=MCMike0399/p5r-cheatsheet EVENT=push REF=refs/heads/side "$guard" export >/dev/null 2>&1; then
   fail "export accepted a branch push"
fi

echo "release guard ok"
