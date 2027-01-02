import { serve } from "bun";
import index from "./index.html";

// In production these are copied into dist/ by build.ts; the dev server needs to
// serve them from public/ so the manifest and icons resolve while developing.
const publicFile = (relPath: string, contentType?: string) => {
  const file = Bun.file(`public/${relPath}`);
  return contentType ? new Response(file, { headers: { "Content-Type": contentType } }) : new Response(file);
};

const server = serve({
  routes: {
    "/manifest.webmanifest": () => publicFile("manifest.webmanifest", "application/manifest+json"),
    "/sw.js": () => publicFile("sw.js", "text/javascript"),
    "/icons/:file": (req) => publicFile(`icons/${req.params.file.replace(/[^\w.-]/g, "")}`),

    // Serve index.html for all unmatched routes.
    "/*": index,

    "/api/hello": {
      async GET(req) {
        return Response.json({
          message: "Hello, world!",
          method: "GET",
        });
      },
      async PUT(req) {
        return Response.json({
          message: "Hello, world!",
          method: "PUT",
        });
      },
    },

    "/api/hello/:name": async (req) => {
      const name = req.params.name;
      return Response.json({
        message: `Hello, ${name}!`,
      });
    },
  },

  development: process.env.NODE_ENV !== "production",
});

console.log(`🚀 Server running at ${server.url}`);
