#!/usr/bin/env bash
# Deploy web/dist/ to the burbuja AWS account (S3 + CloudFront, OAC-private bucket).
# Usage: bun run deploy:aws   (builds first via predeploy:aws)
set -euo pipefail

PROFILE="${AWS_DEPLOY_PROFILE:-burbuja}"
ACCOUNT_ID="273354640588"
BUCKET="p5r-cheatsheet-${ACCOUNT_ID}"
DISTRIBUTION_ID="E40RCF0TIF2ZH"
REGION="us-east-1"

actual=$(aws sts get-caller-identity --profile "$PROFILE" --query Account --output text)
if [[ "$actual" != "$ACCOUNT_ID" ]]; then
  echo "Refusing to deploy: profile '$PROFILE' resolves to account $actual, expected $ACCOUNT_ID" >&2
  exit 1
fi

cd "$(dirname "$0")/.."
DIST="web/dist"

# Hashed assets are immutable; entry points must revalidate so the PWA sees new builds.
aws s3 sync "$DIST/" "s3://$BUCKET/" --profile "$PROFILE" --region "$REGION" --delete \
  --exclude "index.html" --exclude "sw.js" --exclude "version.json" --exclude "manifest.webmanifest" \
  --cache-control "public,max-age=31536000,immutable"
for f in index.html sw.js version.json manifest.webmanifest; do
  [[ -f "$DIST/$f" ]] && aws s3 cp "$DIST/$f" "s3://$BUCKET/$f" --profile "$PROFILE" --region "$REGION" \
    --cache-control "no-cache"
done

aws cloudfront create-invalidation --profile "$PROFILE" --distribution-id "$DISTRIBUTION_ID" \
  --paths "/index.html" "/sw.js" "/version.json" "/manifest.webmanifest" --query Invalidation.Id --output text
echo "Deployed to https://d2419ty8q4ay0c.cloudfront.net"
