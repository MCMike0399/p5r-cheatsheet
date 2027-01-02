#!/bin/bash
# Reserve a TestFlight build number.
#
# The number is max(today UTC + 01, highest ios-build tag + 1).
# The tag ios-build/YYYYMMDDNN claims it. ios-for/vX.Y.Z remembers which
# release owns it, so a rerun uses the same number.
# 2026123101 is the build already on TestFlight. `seed` creates that tag
# when it is missing. This script never uploads.
set -euo pipefail

REPO="${REPO:-MCMike0399/p5r-cheatsheet}"
SEED_BUILD=2026123101

# next_build HIGHEST TODAY
# HIGHEST is YYYYMMDDNN or empty. TODAY is YYYYMMDD.
next_build() {
   highest="$1"
   today="$2"
   base="${today}01"
   if [ -z "$highest" ] || [ "$base" -gt "$highest" ]; then
      printf '%s\n' "$base"
      return 0
   fi
   next=$((highest + 1))
   nn=${next#"${next%??}"}
   if [ "$nn" = "00" ]; then
      echo "build numbers for ${highest%??} are full at $highest" >&2
      return 1
   fi
   printf '%s\n' "$next"
}

gh_api() {
   gh api "$@"
}

ref_exists() {
   gh_api "repos/$REPO/git/ref/$1" >/dev/null 2>&1
}

highest_reserved() {
   refs=$(gh_api --paginate "repos/$REPO/git/matching-refs/tags/ios-build/" --jq '.[].ref' 2>/dev/null || true)
   highest=""
   for ref in $refs; do
      num=${ref#refs/tags/ios-build/}
      case "$num" in
         ""|*[!0-9]*) continue ;;
      esac
      if [ -z "$highest" ] || [ "$num" -gt "$highest" ]; then
         highest=$num
      fi
   done
   printf '%s\n' "$highest"
}

create_ref() {
   ref="$1"
   sha="$2"
   if gh_api --method POST "repos/$REPO/git/refs" -f ref="$ref" -f sha="$sha" >/dev/null; then
      return 0
   fi
   return 1
}

assigned_build() {
   version_tag="$1"
   set +e
   ref_json=$(gh_api "repos/$REPO/git/ref/tags/ios-for/$version_tag" 2>/dev/null)
   status=$?
   set -e
   if [ "$status" -ne 0 ]; then
      return 1
   fi
   obj_type=$(printf '%s' "$ref_json" | python3 -c 'import json,sys; print(json.load(sys.stdin)["object"]["type"])')
   obj_sha=$(printf '%s' "$ref_json" | python3 -c 'import json,sys; print(json.load(sys.stdin)["object"]["sha"])')
   if [ "$obj_type" != "tag" ]; then
      echo "ios-for/$version_tag is not an annotated tag" >&2
      return 2
   fi
   message=$(gh_api "repos/$REPO/git/tags/$obj_sha" --jq .message)
   build=${message#build=}
   build=$(printf '%s' "$build" | tr -d '[:space:]')
   case "$build" in
      [0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]) ;;
      *)
         echo "ios-for/$version_tag has no build number" >&2
         return 2
         ;;
   esac
   printf '%s\n' "$build"
}

publish_assignment() {
   version_tag="$1"
   build="$2"
   sha="$3"
   if ! ref_exists "tags/ios-build/$build"; then
      if ! create_ref "refs/tags/ios-build/$build" "$sha"; then
         echo "could not claim ios-build/$build" >&2
         return 1
      fi
   fi
   tag_sha=$(gh_api --method POST "repos/$REPO/git/tags" \
      -f tag="ios-for/$version_tag" \
      -f message="build=$build" \
      -f object="$sha" \
      -f type="commit" \
      --jq .sha)
   if ! create_ref "refs/tags/ios-for/$version_tag" "$tag_sha"; then
      echo "claimed ios-build/$build but could not record ios-for/$version_tag" >&2
      return 1
   fi
}

cmd_seed() {
   if ref_exists "tags/ios-build/$SEED_BUILD"; then
      echo "ios-build/$SEED_BUILD already reserved"
      return 0
   fi
   sha=$(gh_api "repos/$REPO/commits/main" --jq .sha)
   if ! create_ref "refs/tags/ios-build/$SEED_BUILD" "$sha"; then
      echo "could not seed ios-build/$SEED_BUILD" >&2
      return 1
   fi
   echo "seeded ios-build/$SEED_BUILD"
}

cmd_claim() {
   version_tag="${1:-}"
   sha="${2:-}"
   case "$version_tag" in
      v[0-9]*) ;;
      *)
         echo "claim needs a tag vX.Y.Z" >&2
         return 1
         ;;
   esac
   if [ -z "$sha" ]; then
      echo "claim needs the release commit" >&2
      return 1
   fi
   if build=$(assigned_build "$version_tag"); then
      echo "reusing build $build for $version_tag"
   else
      status=$?
      if [ "$status" -eq 2 ]; then
         return 1
      fi
      today=$(date -u +%Y%m%d)
      highest=$(highest_reserved)
      if ! build=$(next_build "$highest" "$today"); then
         return 1
      fi
      # One other release may have taken this number between the read and the write.
      if ! publish_assignment "$version_tag" "$build" "$sha"; then
         highest=$(highest_reserved)
         if ! build=$(next_build "$highest" "$today"); then
            return 1
         fi
         publish_assignment "$version_tag" "$build" "$sha"
      fi
      echo "reserved build $build for $version_tag"
   fi
   if [ -n "${GITHUB_OUTPUT:-}" ]; then
      printf 'build=%s\n' "$build" >>"$GITHUB_OUTPUT"
   fi
   printf '%s\n' "$build"
}

if [ "${BASH_SOURCE[0]}" = "$0" ]; then
   cmd="${1:-}"
   case "$cmd" in
      seed) cmd_seed ;;
      claim) shift; cmd_claim "$@" ;;
      next)
         next_build "${2:-}" "${3:-}"
         ;;
      *)
         echo "usage: reserve-build.sh <seed|claim vX.Y.Z SHA|next HIGHEST TODAY>" >&2
         exit 2
         ;;
   esac
fi
