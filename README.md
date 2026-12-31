# P5R Cheatsheet

A Persona 5 Royal field guide — confidant dialogue answers, outings and invitations,
shadow negotiation tables, persona fusion, crosswords and minigames. Built with Bun,
React 19 and Tailwind 4. Installable as a PWA and fully usable offline.

## Development

```bash
bun install              # install dependencies
bun dev                  # hot-reload dev server
bun run build            # production build to dist/
bun run bump             # patch-bump the version (also bump:minor, bump:major)
bun run publish          # bump + build + deploy to GitHub Pages
bun run publish:same     # redeploy without bumping
bun run deploy:aws       # build + deploy to S3/CloudFront (burbuja AWS account)
```

### AWS hosting

The AWS copy lives in the personal `burbuja` account (`273354640588`): private S3
bucket `p5r-cheatsheet-273354640588` served only through CloudFront
`E40RCF0TIF2ZH` (origin access control) at https://d2419ty8q4ay0c.cloudfront.net.
`scripts/deploy-aws.sh` refuses to run unless the profile (`AWS_DEPLOY_PROFILE`,
default `burbuja`) resolves to that account. Hashed assets are cached as immutable;
`index.html`, `sw.js`, `version.json` and the manifest are `no-cache` and invalidated
on each deploy so the in-app update prompt fires.

No test runner or linter is configured. Type-check with `bunx tsc --noEmit`.

## Reading the data

Two things are easy to get wrong when using this guide, so the UI makes both explicit.

**Confidant points depend on your equipped Persona.** Every dialogue choice has two
values: points *with* a matching-arcana Persona equipped, and points *without*. They
differ often enough that the best answer changes in about 4% of prompts. The
confidant screen has a toggle for this — set it to match your actual party setup and
the starred "best answer" updates accordingly. Prompts where the two disagree are
badged **Varies**.

**Some negotiation outcomes are unverified.** About 9% of the outcome cells were
carried over from vanilla Persona 5 and have never been confirmed for Royal. Those
render dimmed and dashed with a `?` — treat them as a best guess, not a fact.

**Outings carry two more flags.** *Best answers only* means the sources record just
the scoring lines for that scene, so anything not listed is worth 0. *Unverified*
means the entry survives from the old dataset with no corroborating source.

See [`docs/audits/2026-08-data-refresh.md`](docs/audits/2026-08-data-refresh.md) and
[`docs/audits/2026-08-outings.md`](docs/audits/2026-08-outings.md) for provenance and
the full list of corrections.

## Outings & invitations

The Outings tab is the calendar side of the game: which Confidant texts you on which
day, where they take you, what answer scores, and — the part worth planning around —
which scenes put two or three Confidants in the same afternoon so one answer advances
several bonds at once. Answers that pay a second Confidant show a chip saying so.

Reply to an invitation immediately and that event's points are multiplied by 1.2.
Entering the Metaverse on the invite day usually cancels the text, and the women stop
inviting you once a platonic bond reaches Rank 9.

## Updates

The version in `package.json` is baked into each build and written to
`dist/version.json`. A running app polls that file and offers a one-tap reload when a
newer build appears — which matters because this is a PWA people leave installed on a
phone for weeks. `bun run publish` bumps the patch version automatically, so every
deploy is something clients can notice.

## iOS app

A native SwiftUI version is in `ios/`. It reads an export of this repo's data, so edits still land in `src/data`. Regenerate with `bun run ios:data` and see `ios/README.md` for the Mac build. The web app above is unchanged.

## Installing on iPhone

The app is a PWA, so it gets a real home-screen icon and runs without browser chrome.

1. Open the site in **Safari** (Chrome on iOS cannot install PWAs).
2. Tap the **Share** button.
3. Choose **Add to Home Screen**, then **Add**.

It caches itself on first load, so it works with no signal — handy next to a console.
When a new version is deployed, the app notices within a few minutes (or as soon as
you switch back to it) and offers an **Update** button.

## Layout

- **Mobile** — bottom tab bar, single column.
- **Desktop** (`lg` and up) — persistent sidebar, multi-column content.
  Keyboard: `⌘K` or `/` focuses search, `1`–`6` switch tabs, `Esc` clears/goes back.

## PWA assets

Everything in `public/` is copied verbatim into `dist/` by `build.ts`, which then
injects the manifest link, iOS meta tags and service-worker registration into the
built `index.html`. They are deliberately kept out of `src/index.html` so Bun's
bundler does not try to resolve and content-hash them — the manifest, service worker
and icons all need stable URLs.

All paths are relative because the site is served from a GitHub Pages subpath.
`build.ts` stamps a fresh build id into `sw.js` each build so a deploy invalidates the
previous cache.

To change the icon, edit `public/icons/icon.svg` (and `icon-maskable.svg`, which keeps
its artwork inside the maskable safe zone) and re-rasterize:

```bash
qlmanage -t -s 512 -o . public/icons/icon.svg   # → icon.svg.png
sips -z 192 192 icon-512.png --out icon-192.png
sips -z 180 180 icon-512.png --out apple-touch-icon.png
```
