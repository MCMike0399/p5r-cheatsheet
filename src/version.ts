/**
 * Build-time identity. `build.ts` replaces these via `define`; the dev server
 * (`bun --hot src/index.tsx`) does not, hence the `typeof` guards — reading an
 * undeclared identifier directly would throw a ReferenceError.
 */
declare const __APP_VERSION__: string;
declare const __BUILD_ID__: string;

export const APP_VERSION: string = typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "dev";
export const BUILD_ID: string = typeof __BUILD_ID__ === "string" ? __BUILD_ID__ : "dev";

/** Shape of the `version.json` written next to the bundle on every deploy. */
export interface VersionManifest {
   version: string;
   buildId: string;
   builtAt: string;
}
