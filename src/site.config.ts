// Every value the owner may need to change lives in this file.
// Search for "TODO(owner)" to find the ones still unresolved before launch.

/** Pre-launch switches. Flip each one when it becomes true. */
export const launch = {
  /** A signed APK is attached to a public GitHub release. */
  apkAvailable: true,
  /** ScubaTalk is live on Google Play (`site.playStore`). */
  playStoreLive: true,
  /** The app, website and relay repos are public on GitHub. Until then, no GitHub links to them are shown. */
  reposPublic: true,
  /** The SDK repo (scubatalk-sdk) is public: turns on the /sdk docs and links to the SDK repo. */
  sdkPublic: true,
  /** ScubaTalk is live on the App Store: shows Safari's Smart App Banner on iPhone (`appStoreId`). */
  appStoreLive: false,
};

/** App Store ID, for the Smart App Banner. (Chrome's Play install prompt needs client JS and a CSP exception, so the site has none.) */
export const appStoreId = "6840903232";
export const appStoreUrl = `https://apps.apple.com/app/id${appStoreId}`;

const github = {
  app: "https://github.com/majani-plus/scubatalk-app",
  client: "https://github.com/majani-plus/scubatalk-sdk",
  web: "https://github.com/majani-plus/scubatalk-web",
  relay: "https://github.com/majani-plus/scubatalk-push-relay",
};
/** "owner/name" of the app repo, for the release lookup. */
export const appRepoPath = new URL(github.app).pathname;
/** Spread into nav/footer link lists: a GitHub link only once the repos are public. */
export const githubLink: [string, string][] = launch.reposPublic ? [["GitHub", github.app]] : [];

/**
 * SDK docs at /sdk/, built from the vendor/scubatalk-sdk submodule (see astro.config.mjs).
 * On once the SDK repo is public; `SDK_DOCS=1 bun run build` builds them locally before that.
 */
export const sdkDocs = launch.sdkPublic || launch.reposPublic || process.env.SDK_DOCS === "1";
export const developersLink: [string, string][] = sdkDocs ? [["Developers", "/sdk"]] : [];

export const site = {
  url: "https://scubatalk.app",
  name: "ScubaTalk",
  publisher: "Majani Plus LLC",
  email: "hello@scubatalk.app",
  /** Public feedback board: ideas, bug reports and the roadmap. */
  feedback: "https://feedback.scubatalk.app",
  scubaboard: "https://scubaboard.com",
  /** Google Play listing (package app.scubatalk). */
  playStore: "https://play.google.com/store/apps/details?id=app.scubatalk",
  repos: github,
  // The APK details are read at build time from the latest GitHub release of
  // `repos.app` (see src/release.ts). These are used only when that fails
  // (repo private, no release yet, offline build). `null` = show fallback text.
  apkFallback: {
    version: "v1.3.2" as string | null,
    size: "125 MB" as string | null,
    date: "25 December 2026" as string | null,
    sha256: "bf0da4d2263d829fd36d8e479af50a95fa98a02c8ebb0ff9c9725cb469b51916" as string | null,
  },
  // Not available from the GitHub API, so set it by hand.
  minAndroid: "Android 7.0" as string | null, // Expo SDK 58 minSdk 24
} as const;

export const privacy = {
  effectiveDate: "23 December 2026",
} as const;

export const terms = {
  effectiveDate: "14 December 2026",
} as const;

export const legal = {
  /** Full registered name, as on divekit.app and simpleprayer.app. */
  company: "Majani Plus for Wholesale and Retail Trade LLC",
  registration: "a limited liability company registered in Egypt under Commercial Registration No. 287436",
} as const;
