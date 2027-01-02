import { decideDeployCheck, releaseIsLive, type LiveProbe } from "../src/releaseGuard";

const WAIT_MS = 300_000;
const INTERVAL_MS = 10_000;

interface Manifest {
   version: string;
   buildId: string;
}

function cacheBust(url: string): string {
   const next = new URL(url);
   next.searchParams.set("t", Date.now().toString());
   return next.toString();
}

async function probe(url: string): Promise<LiveProbe & { buildId?: string }> {
   try {
      const response = await fetch(cacheBust(url), { cache: "no-store" });
      if (response.status === 404) return { status: 404 };
      if (!response.ok) return { status: response.status };
      const body = (await response.json()) as Partial<Manifest>;
      return { status: 200, version: body.version, buildId: body.buildId };
   } catch (error) {
      return { error: error instanceof Error ? error.message : String(error) };
   }
}

const [mode, liveUrl, candidatePath] = process.argv.slice(2);
if (!mode || !liveUrl || !candidatePath || (mode !== "check" && mode !== "wait")) {
   console.error("usage: release-guard.ts check|wait LIVE_URL CANDIDATE_version.json");
   process.exit(2);
}

const candidate = (await Bun.file(candidatePath).json()) as Partial<Manifest>;
if (!candidate.version || !candidate.buildId) {
   console.error(`candidate ${candidatePath} has no version or build id`);
   process.exit(1);
}
const release = { version: candidate.version, buildId: candidate.buildId };

if (mode === "check") {
   const live = await probe(liveUrl);
   const decision = decideDeployCheck(live, release.version);
   if (decision === "block") {
      console.error(`refusing to deploy ${release.version}: live ${liveUrl} is ${JSON.stringify(live)}`);
      process.exit(1);
   }
   console.log(`live site allows ${release.version}`);
   process.exit(0);
}

const deadline = Date.now() + WAIT_MS;
while (Date.now() < deadline) {
   const live = await probe(liveUrl);
   if (!("error" in live) && live.status === 200 && releaseIsLive(live, release)) {
      console.log(`live site matches ${release.version} ${release.buildId}`);
      process.exit(0);
   }
   console.log(`waiting for ${release.version} ${release.buildId}: ${JSON.stringify(live)}`);
   await Bun.sleep(INTERVAL_MS);
}
console.error(`timed out waiting for ${liveUrl} to serve ${release.version} ${release.buildId}`);
process.exit(1);
