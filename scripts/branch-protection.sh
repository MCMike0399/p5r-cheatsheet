#!/bin/bash
# Branch protection and repository settings for Miguel to apply.
#
# This file does not run unless the argument is --apply. A plain run prints
# the requests and changes nothing. It does not edit GitHub environments,
# Pages, S3, or CloudFront.
#
# Checked on 2027-01-01, before this script existed:
# - The repo had no rulesets.
# - The check run name to require is "required" (CI run on 0043c34).
# - Miguel's user id is 40257172. Bypass is pull requests only.
# - testflight deployments are allowed from branch main only.
# - production deployments are allowed from branch main and tag v*.
# The Release workflow calls TestFlight from a main run, so testflight does
# not need a tag pattern for that path. A workflow_dispatch of the upload
# started while the run ref is a tag needs a tag policy named v* on the
# testflight environment. This script does not add it.
set -euo pipefail

REPO="${REPO:-MCMike0399/p5r-cheatsheet}"

main_ruleset() {
   cat <<'JSON'
{
  "name": "main",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [
    {
      "actor_id": 40257172,
      "actor_type": "User",
      "bypass_mode": "pull_request"
    }
  ],
  "conditions": {
    "ref_name": {
      "include": ["refs/heads/main"],
      "exclude": []
    }
  },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false,
        "allowed_merge_methods": ["squash"]
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": false,
        "do_not_enforce_on_create": false,
        "required_status_checks": [
          { "context": "required", "integration_id": 15368 }
        ]
      }
    }
  ]
}
JSON
}

tag_ruleset() {
   cat <<'JSON'
{
  "name": "release-tags",
  "target": "tag",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": {
      "include": ["refs/tags/v*", "refs/tags/ios-build/*", "refs/tags/ios-for/*"],
      "exclude": []
    }
  },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" }
  ]
}
JSON
}

security_patch() {
   cat <<'JSON'
{
  "security_and_analysis": {
    "secret_scanning": { "status": "enabled" },
    "secret_scanning_push_protection": { "status": "enabled" },
    "dependabot_security_updates": { "status": "enabled" }
  }
}
JSON
}

ruleset_id() {
   name="$1"
   gh api "repos/$REPO/rulesets" --jq ".[] | select(.name == \"$name\") | .id" | head -1
}

create_ruleset() {
   name="$1"
   body="$2"
   existing=$(ruleset_id "$name")
   if [ -n "$existing" ]; then
      echo "ruleset $name already exists as $existing. This script does not change it." >&2
      return 1
   fi
   gh api --method POST "repos/$REPO/rulesets" --input - <<<"$body" >/dev/null
   echo "created ruleset $name"
}

if [ "${1:-}" != "--apply" ]; then
   echo "Dry run. Nothing is changed. Apply with: scripts/branch-protection.sh --apply"
   echo
   echo "POST /repos/$REPO/rulesets"
   main_ruleset
   echo
   echo "POST /repos/$REPO/rulesets"
   tag_ruleset
   echo
   echo "PATCH /repos/$REPO"
   security_patch
   echo
   echo "Not in this script: GitHub environments, Pages, S3, and CloudFront."
   echo "testflight tag pattern, only if an upload run's ref is a tag: v*"
   exit 0
fi

actual=$(gh repo view "$REPO" --json nameWithOwner --jq .nameWithOwner)
if [ "$actual" != "$REPO" ]; then
   echo "refusing to apply settings to $actual" >&2
   exit 1
fi

fail=0
create_ruleset main "$(main_ruleset)" || fail=1
create_ruleset release-tags "$(tag_ruleset)" || fail=1
gh api --method PATCH "repos/$REPO" --input - <<<"$(security_patch)" >/dev/null
echo "secret scanning, push protection, and Dependabot security updates are enabled"
exit "$fail"
