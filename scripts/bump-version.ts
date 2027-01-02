#!/usr/bin/env bun
/**
 * Bump the iOS marketing version and open a changelog section.
 *
 *   bun run release:prepare          → patch
 *   bun run release:prepare minor
 *   bun run release:prepare major
 *
 * ios/Config/Version.xcconfig is the version. This script does not read or
 * write package.json. The new CHANGELOG section is a placeholder. The release
 * workflow refuses to tag until that placeholder is replaced.
 */
import path from "path";

const KINDS = ["patch", "minor", "major"] as const;
type Kind = (typeof KINDS)[number];

const kind = (process.argv[2] ?? "patch") as Kind;
if (!KINDS.includes(kind)) {
   console.error(`Unknown bump "${kind}". Use one of: ${KINDS.join(", ")}`);
   process.exit(1);
}

const iosVersionPath = path.join(process.cwd(), "ios/Config/Version.xcconfig");
const iosRaw = await Bun.file(iosVersionPath).text();
const current = /^MARKETING_VERSION = (\d+\.\d+\.\d+)\s*$/m.exec(iosRaw);
if (!current) {
   console.error("ios/Config/Version.xcconfig has no plain MARKETING_VERSION — refusing to guess.");
   process.exit(1);
}

const [major, minor, patch] = current[1].split(".").map(Number);
const next =
   kind === "major" ? `${major + 1}.0.0` : kind === "minor" ? `${major}.${minor + 1}.0` : `${major}.${minor}.${patch + 1}`;

await Bun.write(iosVersionPath, iosRaw.replace(/^(MARKETING_VERSION = ).+$/m, `$1${next}`));

const changelogPath = path.join(process.cwd(), "CHANGELOG.md");
const heading = `## ${next}`;
let changelog = "";
if (await Bun.file(changelogPath).exists()) {
   changelog = await Bun.file(changelogPath).text();
}
if (new RegExp(`^## \\[?${next.replaceAll(".", "\\.")}\\]?[ \\t]*$`, "m").test(changelog)) {
   console.log(`CHANGELOG.md already has a section for ${next}`);
} else {
   const block = `${heading}\n\nWrite what testers should try.\n\n`;
   if (changelog.startsWith("# ")) {
      const endOfTitle = changelog.indexOf("\n");
      const head = changelog.slice(0, endOfTitle + 1);
      const rest = changelog.slice(endOfTitle + 1).replace(/^\n/, "");
      changelog = `${head}\n${block}${rest}`;
   } else if (changelog.length === 0) {
      changelog = `# Changelog\n\n${block}`;
   } else {
      changelog = `${block}${changelog}`;
   }
   await Bun.write(changelogPath, changelog);
}

console.log(`${current[1]} → ${next} (${kind})`);
