// Runs after `vite build` and the SEO bundle build. It takes the built dist/index.html and writes
// a real HTML file for every route, with its own title, description, canonical URL, structured data
// and readable content, plus sitemap.xml, robots.txt, llms.txt and JSON data exports.
//
// The site URL comes from SITE_URL, or from Vercel's production URL, so canonical links and the
// sitemap are right without any setup once the project is on Vercel.

import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const dist = path.join(root, "dist");

const base = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  "https://naruto-shippuden.vercel.app"
).replace(/\/+$/, "");

const { buildSite } = await import(pathToFileURL(path.join(root, ".seo", "entry.js")).href);
const site = buildSite(base);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const template = await fs.readFile(path.join(dist, "index.html"), "utf8");

if (!template.includes("<!--seo:head-->") || !template.includes("<!--seo:shell-->")) {
  throw new Error("dist/index.html lost its SEO markers. Check that the HTML comments survive the Vite build.");
}

function headFor(page) {
  const m = page.meta;
  const url = base + m.path;
  const image = base + (m.image ?? "/og.jpg");
  const robots = m.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1";
  return [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta name="robots" content="${robots}" />`,
    ...(m.noindex ? [] : [`<link rel="canonical" href="${url}" />`]),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Naruto Shippuden Archive" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    ...(page.jsonLd ?? []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`),
  ].join("\n    ");
}

const render = (page) =>
  template
    .replace(/<!--seo:head-->[\s\S]*?<!--\/seo:head-->/, headFor(page))
    .replace("<!--seo:shell-->", page.body ?? "");

async function write(file, content) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, content);
}

// 1. One HTML file per route.
for (const page of site.pages) {
  const file = page.path === "/" ? path.join(dist, "index.html") : path.join(dist, page.path, "index.html");
  await write(file, render(page));
}

// 2. A real 404 status for unknown URLs. The app still boots and shows its own not-found page.
await write(
  path.join(dist, "404.html"),
  render({ meta: { path: "/404", title: "Page not found · Naruto Shippuden Archive", description: "This page does not exist.", noindex: true }, jsonLd: [], body: "" }),
);

// 3. Sitemap, with images for the character pages.
const today = new Date().toISOString().slice(0, 10);
const urls = site.pages
  .map((p) => {
    const images = (p.images ?? []).map((i) => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`).join("");
    return `  <url><loc>${base}${p.path === "/" ? "/" : p.path}</loc><lastmod>${today}</lastmod><changefreq>${p.changefreq}</changefreq><priority>${p.priority.toFixed(1)}</priority>${images}</url>`;
  })
  .join("\n");
await write(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`,
);

// 4. robots.txt. Search engines and AI crawlers are all welcome.
const bots = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-Web", "Claude-SearchBot", "Claude-User", "anthropic-ai",
  "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot", "Applebot-Extended", "Bingbot", "DuckDuckBot", "DuckAssistBot",
  "CCBot", "cohere-ai", "Meta-ExternalAgent", "Meta-ExternalFetcher", "Amazonbot", "YouBot", "MistralAI-User", "Bytespider",
];
await write(
  path.join(dist, "robots.txt"),
  [
    "User-agent: *",
    "Allow: /",
    "",
    ...bots.flatMap((b) => [`User-agent: ${b}`, "Allow: /", ""]),
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n"),
);

// 5. Text and JSON for AI agents and other programs.
await write(path.join(dist, "llms.txt"), site.llms);
await write(path.join(dist, "llms-full.txt"), site.llmsFull);
await write(path.join(dist, "data", "characters.json"), JSON.stringify(site.data.characters, null, 1));
await write(path.join(dist, "data", "techniques.json"), JSON.stringify(site.data.techniques, null, 1));
await write(path.join(dist, "data", "sagas.json"), JSON.stringify(site.data.sagas, null, 1));

// 6. A 1200x630 social image per character. Falls back to the site card if anything goes wrong.
let sharp = null;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.warn("sharp is not available, character pages will use the default social image.");
}
await fs.mkdir(path.join(dist, "og"), { recursive: true });
const fallback = path.join(dist, "og.jpg");
let made = 0;
for (let i = 0; i < site.characters.length; i += 8) {
  await Promise.all(
    site.characters.slice(i, i + 8).map(async (c) => {
      const out = path.join(dist, "og", `${c.slug}.jpg`);
      try {
        if (!sharp || !c.image) throw new Error("no image");
        const src = path.join(dist, c.image);
        const back = await sharp(src).resize(1200, 630, { fit: "cover", position: "top" }).blur(30).modulate({ brightness: 0.4 }).toBuffer();
        const front = await sharp(src).resize({ height: 540 }).toBuffer();
        const { width } = await sharp(front).metadata();
        const bar = await sharp({ create: { width: 1200, height: 14, channels: 3, background: c.side === "villain" ? "#c4262e" : "#e8590c" } }).png().toBuffer();
        await sharp(back)
          .composite([
            { input: front, left: Math.round((1200 - width) / 2), top: 45 },
            { input: bar, left: 0, top: 616 },
          ])
          .jpeg({ quality: 82, mozjpeg: true })
          .toFile(out);
        made++;
      } catch {
        await fs.copyFile(fallback, out);
      }
    }),
  );
}

console.log(`SEO: ${site.pages.length} pages, sitemap, robots, llms.txt, ${made} social images. Site URL: ${base}`);
