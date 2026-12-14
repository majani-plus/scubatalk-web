// @ts-check
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import { launch, sdkDocs, site } from "./src/site.config.ts";

export default defineConfig({
  site: "https://scubatalk.app",
  output: "static",
  trailingSlash: "never",
  build: {
    // /download -> dist/download.html, served at /download by Cloudflare. "preserve" writes
    // the same files as "file" for these flat pages, but keeps Starlight's links free of ".html".
    format: "preserve",
    // Keep CSS in external files so the CSP can stay at style-src 'self'.
    inlineStylesheets: "never",
  },
  // No data: URIs (Vite inlines small font subsets by default); keeps font-src 'self'.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: sdkDocs ? await sdkDocsIntegrations() : [],
});

/**
 * Starlight docs at /sdk/ for scubatalk-sdk. The content lives in the library repo
 * (submodule at vendor/scubatalk-sdk, or SDK_DOCS_SRC for a sibling working copy):
 * docs/guides/*.md and CHANGELOG.md are copied into src/content/docs/sdk/ (gitignored),
 * and starlight-typedoc writes the API reference into src/content/docs/sdk/api/.
 */
async function sdkDocsIntegrations() {
  const { default: starlight } = await import("@astrojs/starlight");
  const { default: starlightTypeDoc, typeDocSidebarGroup } = await import("starlight-typedoc");

  const lib = process.env.SDK_DOCS_SRC ?? "vendor/scubatalk-sdk";
  if (!existsSync(`${lib}/src/index.ts`)) {
    throw new Error(`SDK docs: ${lib} is missing. Run \`git submodule update --init\` or set SDK_DOCS_SRC.`);
  }
  const editBase = `${site.repos.client}/edit/main`;
  // The docs describe the SDK commit the submodule pins: show its version, and link source to its
  // release tag (v0.8.1) when it's exactly a release, else to the commit (labelled as unreleased).
  const { version } = JSON.parse(readFileSync(`${lib}/package.json`, "utf8"));
  const git = (cmd) => {
    try {
      return execSync(cmd, { cwd: lib, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    } catch {
      return "";
    }
  };
  const tag = git("git describe --tags --exact-match HEAD");
  const sha = git("git rev-parse HEAD");
  const sdkRevision = tag || sha;
  const sdkLabel = tag ? tag : `v${version}+${sha.slice(0, 7)} (unreleased)`;
  const withFrontmatter = (md, extra) => md.replace(/^---\n/, `---\n${extra}`);
  // ./reading.md#x -> /sdk/guides/reading#x, ./index.md -> /sdk (they stay valid links on GitHub too).
  const siteLinks = (md) =>
    md.replace(/\]\(\.\/([\w-]+)\.md(#[\w-]*)?\)/g, (_, name, hash = "") =>
      name === "index" ? `](/sdk${hash})` : `](/sdk/guides/${name}${hash})`,
    );

  const out = "src/content/docs/sdk";
  rmSync(out, { recursive: true, force: true });
  mkdirSync(`${out}/guides`, { recursive: true });
  const guides = `${lib}/docs/guides`;
  if (!existsSync(`${guides}/index.md`)) {
    throw new Error(
      `SDK docs: ${guides}/index.md is missing. Commit the guides to the library and update the submodule.`,
    );
  }
  for (const file of readdirSync(guides).filter((f) => /\.mdx?$/.test(f))) {
    const edit = launch.sdkPublic || launch.reposPublic ? `editUrl: ${editBase}/docs/guides/${file}\n` : "";
    const md = withFrontmatter(siteLinks(readFileSync(`${guides}/${file}`, "utf8")), edit);
    writeFileSync(file.startsWith("index.") ? `${out}/${file}` : `${out}/guides/${file}`, md);
  }
  const changelog = readFileSync(`${lib}/CHANGELOG.md`, "utf8").replace(/^# .*\n+/, "");
  const changelogEdit = launch.sdkPublic || launch.reposPublic ? `editUrl: ${editBase}/CHANGELOG.md\n` : "";
  writeFileSync(
    `${out}/changelog.md`,
    `---\ntitle: Changelog\ndescription: What changed in each version of scubatalk-sdk.\n${changelogEdit}---\n\n${changelog}`,
  );

  return [
    starlight({
      title: `ScubaTalk SDK ${sdkLabel}`,
      description: "Docs for scubatalk-sdk, the unofficial TypeScript SDK for ScubaBoard.",
      logo: { src: "./src/assets/brand/scubatalk-symbol.svg" },
      favicon: "/favicon.svg",
      // Starlight sets twitter:card to summary_large_image but has no image of its own.
      head: ["og:image", "twitter:image"].map((name) => ({
        tag: "meta",
        attrs: { [name.startsWith("og:") ? "property" : "name"]: name, content: `${site.url}/og-image-1200x630.png` },
      })),
      // The site's own 404 page stays in charge.
      disable404Route: true,
      social:
        launch.sdkPublic || launch.reposPublic
          ? [
              { icon: "github", label: "GitHub", href: site.repos.client },
              { icon: "npm", label: "npm", href: "https://www.npmjs.com/package/scubatalk-sdk" },
            ]
          : [],
      customCss: ["@fontsource-variable/inter", "@fontsource/plus-jakarta-sans/800.css", "./src/styles/starlight.css"],
      sidebar: [
        { label: "Introduction", slug: "sdk" },
        { label: "Guides", items: [{ autogenerate: { directory: "sdk/guides" } }] },
        typeDocSidebarGroup,
        { label: "Changelog", slug: "sdk/changelog" },
      ],
      plugins: [
        starlightTypeDoc({
          entryPoints: [`${lib}/src/index.ts`, `${lib}/src/testing.ts`],
          tsconfig: `${lib}/tsconfig.build.json`,
          output: "sdk/api",
          sidebar: { label: "API reference", collapsed: true },
          typeDoc: {
            // The submodule has no node_modules, so node-html-parser's types can't resolve.
            skipErrorChecking: true,
            excludeInternal: true,
            excludePrivate: true,
            // Show the fields of inline option and return types ("WriteOptions & object" otherwise).
            expandObjects: true,
            // "Defined in: client.ts:229" (basePath also sets the module names: index, testing), linked to the library commit the submodule pins once public.
            basePath: `${lib}/src`,
            ...((launch.sdkPublic || launch.reposPublic) && {
              disableGit: true,
              gitRevision: sdkRevision,
              sourceLinkTemplate: `${site.repos.client}/blob/{gitRevision}/src/{path}#L{line}`,
            }),
          },
        }),
      ],
    }),
    {
      name: "sdk-docs",
      hooks: {
        // Runs after starlight-typedoc generated the pages.
        "astro:config:setup": () => {
          // Its root README links to per-module pages it doesn't write (no `readme` set); the sidebar covers it.
          rmSync(`${out}/api/README.md`, { force: true });
          // Its links end in "/" and the site's URLs never do.
          for (const file of readdirSync(`${out}/api`, { recursive: true, encoding: "utf8" })) {
            if (!file.endsWith(".md")) continue;
            const path = `${out}/api/${file}`;
            writeFileSync(path, readFileSync(path, "utf8").replace(/\]\((\/sdk\/[^)\s]*?)\/(#[^)\s]*)?\)/g, "]($1$2)"));
          }
        },
        // The site's CSP allows no inline scripts. Starlight needs a few (theme, sidebar state), its
        // markup sets CSS variables in style="" attributes, its CSS uses data: SVG icons, and Pagefind runs WASM. Give /sdk its own
        // CSP with the exact script hashes of this build, appended to dist/_headers.
        "astro:build:done": ({ dir }) => {
          const hashes = new Set();
          const html = (d) => readdirSync(d, { recursive: true, encoding: "utf8" }).map((f) => `${d}/${f}`);
          for (const file of [...html(new URL("sdk", dir).pathname), new URL("sdk.html", dir).pathname]) {
            if (!file.endsWith(".html")) continue;
            // With build.format "preserve", Starlight's canonical and og:url end in ".html", which Cloudflare redirects.
            const page = readFileSync(file, "utf8").replace(/(https:\/\/scubatalk\.app\/sdk[^"]*?)\.html"/g, '$1"');
            writeFileSync(file, page);
            for (const [, attrs, body] of page.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
              if (!/\bsrc=|application\/ld\+json/.test(attrs))
                hashes.add(`'sha256-${createHash("sha256").update(body).digest("base64")}'`);
            }
          }
          const csp = [
            "default-src 'none'",
            `script-src 'self' 'wasm-unsafe-eval' ${[...hashes].join(" ")}`,
            "style-src 'self'",
            "style-src-attr 'unsafe-inline'",
            "img-src 'self' data:",
            "font-src 'self'",
            "manifest-src 'self'",
            "connect-src 'self'",
            "base-uri 'none'",
            "form-action 'none'",
            "frame-ancestors 'none'",
            "upgrade-insecure-requests",
          ].join("; ");
          const rule = (path) => `\n${path}\n  ! Content-Security-Policy\n  Content-Security-Policy: ${csp}\n`;
          // The search worker gets the CSP of its own response, so it needs 'wasm-unsafe-eval' too.
          appendFileSync(new URL("_headers", dir), rule("/sdk") + rule("/sdk/*") + rule("/pagefind/*"));
        },
      },
    },
  ];
}
