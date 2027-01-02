#!/bin/bash
# Archive a Release build and export it.
#
#   export  writes a signed IPA and does not upload. Proof builds use
#           build number YYYYMMDD90, which is not reserved and not uploaded.
#   upload  sends the IPA to TestFlight. BUILD_NUMBER must already be reserved.
#
# Export uses destination "export". Upload uses destination "upload".
# The export command's PATH is only /usr/bin:/bin:/usr/sbin:/sbin because
# Homebrew's rsync breaks xcodebuild -exportArchive.
set -euo pipefail

cmd="${1:-}"
case "$cmd" in
   export|upload) ;;
   *)
      echo "usage: testflight.sh <export|upload>" >&2
      exit 2
      ;;
esac

unset GITHUB_TOKEN GH_TOKEN || true

root=$(cd "$(dirname "$0")/../.." && pwd)
cd "$root"

version=$(sed -n 's/^MARKETING_VERSION = //p' ios/Config/Version.xcconfig | head -1 | tr -d '[:space:]')
if [ -z "$version" ]; then
   echo "Version.xcconfig has no MARKETING_VERSION" >&2
   exit 1
fi

if [ -n "${BUILD_NUMBER:-}" ]; then
   build=$BUILD_NUMBER
elif [ "$cmd" = "export" ]; then
   build="$(date -u +%Y%m%d)90"
else
   echo "upload requires BUILD_NUMBER" >&2
   exit 1
fi
case "$build" in
   [0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]) ;;
   *)
      echo "build number $build is not YYYYMMDDNN" >&2
      exit 1
      ;;
esac

if [ "$cmd" = "upload" ]; then
   if ! ios/scripts/release-guard.sh notes "$version" >/dev/null; then
      exit 1
   fi
fi

xcodegen=$(ios/scripts/install-xcodegen.sh)
xcodegen_dir=$(dirname "$xcodegen")
export PATH="$xcodegen_dir:$PATH"

(cd ios && xcodegen generate)

archive="$root/ios/build/P5RGuide.xcarchive"
rm -rf "$archive" "$root/ios/build/export" "$root/ios/build/ExportOptions.plist"
mkdir -p "$root/ios/build"

xcodebuild archive \
   -project "$root/ios/P5RGuide.xcodeproj" \
   -scheme P5RGuide \
   -configuration Release \
   -destination 'generic/platform=iOS' \
   -archivePath "$archive" \
   -allowProvisioningUpdates \
   CURRENT_PROJECT_VERSION="$build" \
   MARKETING_VERSION="$version"

ios/scripts/verify-archive.sh "$archive" "$version" "$build"

cat >"$root/ios/build/ExportOptions.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>method</key>
	<string>app-store-connect</string>
	<key>destination</key>
	<string>${cmd}</string>
	<key>signingStyle</key>
	<string>automatic</string>
	<key>teamID</key>
	<string>4328KQMX2B</string>
</dict>
</plist>
EOF

log="$root/ios/build/export.log"
set +e
PATH=/usr/bin:/bin:/usr/sbin:/sbin xcodebuild -exportArchive \
   -archivePath "$archive" \
   -exportOptionsPlist "$root/ios/build/ExportOptions.plist" \
   -exportPath "$root/ios/build/export" \
   -allowProvisioningUpdates >"$log" 2>&1
status=$?
set -e
cat "$log"
if [ "$status" -ne 0 ]; then
   if [ "$cmd" = "upload" ] && grep -Eiq 'already been used|redundant binary|ITMS-90189|CFBundleVersion, must be higher' "$log"; then
      echo "Apple says build $build was already used. Check App Store Connect. This script will not pick a new number." >&2
   fi
   echo "export failed ($status)" >&2
   exit "$status"
fi

if [ "$cmd" = "export" ]; then
   if grep -q 'Upload succeeded' "$log"; then
      echo "export mode uploaded a build" >&2
      exit 1
   fi
else
   if ! grep -q 'Upload succeeded' "$log"; then
      echo "upload did not report Upload succeeded" >&2
      exit 1
   fi
fi

ipa=""
for candidate in "$root/ios/build/export/"*.ipa; do
   if [ -f "$candidate" ]; then
      ipa=$candidate
      break
   fi
done
if [ -z "$ipa" ]; then
   echo "export did not write an IPA" >&2
   exit 1
fi
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
unzip -q "$ipa" -d "$tmp"
payload=$(echo "$tmp"/Payload/*.app)
sign=$(codesign -dvvv "$payload" 2>&1 || true)
printf '%s\n' "$sign" | tee "$root/ios/build/codesign.txt"
printf '%s\n' "$sign" | grep -q 'TeamIdentifier=4328KQMX2B' || {
   echo "IPA team is not 4328KQMX2B" >&2
   exit 1
}
printf '%s\n' "$sign" | grep -q 'Authority=Apple Distribution' || {
   echo "IPA is not signed by Apple Distribution" >&2
   exit 1
}
echo "ipa ok destination=$cmd team=4328KQMX2B authority=Apple Distribution version=$version build=$build"

kept="$HOME/Library/P5RCheatsheet/archives/${version}-${build}-$(git rev-parse --short HEAD).xcarchive"
mkdir -p "$HOME/Library/P5RCheatsheet/archives"
rm -rf "$kept"
cp -R "$archive" "$kept"
echo "kept archive at $kept"

if [ "$cmd" = "upload" ]; then
   notes=$(ios/scripts/release-guard.sh notes "$version")
   NOTES="$notes" VERSION="$version" BUILD="$build" \
      COMMIT=$(git rev-parse HEAD) \
      python3 -c '
import json, os
json.dump({
    "app": "6854756786",
    "version": os.environ["VERSION"],
    "build": os.environ["BUILD"],
    "commit": os.environ["COMMIT"],
    "whatToTest": os.environ["NOTES"],
    "internalGroup": "interno",
    "submitExternal": False,
}, open("ios/build/handoff.json", "w"), indent=3)
open("ios/build/handoff.json", "a").write("\n")
'
   echo "wrote ios/build/handoff.json"
fi
