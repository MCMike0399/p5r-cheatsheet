import { serve } from "bun";
import index from "./index.html";

// In production these are copied into dist/ by build.ts; the dev server needs to
// serve them from public/ so the manifest and icons resolve while developing.
// Paths stay relative to this file so the server does not depend on the cwd.
const publicRoot = `${import.meta.dir}/../public`;
const publicFile = (relPath: string, contentType?: string) => {
  const file = Bun.file(`${publicRoot}/${relPath}`);
  return contentType ? new Response(file, { headers: { "Content-Type": contentType } }) : new Response(file);
};

const server = serve({
  routes: {
    "/manifest.webmanifest": () => publicFile("manifest.webmanifest", "application/manifest+json"),
    "/sw.js": () => publicFile("sw.js", "text/javascript"),
    "/icons/:file": (req) => publicFile(`icons/${req.params.file.replace(/[^\w.-]/g, "")}`),

    // Serve index.html for all unmatched routes.
    "/*": index,
  },

  development: process.env.NODE_ENV !== "production",
});

console.log(`🚀 Server running at ${server.url}`);
