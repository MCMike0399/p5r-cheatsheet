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

`web/public/` holds the manifest, the icons, and `privacy.html`. `build.ts` copies those into `web/dist/` and injects the manifest link, iOS meta tags, and service-worker registration into the built `index.html`. They stay out of `web/src/index.html` so Bun does not content-hash them. The manifest and icons need stable URLs.

The service worker source is `web/src/sw.ts`. The build bundles it to `dist/sw.js` and stamps a fresh build id so a deploy invalidates the previous cache. It saves only a successful response for the app's own URL as the offline copy, and during install it also stores the script and stylesheet that document names. The first visit downloads those files before the worker is in control, so they have to be fetched again up front or a later offline open is a blank page. `version.json` is never stored.

All paths are relative because the site is served from a GitHub Pages subpath.

To change the icon, edit `web/public/icons/icon.svg` (and `icon-maskable.svg`, which keeps its artwork inside the maskable safe zone) and re-rasterize:

```bash
qlmanage -t -s 512 -o . web/public/icons/icon.svg   # → icon.svg.png
sips -z 192 192 icon-512.png --out icon-192.png
sips -z 180 180 icon-512.png --out apple-touch-icon.png
```

## AWS hosting

The AWS copy lives in the personal `burbuja` account (`273354640588`): private S3 bucket `p5r-cheatsheet-273354640588` served only through CloudFront `E40RCF0TIF2ZH` (origin access control) at https://d2419ty8q4ay0c.cloudfront.net. `scripts/deploy-aws.sh` accepts environment credentials or a profile (`AWS_DEPLOY_PROFILE`, default `burbuja`) and refuses to run unless they resolve to that account. Hashed assets are cached as immutable. Icons are cached for one day, because their names are not hashed. `index.html`, `privacy.html`, `sw.js`, `version.json`, and the manifest are `no-cache`. `version.json` is uploaded last, then stale keys are deleted, then those URLs are invalidated.

## Deploys

Pull requests upload `web/dist` as the `web-dist` artifact. A pull request from this repo also deploys a preview, outside the production hosts, when the `preview` environment has its AWS variables. Forks get the artifact only. Production deploys of GitHub Pages and S3 + CloudFront run from `.github/workflows/deploy-web.yml` and wait for the `production` environment. `bun run deploy:aws` still uploads from a machine that has the profile.
