import { sdkDocs } from "./site.config";

// Starlight's docs collection exists only when the SDK docs are built (see astro.config.mjs).
async function docsCollections() {
  const { defineCollection } = await import("astro:content");
  const { docsLoader } = await import("@astrojs/starlight/loaders");
  const { docsSchema } = await import("@astrojs/starlight/schema");
  return { docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }) };
}

export const collections = sdkDocs ? await docsCollections() : {};
