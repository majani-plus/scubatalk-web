// Reads the latest APK release from GitHub once per build.
// Any failure (private repo, no release, no network, rate limit) falls back to
// site.apkFallback, so the build never breaks because of GitHub.
import { appRepoPath, site } from "./site.config";

export type Apk = {
  version: string | null;
  size: string | null;
  date: string | null;
  sha256: string | null;
  fileName: string;
  downloadUrl: string;
};

type GhRelease = {
  tag_name?: string;
  published_at?: string;
  assets?: { name: string; size: number; digest?: string | null; browser_download_url: string }[];
};

const repoPath = appRepoPath; // "/majani-plus/scubatalk-app"
const appName = repoPath.split("/").pop() as string;

export function fallbackApk(): Apk {
  const f = site.apkFallback;
  return {
    ...f,
    fileName: f.version ? `scubatalk-${f.version}.apk` : "scubatalk.apk",
    downloadUrl: `${site.repos.app}/releases/latest`,
  };
}

export function toApk(r: GhRelease): Apk | null {
  const asset = r.assets?.find((a) => a.name.toLowerCase().endsWith(".apk"));
  if (!asset) return null;
  const digest = asset.digest?.startsWith("sha256:") ? asset.digest.slice(7) : null;
  return {
    version: r.tag_name ?? null,
    size: `${Math.round(asset.size / 1e6)} MB`,
    date: r.published_at
      ? new Date(r.published_at).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        })
      : null,
    sha256: digest,
    fileName: asset.name,
    downloadUrl: asset.browser_download_url,
  };
}

let cached: Promise<Apk> | undefined;

export function getApk(): Promise<Apk> {
  cached ??= (async () => {
    try {
      const headers: Record<string, string> = {
        accept: "application/vnd.github+json",
        "user-agent": "scubatalk-web-build",
      };
      if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
      const res = await fetch(`https://api.github.com/repos${repoPath}/releases/latest`, {
        headers,
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`GitHub API ${res.status}`);
      const apk = toApk(await res.json());
      if (!apk) throw new Error("latest release has no .apk asset");
      return apk;
    } catch (e) {
      console.warn(`[release] using site.apkFallback: ${(e as Error).message}`);
      return fallbackApk();
    }
  })();
  return cached;
}

export { appName };
