#!/bin/bash
# Stop unless the archive is this app, this team, and the version we asked for.
set -euo pipefail

archive="${1:?archive path}"
version="${2:?marketing version}"
build="${3:?build number}"
pb=/usr/libexec/PlistBuddy
plist="$archive/Info.plist"
app="$archive/Products/Applications/P5RGuide.app"

fail() {
   echo "archive check: $*" >&2
   exit 1
}

[ -f "$plist" ] || fail "missing $plist"
[ -d "$app" ] || fail "missing $app"

read_plist() {
   if ! value=$("$pb" -c "Print $1" "$2" 2>/dev/null); then
      fail "missing $1"
   fi
   printf '%s\n' "$value"
}

bid=$(read_plist ":ApplicationProperties:CFBundleIdentifier" "$plist") || exit 1
got_version=$(read_plist ":ApplicationProperties:CFBundleShortVersionString" "$plist") || exit 1
got_build=$(read_plist ":ApplicationProperties:CFBundleVersion" "$plist") || exit 1
enc=$(read_plist ":ITSAppUsesNonExemptEncryption" "$app/Info.plist") || exit 1

[ "$bid" = "dev.burbujalab.p5rcheatsheet" ] || fail "bundle id $bid"
[ "$got_version" = "$version" ] || fail "version $got_version, want $version"
[ "$got_build" = "$build" ] || fail "build $got_build, want $build"
[ "$enc" = "false" ] || [ "$enc" = "0" ] || fail "ITSAppUsesNonExemptEncryption is $enc"

sign=$(codesign -dvv "$app" 2>&1 || true)
printf '%s\n' "$sign"
printf '%s\n' "$sign" | grep -q 'TeamIdentifier=4328KQMX2B' || fail "team is not 4328KQMX2B"
if printf '%s\n' "$sign" | grep -q 'Signature=adhoc'; then
   fail "archive is ad hoc signed"
fi
printf '%s\n' "$sign" | grep -q 'Authority=' || fail "archive has no signing authority"
echo "archive ok bundle=$bid version=$got_version build=$got_build team=4328KQMX2B encryption=false"
