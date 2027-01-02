import { chmodSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import path from "path";
import { expect, test } from "bun:test";

const script = path.resolve(import.meta.dir, "../../scripts/deploy-aws.sh");

function layout(): { dist: string; bin: string; log: string } {
   const root = mkdtempSync(path.join(tmpdir(), "p5r-aws-"));
   const dist = path.join(root, "dist");
   const bin = path.join(root, "bin");
   const log = path.join(root, "aws.log");
   mkdirSync(path.join(dist, "icons"), { recursive: true });
   mkdirSync(bin);
   writeFileSync(path.join(dist, "index.html"), "<html></html>");
   writeFileSync(path.join(dist, "privacy.html"), "<html>privacy</html>");
   writeFileSync(path.join(dist, "sw.js"), "self");
   writeFileSync(path.join(dist, "version.json"), '{"version":"1.1.2","buildId":"abc"}\n');
   writeFileSync(path.join(dist, "manifest.webmanifest"), "{}");
   writeFileSync(path.join(dist, "app-abc.js"), "console.log(1)");
   writeFileSync(path.join(dist, "icons", "icon.svg"), "<svg></svg>");
   writeFileSync(
      path.join(bin, "aws"),
      `#!/bin/bash
echo "\$*" >> ${JSON.stringify(log)}
if [[ "\$*" == *get-caller-identity* ]]; then
  echo "\${FAKE_ACCOUNT:-273354640588}"
  exit 0
fi
if [[ "\$*" == *list-objects-v2* ]]; then
  echo "\${FAKE_KEYS:-old-asset.js index.html icons/icon.svg}"
  exit 0
fi
exit 0
`,
   );
   chmodSync(path.join(bin, "aws"), 0o755);
   return { dist, bin, log };
}

function run(env: Record<string, string>, keys = "old-asset.js index.html icons/icon.svg") {
   const { dist, bin, log } = layout();
   const result = Bun.spawnSync({
      cmd: ["bash", script],
      env: {
         PATH: `${bin}:${process.env.PATH ?? ""}`,
         HOME: process.env.HOME ?? "/tmp",
         FAKE_ACCOUNT: "273354640588",
         FAKE_KEYS: keys,
         AWS_DEPLOY_BUCKET: "unit-bucket",
         AWS_DEPLOY_DISTRIBUTION_ID: "EDIST",
         AWS_DEPLOY_DIST: dist,
         AWS_REGION: "us-east-1",
         AWS_ACCESS_KEY_ID: "",
         AWS_SECRET_ACCESS_KEY: "",
         AWS_SESSION_TOKEN: "",
         AWS_WEB_IDENTITY_TOKEN_FILE: "",
         AWS_PROFILE: "",
         ...env,
      },
      stdout: "pipe",
      stderr: "pipe",
   });
   const text = readFileSync(log, "utf8");
   return {
      status: result.exitCode,
      lines: text.trim() ? text.trim().split("\n") : [],
      stderr: result.stderr.toString(),
   };
}

test("uploads hashed files, then icons, then version.json, then deletes", () => {
   const { status, lines } = run({ AWS_ACCESS_KEY_ID: "test", AWS_SECRET_ACCESS_KEY: "test" });
   expect(status).toBe(0);
   const at = (pattern: RegExp) => lines.findIndex((line) => pattern.test(line));
   const identity = at(/get-caller-identity/);
   const hashed = at(/s3 sync .*immutable/);
   const icons = at(/s3 sync .*max-age=86400/);
   const privacy = at(/s3 cp .*privacy\.html/);
   const version = at(/s3 cp .*version\.json/);
   const removed = at(/s3 rm .*old-asset\.js/);
   const invalidation = at(/cloudfront create-invalidation/);
   expect(identity).toBe(0);
   expect(hashed).toBeGreaterThan(identity);
   expect(icons).toBeGreaterThan(hashed);
   expect(privacy).toBeGreaterThan(icons);
   expect(version).toBeGreaterThan(privacy);
   expect(removed).toBeGreaterThan(version);
   expect(invalidation).toBeGreaterThan(removed);
   expect(lines[hashed]).toContain("--exclude version.json");
   expect(lines[hashed]).toContain("--exclude icons/*");
   expect(lines[hashed]).not.toContain("--delete");
   expect(lines[icons]).not.toContain("immutable");
   expect(lines.some((line) => /s3 rm .*index\.html/.test(line))).toBe(false);
   expect(lines[identity]).not.toContain("--profile");
});

test("a profile is used when the environment has no credentials", () => {
   const { status, lines } = run({});
   expect(status).toBe(0);
   expect(lines[0]).toContain("--profile burbuja");
});

test("the wrong account uploads nothing", () => {
   const { status, lines, stderr } = run({ FAKE_ACCOUNT: "000000000000", AWS_ACCESS_KEY_ID: "test" });
   expect(status).toBe(1);
   expect(stderr).toContain("Refusing to deploy");
   expect(lines.some((line) => line.includes("s3"))).toBe(false);
});

test("a prefix is applied and only stale keys under it are removed", () => {
   const { status, lines } = run(
      { AWS_ACCESS_KEY_ID: "test", AWS_DEPLOY_PREFIX: "pr-9" },
      "pr-9/old.js pr-9/index.html other-prefix/keep.js",
   );
   expect(status).toBe(0);
   expect(lines.some((line) => line.includes("s3://unit-bucket/pr-9/version.json"))).toBe(true);
   expect(lines.some((line) => line.includes("s3 rm") && line.includes("pr-9/old.js"))).toBe(true);
   expect(lines.some((line) => line.includes("other-prefix/keep.js"))).toBe(false);
});
