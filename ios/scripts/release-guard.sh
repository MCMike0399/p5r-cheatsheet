#!/bin/bash
# Decide whether a build may be exported or uploaded.
#
# Upload accepts only a vX.Y.Z tag whose commit is on main of
# MCMike0399/p5r-cheatsheet, and only when package.json, Version.xcconfig,
# and that tag name are the same version, at least 1.2.0.
# A branch, a tag that is not on main, and a mismatched version are refused.
#
# Export is the signing proof. workflow_dispatch may build the branch it was
# started from. It still refuses pull_request and pull_request_target.
#
# ci allows the pre-shared pair (package 1.1.2, iOS 1.0.0) until slice 5 sets
# both versions to 1.2.0. Any other mismatch fails.
set -euo pipefail

ROOT="${ROOT:-$(cd "$(dirname "$0")/../.." && pwd)}"
REPO="${REPO:-MCMike0399/p5r-cheatsheet}"

read_repo_file() {
   rev="$1"
   path="$2"
   if [ -n "$rev" ]; then
      git -C "$ROOT" show "$rev:$path"
   else
      cat "$ROOT/$path"
   fi
}

package_version() {
   read_repo_file "$1" package.json | python3 -c 'import json,sys; print(json.load(sys.stdin)["version"])'
}

marketing_version() {
   read_repo_file "$1" ios/Config/Version.xcconfig | sed -n 's/^MARKETING_VERSION = //p' | head -1 | tr -d '[:space:]'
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

# Prints the marketing version on success.
# check_versions MODE [REV]
# REV is the commit to read. Empty reads the working tree.
check_versions() {
   mode="$1"
   rev="${2:-}"
   pkg=$(package_version "$rev")
   mkt=$(marketing_version "$rev")
   if [ -z "$mkt" ]; then
      echo "Version.xcconfig has no MARKETING_VERSION" >&2
      return 1
   fi
   if [ "$pkg" = "$mkt" ]; then
      if [ "$mode" = "upload" ]; then
         if ! version_at_least_120 "$pkg"; then
            echo "version $pkg is below the first shared version 1.2.0" >&2
            return 1
         fi
      fi
      printf '%s\n' "$mkt"
      return 0
   fi
   if [ "$mode" = "ci" ] || [ "$mode" = "export" ]; then
      if [ "$pkg" = "1.1.2" ] && [ "$mkt" = "1.0.0" ]; then
         echo "pre-shared pair package 1.1.2 and iOS 1.0.0 is allowed until both become 1.2.0" >&2
         printf '%s\n' "$mkt"
         return 0
      fi
   fi
   echo "version mismatch: package.json $pkg, Version.xcconfig $mkt" >&2
   return 1
}

require_repo() {
   if [ "$REPO" != "MCMike0399/p5r-cheatsheet" ]; then
      echo "refusing repository $REPO" >&2
      return 1
   fi
}

require_event() {
   case "${EVENT:-}" in
      pull_request|pull_request_target)
         echo "refusing event $EVENT" >&2
         return 1
         ;;
      workflow_dispatch|push)
         ;;
      *)
         echo "refusing event ${EVENT:-<empty>}" >&2
         return 1
         ;;
   esac
}

# Export may run from workflow_dispatch on a branch. A push may only build main or a v* tag.
check_export_ref() {
   if [ "${EVENT:-}" != "push" ]; then
      return 0
   fi
   case "${REF:-}" in
      refs/heads/main|refs/tags/v*) ;;
      *)
         echo "refusing push ref ${REF:-<empty>}" >&2
         return 1
         ;;
   esac
}

main_ref() {
   if git -C "$ROOT" rev-parse --verify origin/main >/dev/null 2>&1; then
      printf '%s\n' origin/main
   else
      printf '%s\n' main
   fi
}

