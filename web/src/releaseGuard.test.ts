import { expect, test } from "bun:test";
import { compareSemver, decideDeployCheck, liveBlocksCandidate, releaseIsLive } from "./releaseGuard";

test("versions compare numerically", () => {
   expect(compareSemver("1.1.2", "1.2.0")).toBe(-1);
   expect(compareSemver("1.2.0", "1.1.2")).toBe(1);
   expect(compareSemver("1.10.0", "1.9.0")).toBe(1);
   expect(compareSemver("1.1.2", "1.1.2")).toBe(0);
   expect(() => compareSemver("1.1.2-beta", "1.1.2")).toThrow();
});

test("a newer live site blocks, and the same version can be retried", () => {
   expect(liveBlocksCandidate("1.2.0", "1.1.2")).toBe(true);
   expect(liveBlocksCandidate("1.1.2", "1.1.2")).toBe(false);
   expect(liveBlocksCandidate("1.1.2", "1.2.0")).toBe(false);
});

test("the deploy check fails closed", () => {
   expect(decideDeployCheck({ status: 404 }, "1.2.0")).toBe("allow");
   expect(decideDeployCheck({ status: 200, version: "1.1.2" }, "1.2.0")).toBe("allow");
   expect(decideDeployCheck({ status: 200, version: "1.1.2" }, "1.1.2")).toBe("allow");
   expect(decideDeployCheck({ status: 200, version: "1.2.0" }, "1.1.2")).toBe("block");
   expect(decideDeployCheck({ status: 500 }, "1.2.0")).toBe("block");
   expect(decideDeployCheck({ status: 200 }, "1.2.0")).toBe("block");
   expect(decideDeployCheck({ status: 200, version: "dev" }, "1.2.0")).toBe("block");
   expect(decideDeployCheck({ error: "offline" }, "1.2.0")).toBe("block");
});

test("the live site matches only this version and build", () => {
   const candidate = { version: "1.2.0", buildId: "abc" };
   expect(releaseIsLive({ version: "1.2.0", buildId: "abc" }, candidate)).toBe(true);
   expect(releaseIsLive({ version: "1.2.0", buildId: "old" }, candidate)).toBe(false);
   expect(releaseIsLive({ version: "1.1.2", buildId: "abc" }, candidate)).toBe(false);
   expect(releaseIsLive(null, candidate)).toBe(false);
   expect(releaseIsLive({ version: "1.2.0", buildId: "" }, { version: "1.2.0", buildId: "" })).toBe(false);
});
