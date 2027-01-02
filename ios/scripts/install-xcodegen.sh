#!/bin/bash
# Install the pinned XcodeGen binary and put it on PATH for this job.
set -euo pipefail

version=2.49.1
sha=85a9fc411a8d0c1679093b9cd56f6cc4d6b360758eb8a0819cc730e10730f63b
url="https://github.com/yonaskolb/XcodeGen/releases/download/${version}/xcodegen.zip"
cache="${XCODEGEN_CACHE:-${RUNNER_TOOL_CACHE:-$HOME/.cache}/xcodegen/${version}}"
bin="$cache/xcodegen/bin/xcodegen"

if [ ! -x "$bin" ]; then
   tmp=$(mktemp -d)
   trap 'rm -rf "$tmp"' EXIT
   curl -fsSL -o "$tmp/xcodegen.zip" "$url"
   got=$(shasum -a 256 "$tmp/xcodegen.zip" | awk '{print $1}')
   if [ "$got" != "$sha" ]; then
      echo "xcodegen $version checksum mismatch" >&2
      exit 1
   fi
   mkdir -p "$cache"
   unzip -q "$tmp/xcodegen.zip" -d "$cache"
   chmod +x "$bin"
   trap - EXIT
   rm -rf "$tmp"
fi

if [ -n "${GITHUB_PATH:-}" ]; then
   dirname "$bin" >>"$GITHUB_PATH"
fi
printf '%s\n' "$bin"
