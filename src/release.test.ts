import { expect, test } from "bun:test";
import { fallbackApk, toApk } from "./release";

test("maps a GitHub release with an APK asset", () => {
  const apk = toApk({
    tag_name: "v1.2.0",
    published_at: "2026-12-01T10:00:00Z",
    assets: [
      { name: "notes.txt", size: 10, browser_download_url: "x" },
      {
        name: "scubatalk-v1.2.0.apk",
        size: 38_400_000,
        digest: "sha256:abc123",
        browser_download_url: "https://dl/apk",
      },
    ],
  });
  expect(apk).toEqual({
    version: "v1.2.0",
    size: "38 MB",
    date: "1 December 2026",
    sha256: "abc123",
    fileName: "scubatalk-v1.2.0.apk",
    downloadUrl: "https://dl/apk",
  });
});

test("a release without an APK is treated as missing", () => {
  expect(toApk({ tag_name: "v1", assets: [] })).toBeNull();
});

test("fallback links to the releases page", () => {
  expect(fallbackApk().downloadUrl).toEndWith("/releases/latest");
});
