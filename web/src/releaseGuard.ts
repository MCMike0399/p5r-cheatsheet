/** Numeric dot-separated versions. A non-numeric part is rejected. */
export function compareSemver(left: string, right: string): number {
   const parse = (version: string): number[] => {
      const raw = version.split(".");
      if (raw.length === 0 || raw.some((part) => !/^\d+$/.test(part))) {
         throw new Error(`not a version: ${version}`);
      }
      return raw.map((part) => Number(part));
   };
   const a = parse(left);
   const b = parse(right);
   const length = Math.max(a.length, b.length);
   for (let i = 0; i < length; i++) {
      const da = a[i] ?? 0;
      const db = b[i] ?? 0;
      if (da !== db) return da > db ? 1 : -1;
   }
   return 0;
}

export function liveBlocksCandidate(liveVersion: string, candidateVersion: string): boolean {
   return compareSemver(liveVersion, candidateVersion) > 0;
}

export type LiveProbe = { status: number; version?: string } | { error: string };

/**
 * Allow a first publish (404) and a retry of the same or older live version.
 * Block when the live site is newer, unreadable, or not a version.
 */
export function decideDeployCheck(live: LiveProbe, candidateVersion: string): "allow" | "block" {
   try {
      if ("error" in live) return "block";
      if (live.status === 404) return "allow";
      if (live.status !== 200 || !live.version) return "block";
      return liveBlocksCandidate(live.version, candidateVersion) ? "block" : "allow";
   } catch {
      return "block";
   }
}

export function releaseIsLive(
   live: { version?: string; buildId?: string } | null,
   candidate: { version: string; buildId: string },
): boolean {
   return (
      live?.version === candidate.version &&
      live.buildId === candidate.buildId &&
      candidate.version !== "" &&
      candidate.buildId !== ""
   );
}
