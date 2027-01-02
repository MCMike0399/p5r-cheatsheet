#!/usr/bin/env bun
import { build, type BuildConfig } from "bun";
import plugin from "bun-plugin-tailwind";
import { existsSync } from "fs";
import { mkdir, rm } from "fs/promises";
import path from "path";

// Print help text if requested
if (process.argv.includes("--help") || process.argv.includes("-h")) {
   console.log(`
🏗️  Bun Build Script

Usage: bun run build.ts [options]

Common Options:
  --outdir <path>          Output directory (default: "dist")
  --minify                 Enable minification (or --minify.whitespace, --minify.syntax, etc)
  --source-map <type>      Sourcemap type: none|linked|inline|external
  --target <target>        Build target: browser|bun|node
  --format <format>        Output format: esm|cjs|iife
  --splitting              Enable code splitting
  --packages <type>        Package handling: bundle|external
  --public-path <path>     Public path for assets
  --env <mode>             Environment handling: inline|disable|prefix*
  --conditions <list>      Package.json export conditions (comma separated)
  --external <list>        External packages (comma separated)
  --banner <text>          Add banner text to output
  --footer <text>          Add footer text to output
  --define <obj>           Define global constants (e.g. --define.VERSION=1.0.0)
  --help, -h               Show this help message

Example:
  bun run build.ts --outdir=dist --minify --source-map=linked --external=react,react-dom
`);
   process.exit(0);
}

// Helper function to convert kebab-case to camelCase
const toCamelCase = (str: string): string => {
   return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
};

// Helper function to parse a value into appropriate type
const parseValue = (value: string): any => {
   // Handle true/false strings
   if (value === "true") return true;
   if (value === "false") return false;

   // Handle numbers
   if (/^\d+$/.test(value)) return parseInt(value, 10);
   if (/^\d*\.\d+$/.test(value)) return parseFloat(value);

   // Handle arrays (comma-separated)
   if (value.includes(",")) return value.split(",").map((v) => v.trim());

   // Default to string
   return value;
};

// Magical argument parser that converts CLI args to BuildConfig
function parseArgs(): Partial<BuildConfig> {
   const config: Record<string, any> = {};
   const args = process.argv.slice(2);

   for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (!arg.startsWith("--")) continue;

      // Handle --no-* flags
      if (arg.startsWith("--no-")) {
         const key = toCamelCase(arg.slice(5));
         config[key] = false;
         continue;
      }

      // Handle --flag (boolean true)
      if (!arg.includes("=") && (i === args.length - 1 || args[i + 1].startsWith("--"))) {
         const key = toCamelCase(arg.slice(2));
         config[key] = true;
         continue;
      }

      // Handle --key=value or --key value
      let key: string;
      let value: string;

      if (arg.includes("=")) {
         [key, value] = arg.slice(2).split("=", 2);
      } else {
         key = arg.slice(2);
         value = args[++i];
      }

      // Convert kebab-case key to camelCase
      key = toCamelCase(key);

      // Handle nested properties (e.g. --minify.whitespace)
      if (key.includes(".")) {
         const [parentKey, childKey] = key.split(".");
         config[parentKey] = config[parentKey] || {};
         config[parentKey][childKey] = parseValue(value);
      } else {
         config[key] = parseValue(value);
      }
   }

   return config as Partial<BuildConfig>;
}

// Helper function to format file sizes
const formatFileSize = (bytes: number): string => {
   const units = ["B", "KB", "MB", "GB"];
   let size = bytes;
   let unitIndex = 0;

   while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
   }

   return `${size.toFixed(2)} ${units[unitIndex]}`;
};

console.log("\n🚀 Starting build process...\n");

// Parse CLI arguments with our magical parser
const cliConfig = parseArgs();
const webRoot = import.meta.dir;
const outdir = cliConfig.outdir || path.join(webRoot, "dist");

if (existsSync(outdir)) {
   console.log(`🗑️ Cleaning previous build at ${outdir}`);
   await rm(outdir, { recursive: true, force: true });
}

const start = performance.now();

// ─── Version stamp ────────────────────────────────────────────────────────────
// One value, baked into the bundle *and* written to dist/version.json. The running
// app polls that file and compares it to its own baked-in copy, which is how a
// phone that already has the PWA installed finds out a new build exists.
const pkg = (await Bun.file(path.join(webRoot, "..", "package.json")).json()) as { version: string };
const appVersion = pkg.version;
const buildId = Date.now().toString(36);

