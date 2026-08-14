#!/usr/bin/env bun
/**
 * Bump the version in package.json.
 *
 *   bun run bump          → patch   (what `bun run publish` does automatically)
 *   bun run bump:minor    → minor
 *   bun run bump:major    → major
 *
 * The version is the whole basis of the in-app update prompt: `build.ts` bakes it
 * into the bundle and writes the same value to `dist/version.json`, and running
 * clients poll that file. If a deploy does not change the version, nobody is told
 * to refresh — so the bump has to happen on the way out, not by hand afterwards.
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

console.log(`📦 ${pkg.version} → ${next} (${kind})`);
