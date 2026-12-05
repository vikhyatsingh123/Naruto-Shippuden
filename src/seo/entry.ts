// Entry for the build-time SEO bundle. See scripts/prerender.mjs.
import { characters } from "../data/characters";
import { buildData, buildLlms, buildLlmsFull, buildPages } from "./pages";

export function buildSite(base: string) {
  return {
    pages: buildPages(base),
    llms: buildLlms(base),
    llmsFull: buildLlmsFull(base),
    data: buildData(base),
    characters: characters.map((c) => ({ slug: c.slug, name: c.name, image: c.image })),
  };
}
