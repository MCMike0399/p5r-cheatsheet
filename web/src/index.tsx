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
      // Same source the production build bundles. public/ does not keep a second copy.
      "/sw.js": async () => {
         const built = await Bun.build({
            entrypoints: [`${import.meta.dir}/sw.ts`],
            format: "iife",
            target: "browser",
            minify: false,
         });
         if (!built.success) {
            return new Response(built.logs.map((log) => log.message).join("\n"), {
               status: 500,
               headers: { "Content-Type": "text/plain; charset=utf-8" },
            });
         }
         const source = (await built.outputs[0].text()).replaceAll("__BUILD_ID__", "dev");
         return new Response(source, {
            headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store" },
         });
      },
      "/privacy.html": () => publicFile("privacy.html", "text/html; charset=utf-8"),
      "/icons/:file": (req) => publicFile(`icons/${req.params.file.replace(/[^\w.-]/g, "")}`),

      // Serve index.html for all unmatched routes.
      "/*": index,
   },

   development: process.env.NODE_ENV !== "production",
});

console.log(`🚀 Server running at ${server.url}`);