# Sets TAG and TAG_SHA. Refuses a branch and a tag that is not on main.
resolve_release_tag() {
   TAG="${INPUT_TAG:-}"
   if [ -z "$TAG" ]; then
      case "${REF:-}" in
         refs/tags/v*) TAG="${REF#refs/tags/}" ;;
      esac
   fi
   if ! printf '%s' "$TAG" | grep -Eq '^v[0-9]+\.[0-9]+\.[0-9]+$'; then
      echo "refusing ${TAG:-branch ${REF:-}}: upload accepts only a tag vX.Y.Z" >&2
      return 1
   fi
   if ! TAG_SHA=$(git -C "$ROOT" rev-parse --verify "$TAG^{commit}" 2>/dev/null); then
      echo "tag $TAG is not in this checkout" >&2
      return 1
   fi
   base=$(main_ref)
   if ! git -C "$ROOT" merge-base --is-ancestor "$TAG_SHA" "$base"; then
      echo "tag $TAG is not on main" >&2
      return 1
   fi
}

changelog_notes() {
   version="$1"
   rev="${2:-}"
   if [ -n "$rev" ]; then
      if ! text=$(git -C "$ROOT" show "$rev:CHANGELOG.md" 2>/dev/null); then
         echo "CHANGELOG.md is missing at $rev" >&2
         return 1
      fi
   else
      if [ ! -f "$ROOT/CHANGELOG.md" ]; then
         echo "CHANGELOG.md is missing" >&2
         return 1
      fi
      text=$(cat "$ROOT/CHANGELOG.md")
   fi
   printf '%s\n' "$text" | python3 -c '
import re, sys
version = sys.argv[1]
text = sys.stdin.read()
pattern = re.compile(r"^## \[?" + re.escape(version) + r"\]?[ \t]*$", re.M)
match = pattern.search(text)
if not match:
    sys.stderr.write("CHANGELOG.md has no section for %s\n" % version)
    sys.exit(1)
rest = text[match.end():]
nxt = re.search(r"^## ", rest, re.M)
body = rest[: nxt.start()] if nxt else rest
body = body.strip()
if not body:
    sys.stderr.write("CHANGELOG section for %s is empty\n" % version)
    sys.exit(1)
if len(body) > 4000:
    sys.stderr.write("What to Test is %d characters (limit 4000)\n" % len(body))
    sys.exit(1)
sys.stdout.write(body)
' "$version"
}

write_outputs() {
   if [ -z "${GITHUB_OUTPUT:-}" ]; then
      return 0
   fi
   {
      printf 'destination=%s\n' "$1"
      printf 'tag=%s\n' "${2:-}"
      printf 'sha=%s\n' "$3"
      printf 'version=%s\n' "$4"
   } >>"$GITHUB_OUTPUT"
}

cmd="${1:-}"
case "$cmd" in
   ci)
      check_versions ci >/dev/null
      ;;
   notes)
      changelog_notes "${2:-}"
      ;;
   export)
      require_repo
      require_event
      check_export_ref
      if ! ver=$(check_versions export); then
         exit 1
      fi
      sha=$(git -C "$ROOT" rev-parse HEAD)
      write_outputs export "" "$sha" "$ver"
      ;;
   upload)
      require_repo
      require_event
      resolve_release_tag
      if ! ver=$(check_versions upload "$TAG_SHA"); then
         exit 1
      fi
      expect="${TAG#v}"
      if [ "$ver" != "$expect" ]; then
         echo "tag $TAG does not match marketing version $ver" >&2
         exit 1
      fi
      changelog_notes "$ver" "$TAG_SHA" >/dev/null
      write_outputs upload "$TAG" "$TAG_SHA" "$ver"
      ;;
   decide)
      dest="${INPUT_DEST:-export}"
      case "$dest" in
         export) "$0" export ;;
         upload) "$0" upload ;;
         *)
            echo "destination must be export or upload" >&2
            exit 1
            ;;
      esac
      ;;
   *)
      echo "usage: release-guard.sh <ci|export|upload|decide|notes VERSION>" >&2
      exit 2
      ;;
esac
