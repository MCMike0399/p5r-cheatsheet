import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

test("the negotiation check rejects a flipped outcome", () => {
   const result = spawnSync("python3", ["scripts/validate-negotiations.py", "--self-test"], {
      cwd: join(import.meta.dir, "../.."),
      encoding: "utf8",
   });
   expect(result.status).toBe(0);
   expect(result.stdout).toContain("flipped outcome rejected");
});
