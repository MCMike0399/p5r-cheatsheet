#!/bin/bash
# Rerun CI jobs whose runner never picked them up. A test failure is left alone.
# The workflow stops after two reruns (run_attempt 3).
set -euo pipefail

REPO="${REPO:-MCMike0399/p5r-cheatsheet}"

is_unstarted_message() {
   printf '%s\n' "$1" | grep -q 'not acquired by Runner'
}

rerun_unstarted() {
   run_id="${RUN_ID:?}"
   attempt="${ATTEMPT:?}"
   if [ "$attempt" -ge 3 ]; then
      echo "attempt $attempt already includes two reruns; stopping"
      return 0
   fi
   tmp=$(mktemp)
   gh api --paginate "repos/$REPO/actions/runs/$run_id/attempts/$attempt/jobs" \
      --jq '.jobs[] | [.id, .conclusion, .check_run_url, .name] | @tsv' >"$tmp"
   while IFS="$(printf '\t')" read -r id conclusion check_url name; do
      [ -n "${id:-}" ] || continue
      if [ "${conclusion:-}" != "failure" ]; then
         continue
      fi
      path=${check_url#https://api.github.com/}
      messages=$(gh api "$path/annotations" --jq '.[].message' 2>/dev/null || true)
      if is_unstarted_message "$messages"; then
         echo "rerunning ${name:-job} ($id): runner was not acquired"
         gh api --method POST "repos/$REPO/actions/jobs/$id/rerun" >/dev/null
      else
         echo "leaving ${name:-job} ($id): not an unstarted runner"
      fi
   done <"$tmp"
   rm -f "$tmp"
}

if [ "${BASH_SOURCE[0]}" = "$0" ]; then
   rerun_unstarted
fi
