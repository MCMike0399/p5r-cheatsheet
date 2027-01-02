#!/usr/bin/env bun
/**
 * Bump the version in package.json.
 *
 *   bun run bump          → patch   (what `bun run publish` does automatically)
 *   bun run bump:minor    → minor
 *   bun run bump:major    → major
 *
 * The version in the root package.json is the source of truth for both apps.
 * `web/build.ts` bakes it into the bundle and writes the same value to
 * `web/dist/version.json`. Running clients compare both the version and the
 * build id, so a same-version redeploy does show the prompt. A production
 * deploy still ships a new version, because the visible number is what support
 * asks for. This script also writes `ios/Config/Version.xcconfig`.
 */
import path from "path";

const KINDS = ["patch", "minor", "major"] as const;
type Kind = (typeof KINDS)[number];

const kind = (process.argv[2] ?? "patch") as Kind;
if (!KINDS.includes(kind)) {
   console.error(`Unknown bump "${kind}". Use one of: ${KINDS.join(", ")}`);
   process.exit(1);
}

const pkgPath = path.join(process.cwd(), "package.json");
const raw = await Bun.file(pkgPath).text();
const pkg = JSON.parse(raw) as { version?: string };

const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(pkg.version ?? "");
if (!match) {
   console.error(`package.json version "${pkg.version}" is not a plain x.y.z — refusing to guess.`);
   process.exit(1);
}

const [major, minor, patch] = match.slice(1).map(Number);
const next =
   kind === "major" ? `${major + 1}.0.0` : kind === "minor" ? `${major}.${minor + 1}.0` : `${major}.${minor}.${patch + 1}`;

// Rewrite in place rather than re-serialising the whole object: keeps key order,
// indentation and the trailing newline exactly as they were.
await Bun.write(pkgPath, raw.replace(/("version"\s*:\s*)"[^"]+"/, `$1"${next}"`));

const iosVersionPath = path.join(process.cwd(), "ios/Config/Version.xcconfig");
const iosRaw = await Bun.file(iosVersionPath).text();
if (!/^MARKETING_VERSION = \d+\.\d+\.\d+\s*$/m.test(iosRaw)) {
   console.error("ios/Config/Version.xcconfig has no plain MARKETING_VERSION — refusing to guess.");
   process.exit(1);
}
await Bun.write(iosVersionPath, iosRaw.replace(/^(MARKETING_VERSION = ).+$/m, `$1${next}`));

console.log(`📦 ${pkg.version} → ${next} (${kind})`);
