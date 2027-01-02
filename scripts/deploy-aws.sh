#!/usr/bin/env bash
# Upload web/dist to the burbuja account (S3 + CloudFront).
# Credentials come from the environment (GitHub OIDC) or from AWS_DEPLOY_PROFILE
# (default burbuja). The account id is checked either way.
#
# Order: hashed files, then icons (one day, not immutable — the names are stable),
# then entry points, then version.json, then delete keys the new build does not
# have, then invalidate. version.json is last so a client never sees a version
# whose files are not uploaded yet.
set -euo pipefail

ACCOUNT_ID="273354640588"
BUCKET="${AWS_DEPLOY_BUCKET:-p5r-cheatsheet-${ACCOUNT_ID}}"
DISTRIBUTION_ID="${AWS_DEPLOY_DISTRIBUTION_ID:-E40RCF0TIF2ZH}"
REGION="${AWS_REGION:-us-east-1}"

aws_args=(--region "$REGION")
if [[ -z "${AWS_ACCESS_KEY_ID:-}" && -z "${AWS_WEB_IDENTITY_TOKEN_FILE:-}" ]]; then
  aws_args+=(--profile "${AWS_PROFILE:-${AWS_DEPLOY_PROFILE:-burbuja}}")
fi

actual="$(aws sts get-caller-identity "${aws_args[@]}" --query Account --output text)"
if [[ "$actual" != "$ACCOUNT_ID" ]]; then
  echo "Refusing to deploy: credentials resolve to account $actual, expected $ACCOUNT_ID" >&2
  exit 1
fi

cd "$(dirname "$0")/.."
DIST="${AWS_DEPLOY_DIST:-web/dist}"
if [[ ! -f "$DIST/version.json" ]]; then
  echo "Refusing to deploy: $DIST/version.json is missing" >&2
  exit 1
fi

PREFIX="${AWS_DEPLOY_PREFIX:-}"
PREFIX="${PREFIX#/}"
PREFIX="${PREFIX%/}"
if [[ -n "$PREFIX" ]]; then
  PREFIX="${PREFIX}/"
fi

dest="s3://${BUCKET}/${PREFIX}"

# Hashed bundles can stay immutable. Do not --delete yet: the old files must
# remain until version.json names the new ones.
aws s3 sync "$DIST/" "$dest" "${aws_args[@]}" \
  --exclude "*.html" \
  --exclude "sw.js" \
  --exclude "version.json" \
  --exclude "manifest.webmanifest" \
  --exclude "icons/*" \
  --cache-control "public,max-age=31536000,immutable"

if [[ -d "$DIST/icons" ]]; then
  aws s3 sync "$DIST/icons/" "${dest}icons/" "${aws_args[@]}" \
    --cache-control "public,max-age=86400"
fi

upload_nocache() {
  local file="$1"
  local name
  name="$(basename "$file")"
  aws s3 cp "$file" "${dest}${name}" "${aws_args[@]}" --cache-control "no-cache"
}

html_files=()
while IFS= read -r file; do
  html_files+=("$file")
done < <(find "$DIST" -maxdepth 1 -type f -name '*.html' | sort)

for file in "${html_files[@]}"; do
  upload_nocache "$file"
done
[[ -f "$DIST/sw.js" ]] && upload_nocache "$DIST/sw.js"
[[ -f "$DIST/manifest.webmanifest" ]] && upload_nocache "$DIST/manifest.webmanifest"
upload_nocache "$DIST/version.json"

remote_keys="$(aws s3api list-objects-v2 "${aws_args[@]}" --bucket "$BUCKET" --prefix "$PREFIX" --query 'Contents[].Key' --output text || true)"
if [[ "$remote_keys" == "None" ]]; then
  remote_keys=""
fi
for key in $remote_keys; do
  case "$key" in
    "${PREFIX}"*) ;;
    *) continue ;;
  esac
  rel="${key#"$PREFIX"}"
  if [[ ! -f "$DIST/$rel" ]]; then
    aws s3 rm "s3://${BUCKET}/${key}" "${aws_args[@]}"
  fi
done

paths=()
add_path() {
  paths+=("/${PREFIX}$1")
}
for file in "${html_files[@]}"; do
  add_path "$(basename "$file")"
done
[[ -f "$DIST/sw.js" ]] && add_path "sw.js"
[[ -f "$DIST/manifest.webmanifest" ]] && add_path "manifest.webmanifest"
add_path "version.json"
[[ -d "$DIST/icons" ]] && paths+=("/${PREFIX}icons/*")

aws cloudfront create-invalidation "${aws_args[@]}" \
  --distribution-id "$DISTRIBUTION_ID" \
  --paths "${paths[@]}" \
  --query 'Invalidation.Id' --output text

if [[ -n "${AWS_DEPLOY_PUBLIC_URL:-}" ]]; then
  echo "Deployed to ${AWS_DEPLOY_PUBLIC_URL%/}/${PREFIX}"
else
  echo "Deployed to ${dest}"
fi