async function emitServiceWorker(outputDir: string, id: string) {
   // One TypeScript source. public/sw.js is not copied: a second copy would drift.
   const built = await build({
      entrypoints: [path.join(webRoot, "src/sw.ts")],
      format: "iife",
      target: "browser",
      minify: false,
   });
   if (!built.success) {
      throw new Error(built.logs.map((log) => log.message).join("\n") || "service worker build failed");
   }
   const source = await built.outputs[0]!.text();
   const stamped = source.replaceAll("__BUILD_ID__", id);
   if (!stamped.includes(`p5r-${id}`) || stamped.includes("__BUILD_ID__")) {
      throw new Error("service worker build id was not stamped");
   }
   await Bun.write(path.join(outputDir, "sw.js"), stamped);
}

// Scan for all HTML files in the project
const entrypoints = [...new Bun.Glob("**.html").scanSync(path.join(webRoot, "src"))]
   .map((a) => path.resolve(webRoot, "src", a))
   .filter((dir) => !dir.includes("node_modules"));
console.log(`📄 Found ${entrypoints.length} HTML ${entrypoints.length === 1 ? "file" : "files"} to process\n`);

// Build all the HTML files
const result = await build({
   entrypoints,
   outdir,
   plugins: [plugin],
   minify: true,
   target: "browser",
   sourcemap: "linked",
   define: {
      "process.env.NODE_ENV": JSON.stringify("production"),
      __APP_VERSION__: JSON.stringify(appVersion),
      __BUILD_ID__: JSON.stringify(buildId),
   },
   ...cliConfig, // Merge in any CLI-provided options
});

// ─── PWA assets ───────────────────────────────────────────────────────────────
// Bun content-hashes every asset it bundles, which is exactly wrong for a
// manifest and icon set — those need stable, predictable URLs. They live in
// public/ and are copied verbatim, then wired into the emitted HTML here.
// The service worker is bundled from src/sw.ts so its cache rules have one source.
const publicDir = path.join(webRoot, "public");

if (existsSync(publicDir)) {
   const staticFiles = [...new Bun.Glob("**/*").scanSync(publicDir)];
   for (const rel of staticFiles) {
      const from = path.join(publicDir, rel);
      const to = path.join(outdir, rel);
      await mkdir(path.dirname(to), { recursive: true });
      if (rel === "sw.js") continue;
      await Bun.write(to, Bun.file(from));
   }
   console.log(`📦 Copied ${staticFiles.length} static file(s) from public/`);
}

await emitServiceWorker(outdir, buildId);
console.log("🔧 Bundled service worker");

// The update beacon. Deliberately not content-hashed and excluded from the
// service worker cache — a stale copy here would mean clients never update.
await Bun.write(
   path.join(outdir, "version.json"),
   JSON.stringify({ version: appVersion, buildId, builtAt: new Date().toISOString() }, null, 2) + "\n",
);
console.log(`🔖 version.json → ${appVersion} (build ${buildId})`);

// All paths stay relative — the app is served from a GitHub Pages subpath.
const PWA_HEAD = `    <link rel="manifest" href="./manifest.webmanifest" />
    <meta name="theme-color" content="#0a0a0b" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black" />
    <meta name="apple-mobile-web-app-title" content="P5R" />
    <link rel="apple-touch-icon" sizes="180x180" href="./icons/apple-touch-icon.png" />
    <link
      rel="apple-touch-startup-image"
      media="(device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3)"
      href="./icons/splash-1320x2868.png"
    />
  </head>`;

const PWA_BODY = `    <script>
      if ("serviceWorker" in navigator) {
        addEventListener("load", function () {
          navigator.serviceWorker.register("./sw.js").catch(function () {});
        });
      }
    </script>
  </body>`;

const htmlOut = path.join(outdir, "index.html");
if (existsSync(htmlOut)) {
   const html = await Bun.file(htmlOut).text();
   if (!html.includes("manifest.webmanifest")) {
      await Bun.write(htmlOut, html.replace("</head>", PWA_HEAD).replace("</body>", PWA_BODY));
      console.log("📱 Injected PWA manifest, iOS meta tags and service worker registration");
   }
}

// Print the results
const end = performance.now();

const outputTable = result.outputs.map((output) => ({
   File: path.relative(process.cwd(), output.path),
   Type: output.kind,
   Size: formatFileSize(output.size),
}));

console.table(outputTable);
const buildTime = (end - start).toFixed(2);

console.log(`\n✅ Build completed in ${buildTime}ms\n`);
