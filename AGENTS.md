# AGENTS.md

This is the static Astro site for scubatalk.app. Use Bun.

## Commands

- `bun install`
- `bun run dev`
- `bun run build`: must pass before you finish
- `bunx wrangler dev`: preview with Cloudflare's headers and 404 handling
- `bun test`
- `bun run check`: Biome; `bun run format` fixes it

## Where things live

- Config and every owner placeholder: `src/site.config.ts` (search `TODO(owner)`)
- Build-time GitHub release lookup: `src/release.ts`
- Tokens and shared CSS: `src/styles/global.css`
- Pages: `src/pages/`. Head and SEO: `src/layouts/Base.astro`; legal and help pages: `src/layouts/Doc.astro`
- App status file (kill switch, hidden posts): `public/status.json`, read by the app at launch
- SDK docs at `/sdk/`: built from the `vendor/scubatalk-sdk` submodule (guides, CHANGELOG, API reference). The `SDK docs` workflow (`.github/workflows/sdk-docs.yml`) moves it to the newest `v*` tag every day and pushes, so the site follows each SDK release on its own. To update straight after a release, run that workflow (`gh workflow run sdk-docs.yml`). Never pin the submodule to an untagged commit by hand.
- Security headers and cache rules: `public/_headers`. Hosting: `wrangler.jsonc` (Cloudflare Workers static assets)
- Design source of truth: the current pages, plus the brand and tokens in the app repo (`scubatalk-app/design/`)

## Rules

- No analytics, cookies, trackers, third-party embeds, CDNs or remote fonts. The privacy policy promises this.
- No client JavaScript unless it's essential. No inline `<script>` and no `style=""` attributes, because the CSP is `'self'` only.
- The privacy policy and terms change only when the owner asks (last: 2026-12-14, feedback board). Keep them true to what the app does, and explain any technical term in plain words where it first appears.
- Pre-launch switches live in `launch` in `src/site.config.ts` (APK available, repos public). Until flipped, the site says "coming soon" and shows no GitHub links.
- Tone (don't change without asking a maintainer):
  - Always say "unofficial" and "not affiliated with ScubaBoard".
  - Never call the app "official", "the ScubaBoard app" or a "replacement".
  - Never say "ad-free", "better" or "faster".
  - Never use ScubaBoard's logo or imagery.
  - Posts are shown live from ScubaBoard and never copied.
  - Keep the ScubaBoard Supporter banner and the links to scubaboard.com.
  - Keep copy short, plain and friendly.
- Accessibility:
  - tap targets of 44px or more
  - visible focus rings
  - rem-based type, and don't set the root font size
  - no horizontal scroll at 320px, except the gallery

## Brand (standing rule)

Names and wording follow `scubatalk-app/design/brand/BRAND.md` (https://github.com/majani-plus/scubatalk-app/blob/main/design/brand/BRAND.md). In short: **ScubaTalk** (one word, never "Scuba Talk"), **ScubaTalk SDK** (package `scubatalk-sdk`), **ScubaBoard** (never "Scuba Board"), **Majani Plus** (legal pages: Majani Plus for Wholesale and Retail Trade LLC). Lowercase `scubatalk` only in identifiers. Always say the app is unofficial and not affiliated with ScubaBoard.
