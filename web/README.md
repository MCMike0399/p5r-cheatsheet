# P5R Cheatsheet PWA

The web client. Facts are edited in `data/` at the repo root, not in this folder. From the root, `bun dev` and `bun run build` run the scripts here. The build writes `web/dist/`.

```bash
bun install
bun dev                  # hot-reload dev server
bun run build            # production build to web/dist/
bun run publish          # bump + build + deploy to GitHub Pages
bun run publish:same     # redeploy without bumping
bun run deploy:aws       # build + deploy to S3/CloudFront
```

## Installing on iPhone

The site is a PWA, so it gets a home-screen icon and runs without browser chrome.

1. Open the site in **Safari** (Chrome on iOS cannot install PWAs).
2. Tap the **Share** button.
3. Choose **Add to Home Screen**, then **Add**.

It caches itself on first load, so it works with no signal. When a new version is deployed, the app notices within a few minutes (or as soon as you switch back to it) and offers an **Update** button.

## Updates

The version in the root `package.json` is baked into each build and written to `web/dist/version.json`. A running app polls that file and offers a reload when the version or the build id changes. `bun run publish` bumps the patch version first. A production deploy still ships a new version, because the visible number is what support asks for. `sw.js` must never cache `version.json`.

## Layout

- **Mobile** — bottom tab bar, single column.
- **Desktop** (`lg` and up) — persistent sidebar, multi-column content.
  Keyboard: `⌘K` or `/` focuses search, `1`–`6` switch tabs, `Esc` clears or goes back.

## PWA assets

Everything in `web/public/` is copied verbatim into `web/dist/` by `build.ts`, which then injects the manifest link, iOS meta tags, and service-worker registration into the built `index.html`. They stay out of `web/src/index.html` so Bun does not content-hash them. The manifest, service worker, and icons need stable URLs.

All paths are relative because the site is served from a GitHub Pages subpath. `build.ts` stamps a fresh build id into `sw.js` each build so a deploy invalidates the previous cache.

To change the icon, edit `web/public/icons/icon.svg` (and `icon-maskable.svg`, which keeps its artwork inside the maskable safe zone) and re-rasterize:

```bash
qlmanage -t -s 512 -o . web/public/icons/icon.svg   # → icon.svg.png
sips -z 192 192 icon-512.png --out icon-192.png
sips -z 180 180 icon-512.png --out apple-touch-icon.png
```

## AWS hosting

The AWS copy lives in the personal `burbuja` account (`273354640588`): private S3 bucket `p5r-cheatsheet-273354640588` served only through CloudFront `E40RCF0TIF2ZH` (origin access control) at https://d2419ty8q4ay0c.cloudfront.net. `scripts/deploy-aws.sh` refuses to run unless the profile (`AWS_DEPLOY_PROFILE`, default `burbuja`) resolves to that account. Hashed assets are cached as immutable. `index.html`, `sw.js`, `version.json`, and the manifest are `no-cache` and invalidated on each deploy so the in-app update prompt fires.
