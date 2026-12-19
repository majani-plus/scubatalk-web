# scubatalk.app

The website for ScubaTalk, a free, open-source (MIT) app for the ScubaBoard forums, published by Majani Plus LLC: [scubatalk.app](https://scubatalk.app).

> ScubaTalk is an unofficial app for the ScubaBoard forums. It isn't affiliated with or endorsed by ScubaBoard. Posts and usernames belong to ScubaBoard and its members.

The site is static [Astro](https://astro.build) with no client JavaScript, cookies, analytics or third-party requests. Fonts are self-hosted. Production deploys from `main`.

## How it fits together

| Repo                                                                          | What                                                                                            |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [`scubatalk-app`](https://github.com/majani-plus/scubatalk-app)               | The iOS and Android app. Reads `status.json` from this site and links to its privacy and terms. |
| [`scubatalk-sdk`](https://github.com/majani-plus/scubatalk-sdk)               | The ScubaTalk SDK the app is built on                                                           |
| [`scubatalk-push-relay`](https://github.com/majani-plus/scubatalk-push-relay) | Optional Cloudflare Worker for push notifications (`push.scubatalk.app`)                        |
| `scubatalk-web` (this repo)                                                   | The website                                                                                     |

## Requirements

- [Bun](https://bun.sh) 1.4.3 (pinned in `packageManager`)
- Node.js 22.23.4 or later for Astro 7 (`.node-version` pins 24.22.1)

## Setup

```sh
git clone --recurse-submodules https://github.com/majani-plus/scubatalk-web
cd scubatalk-web
bun install
bun run dev       # http://localhost:4321
```

Other commands:

```sh
bun run build     # static output in dist/
bun run preview   # serve dist/ (doesn't apply _headers)
bunx wrangler dev # serve dist/ the way Cloudflare does, with _headers and the 404 page
bun test          # unit tests for the GitHub release lookup
bun run check     # Biome lint and format check (bun run format fixes it)
```

Everything works offline: if the GitHub release lookup fails, the build carries on with fallback text.

## Pages

| Route           | File                            |
| --------------- | ------------------------------- |
| `/`             | `src/pages/index.astro`         |
| `/download`     | `src/pages/download.astro`      |
| `/support`      | `src/pages/support.astro`       |
| `/privacy`      | `src/pages/privacy.astro`       |
| `/terms`        | `src/pages/terms.astro`         |
| `/delete`       | `src/pages/delete.astro`        |
| `/child-safety` | `src/pages/child-safety.astro`  |
| `/llms.txt`     | `src/pages/llms.txt.ts`         |
| `/sdk`          | SDK docs (Starlight), see below |
| 404             | `src/pages/404.astro`           |

Shared pieces live in `src/layouts/` (`Base.astro` for the head, SEO and fonts; `Doc.astro` for the legal and help pages) and `src/components/`. The design tokens are CSS custom properties in `src/styles/global.css`. Static files such as the favicons, OG image, `robots.txt`, `site.webmanifest`, `status.json` and `_headers` are in `public/`. The sitemap (`sitemap-index.xml`) is generated at build time, and `/llms.txt` comes from `src/pages/llms.txt.ts`. The official Google Play and App Store badges are in `public/badges/`; use them unchanged, as Google's and Apple's badge rules require. `public/b6a0e240c7fa49cc9bd1c6a1c6d1d4d5.txt` is the IndexNow key, which lets us tell Bing and other search engines when pages change; don't delete it.

The SDK docs at `/sdk` are built by Starlight from the `vendor/scubatalk-sdk` submodule (the guides, the changelog and an API reference from the source). If you cloned without `--recurse-submodules`, run `git submodule update --init` before building. `astro.config.mjs` has the details.

## Configuration

Everything the owner may need to change is in **`src/site.config.ts`**. Search it for `TODO(owner)`.

- **Launch switches** (`launch`): flip each one when it becomes true.
  - `apkAvailable`: a signed APK is on a GitHub release. Until then, the download page says "coming soon".
  - `playStoreLive`: the Google Play listing (`site.playStore`) is live. Turns on the Google Play badges.
  - `appStoreLive`: the App Store listing (`appStoreId`) is live. Turns on the App Store badges and Safari's Smart App Banner.
  - `reposPublic`: the app, website and relay repos are public. Until then, no GitHub links are shown.
  - `sdkPublic`: the SDK repo is public. Turns on the `/sdk` docs and links to the SDK repo.
- **APK details** (version, size, date, SHA-256, download link): read at build time from the latest GitHub release of `majani-plus/scubatalk-app` (`src/release.ts`). The first `.apk` asset is used, and its SHA-256 comes from GitHub's asset `digest`. If the repo is private, has no release, or the API fails, the build uses `site.apkFallback`, and the page shows "Latest release on GitHub" and links to `/releases/latest`. Releases only show up after a rebuild, so redeploy after publishing one.
- **Minimum Android version**: `site.minAndroid`. It's hidden while `null`.
- **Privacy and legal**: `privacy.effectiveDate` and `legal` (registered company name and registration).

The only environment variable is the optional **`GITHUB_TOKEN`**, set in the build environment when the build should read a private app repo's releases.

## App status file

`public/status.json` is read by the app at launch (it fails open) and cached for 5 minutes. To pause the app, deploy:

```json
{ "disabled": true, "message": "ScubaTalk is paused for maintenance." }
```

`"minVersion": "1.2.0"` blocks older app versions instead. `"hiddenPosts": [123]` and `"hiddenMembers": [456]` hide reported content for every user (the 24-hour report promise in the terms).

## Deploy (Cloudflare Workers static assets)

`wrangler.jsonc` has no Worker code. It serves `./dist`, uses `404.html` for unknown paths, and serves `/download.html` at `/download`.

1. Cloudflare dashboard → **Workers & Pages** → **Create** → import a Git repository, then pick this repo. The Worker name should match `name` in `wrangler.jsonc` (`scubatalk-web`).
2. Build settings, under the Worker's **Settings → Build**:
   - **Build command:** `bun run build`
   - **Deploy command:** `npx wrangler deploy` (the default; uses the pinned `wrangler` dev dependency)
   - **Root directory:** blank, the repo root
   - Output: `dist/`, read from `wrangler.jsonc`
3. Versions: the build image installs with Bun because of `bun.lock`. It reads Node from `.node-version` and Bun from `packageManager`. You can override them with the `NODE_VERSION` and `BUN_VERSION` build variables.
4. Add the custom domain under the Worker's **Settings → Domains & Routes**. HTTPS is automatic.
5. Production branch: `main`. Pushes to `main` deploy. Other branches run the preview command and get a preview URL.

`public/_headers` sets the security headers on every response: a strict CSP (`'self'` only, with no inline scripts or styles), HSTS, `Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options` and `frame-ancestors 'none'`. It also gives hashed `/_astro/*` files a one-year immutable cache. Astro is configured so the CSP holds: `build.inlineStylesheets: "never"` keeps CSS in files, and `vite.build.assetsInlineLimit: 0` stops fonts and images being inlined as `data:` URIs. If you add an inline `<script>` or `style=""`, the CSP will block it.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md). Report security problems privately: see [SECURITY.md](SECURITY.md) (email **hello@scubatalk.app**).

## License

MIT © 2026 Majani Plus LLC. See [LICENSE](LICENSE). The ScubaTalk name, logo and app icon are the project's brand; see the app repo's [brand guidelines](https://github.com/majani-plus/scubatalk-app/blob/main/design/brand/BRAND.md).
