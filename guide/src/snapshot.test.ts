import { createHash } from "node:crypto";
import { expect, test } from "bun:test";
import { guideSnapshot } from "./snapshot";

// Loaded guide at the slice 2 conversion (ios-first-slice-1-layout, 89cd83e). A fact edit updates this on purpose.
const LOADED_GUIDE_SHA256 = "5d8f995cea16d9b04589ff74a7275c5c67fc5bbc831cdaf516534dcf7a01f24d";

test("the loaded guide matches the pre-conversion snapshot", () => {
   const digest = createHash("sha256").update(JSON.stringify(guideSnapshot())).digest("hex");
   expect(digest).toBe(LOADED_GUIDE_SHA256);
});
