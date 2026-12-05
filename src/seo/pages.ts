// Build-time only. Turns the site's data into static HTML bodies, structured data and
// plain-text exports so crawlers and AI agents can read the site without running JavaScript.

import { characters, type Character } from "../data/characters";
import { faq } from "../data/faq";
import { games } from "../data/games";
import { findByName, groups, groupsOf, kindLabel, profileOf, tierOf, totalOf } from "../data/groups";
import { techniques } from "../data/jutsu";
import { statLabels } from "../data/profiles";
import { sagas } from "../data/sagas";
import { similarTo } from "../data/similar";
import { nav, repoUrl } from "../data/site";
import { characterMeta, defaultDescription, routeMeta, siteName, type Meta } from "./meta";

export type Page = { path: string; meta: Meta; jsonLd: object[]; body: string; changefreq: "daily" | "weekly" | "monthly"; priority: number; images?: string[] };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const a = (href: string, text: string) => `<a href="${esc(href)}">${esc(text)}</a>`;
const ul = (items: string[]) => (items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>` : "");
const charLink = (c: Character) => a(`/characters/${c.slug}`, c.name);
const nameLink = (name: string) => {
  const c = findByName(name);
  return c ? charLink(c) : esc(name);
};

const shell = (main: string) =>
  `<div id="seo-shell"><header><a href="/">${esc(siteName)}</a><nav aria-label="Main"><ul>${nav.map((n) => `<li>${a(n.to, n.label)}</li>`).join("")}</ul></nav></header><main>${main}</main><footer><p>${esc(siteName)} is an unofficial fan project. Naruto belongs to Masashi Kishimoto and Shueisha. Source code: ${a(repoUrl, "GitHub")}.</p></footer></div>`;
 
const how: Record<string, string> = {
  quiz: "Enter your name, birthday and favourite food, answer eight scenario questions, and the quiz matches you to one of 40 characters with a match percentage, chakra nature and ninja rank.",
  seals: "Watch the chain of hand seals light up, then repeat it in order by clicking the tiles or using the keyboard. Each round adds one more seal.",
  guess: "A silhouette and five hints are revealed one at a time. Guess the character by name; earlier guesses score more. Eight rounds per game.",
  kunai: "Aim the crosshair and click to throw ten kunai at a moving target. The target speeds up with every throw, and back-to-back good hits earn a streak bonus.",
  showdown: "Two characters appear with a total power rating out of 40. Decide whether the challenger rates higher or lower than the champion and build the longest streak you can.",
  match: "Flip two cards at a time and match every pair of character portraits. Choose from three difficulty levels; fewer moves score higher.",
  trivia: "Ten multiple-choice questions generated from the archive: villages, clans, titles, techniques and relationships. Fifteen seconds per question.",
  ramen: "Move the bowl to catch ramen toppings for points, avoid the paper bombs, and chain catches for a multiplier. The round lasts forty seconds.",
  clones: "One of the Shadow Clones is tagged as the real one. The cards flip and swap places, then you pick the original. Each round adds a clone and more speed.",
};
 
const breadcrumb = (base: string, trail: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: base + path })),
});

const itemList = (name: string, base: string, items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name,
  numberOfItems: items.length,
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: base + it.path })),
});

const webPage = (base: string, m: Meta, type = "WebPage") => ({
  "@context": "https://schema.org",
  "@type": type,
  "@id": base + m.path,
  url: base + m.path,
  name: m.title,
  description: m.description,
  inLanguage: "en",
  isPartOf: { "@id": `${base}/#website` },
});

const sourceCode = {
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: "Naruto Shippuden Archive",
  description: defaultDescription,
  codeRepository: repoUrl,
  programmingLanguage: ["TypeScript", "React"],
  license: "https://opensource.org/licenses/MIT",
  keywords: "naruto, naruto shippuden, anime, character database, jutsu, react, vite, tailwindcss",
};

export function buildPages(base: string): Page[] {
  const pages: Page[] = [];
  const add = (p: Page) => pages.push(p);

  // Home
  const topCharacters = [...characters].filter((c) => profileOf(c).stats).sort((x, y) => totalOf(y) - totalOf(x)).slice(0, 24);
  add({
    path: "/",
    meta: routeMeta["/"],
    changefreq: "weekly",
    priority: 1,
    images: [`${base}/og.jpg`],
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${base}/#website`,
        url: base,
        name: siteName,
        description: defaultDescription,
        inLanguage: "en",
        potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${base}/characters?q={search_term_string}` }, "query-input": "required name=search_term_string" },
      },
      sourceCode,
    ],
    body: shell(
      `<h1>${esc(siteName)}: Naruto characters, jutsu, teams and games</h1>
<p>${esc(defaultDescription)}</p>
<p>The archive covers the heroes and villains of Naruto and Naruto Shippuden, from Naruto Uzumaki, Sasuke Uchiha and Kakashi Hatake to Akatsuki, the tailed beasts and the next generation in Boruto. Every character has a profile with a bio, village, clan, signature techniques, squads, connections and a power rating.</p>
<h2>Explore</h2>${ul([
        `${a("/characters", "Characters")}: search and filter all ${characters.length} files, in grid, list or tier view.`,
        `${a("/teams", "Teams and clans")}: Team 7, Akatsuki, the Uchiha and every other squad and clan.`,
        `${a("/compare", "Versus")}: compare any two characters side by side.`,
        `${a("/jutsu", "Jutsu index")}: every technique and who uses it.`,
        `${a("/sagas", "Story arcs")}: the story in order, arc by arc.`,
        `${a("/game", "Games")}: nine free Naruto browser games.`,
        `${a("/about", "About and contributors")}: how it started and how to add a character.`,
      ])}
<h2>Strongest characters in the archive</h2>${ul(topCharacters.map((c) => `${charLink(c)} (tier ${tierOf(totalOf(c))}, ${totalOf(c).toFixed(1)} of 40)`))}
<h2>Naruto games</h2>${ul(games.map((g) => `${a(`/game/${g.slug}`, g.title)}: ${esc(g.blurb)}`))}
<h2>Open source</h2><p>The site is open source under the MIT license. ${a(repoUrl, "View the repository on GitHub")} to add a character or fix a bio.</p>`,
    ),
  });

  // Characters list
  add({
    path: "/characters",
    meta: routeMeta["/characters"],
    changefreq: "weekly",
    priority: 0.9,
    jsonLd: [webPage(base, routeMeta["/characters"], "CollectionPage"), itemList("Naruto characters", base, characters.map((c) => ({ name: c.name, path: `/characters/${c.slug}` }))), breadcrumb(base, [["Home", "/"], ["Characters", "/characters"]])],
    body: shell(
      `<h1>Naruto characters</h1><p>${esc(routeMeta["/characters"].description)}</p>${ul(
        characters.map((c) => {
          const p = profileOf(c);
          return `${charLink(c)}: ${esc([p.title ?? (c.side === "hero" ? "Hero" : "Villain"), p.village].filter(Boolean).join(", "))}`;
        }),
      )}`,
    ),
  });

  // Character pages
  for (const c of characters) {
    const m = characterMeta(c);
    const p = profileOf(c);
    const stats = p.stats;
    const squads = groupsOf(c).filter((x) => x.group.kind !== "clan");
    const similar = similarTo(c, 4);
    const idx = characters.indexOf(c);
    const prev = characters[(idx - 1 + characters.length) % characters.length];
    const next = characters[(idx + 1) % characters.length];
    const image = c.image ? `${base}${c.image}` : undefined;
    add({
      path: m.path,
      meta: m,
      changefreq: "monthly",
      priority: 0.7,
      images: image ? [image] : undefined,
      jsonLd: [
        {
          ...webPage(base, m),
          primaryImageOfPage: image ? { "@type": "ImageObject", url: `${base}/og/${c.slug}.jpg`, width: 1200, height: 630 } : undefined,
          about: { "@type": "Thing", name: c.name, description: c.bio[0] ?? m.description, image },
          breadcrumb: { "@id": `${base}${m.path}#breadcrumb` },
        },
        { ...breadcrumb(base, [["Home", "/"], ["Characters", "/characters"], [c.name, m.path]]), "@id": `${base}${m.path}#breadcrumb` },
      ],
      body: shell(
        `<nav aria-label="Breadcrumb">${a("/", "Home")} / ${a("/characters", "Characters")} / ${esc(c.name)}</nav>
<article><h1>${esc(c.name)}</h1>
<p>${esc([p.title, p.village, c.side === "hero" ? "Hero" : "Villain"].filter(Boolean).join(" · "))}</p>
${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.name)}, Naruto character" width="360" loading="lazy">` : ""}
${(c.bio.length ? c.bio : ["No biography has been written for this character yet."]).map((t) => `<p>${esc(t)}</p>`).join("")}
<h2>${esc(c.name)} profile</h2>${ul([
          p.village ? `Village: ${esc(p.village)}` : "",
          p.clan ? `Clan: ${esc(p.clan)}` : "",
          `Side: ${c.side === "hero" ? "Hero" : "Villain"}`,
          stats ? `Power tier ${tierOf(totalOf(c))}, ${totalOf(c).toFixed(1)} out of 40` : "",
        ].filter(Boolean))}
${stats ? `<h2>${esc(c.name)} power ratings</h2>${ul(statLabels.map((l, i) => `${l}: ${stats[i]} out of 5`))}` : ""}
${p.abilities ? `<h2>${esc(c.name)} jutsu and abilities</h2>${ul(p.abilities.map((t) => a(`/jutsu?q=${encodeURIComponent(t)}`, t)))}` : ""}
${squads.length ? `<h2>Squads and groups</h2>${ul(squads.map((x) => `${a(`/teams?g=${x.group.id}`, x.group.name)} (${esc(kindLabel[x.group.kind])})`))}` : ""}
${p.relations?.length ? `<h2>Connections</h2>${ul(p.relations.map(([l, n]) => `${esc(l)}: ${nameLink(n)}`))}` : ""}
${similar.length ? `<h2>Characters with similar ratings</h2>${ul(similar.map((s) => charLink(s.character)))}` : ""}
<p>${a(`/compare?a=${c.slug}`, `Compare ${c.name} with another character`)}</p></article>
<nav aria-label="More characters"><p>${a(`/characters/${prev.slug}`, `Previous: ${prev.name}`)} · ${a(`/characters/${next.slug}`, `Next: ${next.name}`)}</p></nav>`,
      ),
    });
  }

  // Teams
  add({
    path: "/teams",
    meta: routeMeta["/teams"],
    changefreq: "monthly",
    priority: 0.8,
    jsonLd: [webPage(base, routeMeta["/teams"], "CollectionPage"), itemList("Naruto teams, clans and organizations", base, groups.map((g) => ({ name: g.name, path: `/teams?g=${g.id}` }))), breadcrumb(base, [["Home", "/"], ["Teams", "/teams"]])],
    body: shell(
      `<h1>Naruto teams, clans and organizations</h1><p>${esc(routeMeta["/teams"].description)}</p>${groups
        .map((g) => `<section><h2>${esc(g.name)}</h2><p>${esc(kindLabel[g.kind])}${g.village ? `, ${esc(g.village)}` : ""}. ${esc(g.blurb)}</p>${ul(g.members.map((m) => `${nameLink(m.name)}${m.role ? ` (${esc(m.role)})` : ""}`))}</section>`)
        .join("")}`,
    ),
  });

  // Compare
  const presets: [string, string][] = [["naruto-uzumaki", "sasuke-uchiha"], ["hashirama-senju", "madara-uchiha"], ["itachi-uchiha", "kakashi-hatake"], ["minato-namikaze", "obito-uchiha"], ["pain", "naruto-uzumaki"], ["tsunade", "orochimaru"], ["might-guy", "madara-uchiha"], ["gaara", "rock-lee"]];
  add({
    path: "/compare",
    meta: routeMeta["/compare"],
    changefreq: "monthly",
    priority: 0.7,
    jsonLd: [webPage(base, routeMeta["/compare"]), breadcrumb(base, [["Home", "/"], ["Versus", "/compare"]])],
    body: shell(
      `<h1>Naruto character comparison</h1><p>${esc(routeMeta["/compare"].description)}</p><h2>Classic matchups</h2>${ul(
        presets.map(([x, y]) => `${a(`/compare?a=${x}&b=${y}`, `${findByName(x.replace(/-/g, " "))?.name ?? x} vs ${findByName(y.replace(/-/g, " "))?.name ?? y}`)}`),
      )}`,
    ),
  });

  // Jutsu
  add({
    path: "/jutsu",
    meta: routeMeta["/jutsu"],
    changefreq: "monthly",
    priority: 0.8,
    jsonLd: [webPage(base, routeMeta["/jutsu"], "CollectionPage"), itemList("Naruto jutsu and techniques", base, techniques.slice(0, 100).map((t) => ({ name: t.name, path: `/jutsu?q=${encodeURIComponent(t.name)}` }))), breadcrumb(base, [["Home", "/"], ["Jutsu", "/jutsu"]])],
    body: shell(
      `<h1>Naruto jutsu list</h1><p>${esc(routeMeta["/jutsu"].description)}</p>${ul(
        techniques.map((t) => `<strong>${esc(t.name)}</strong> (${esc(t.kind)}${t.nature ? `, ${esc(t.nature)}` : ""})${t.desc ? `: ${esc(t.desc)}` : ""} Used by: ${t.users.map(charLink).join(", ")}.`),
      )}`,
    ),
  });

  // Sagas
  add({
    path: "/sagas",
    meta: routeMeta["/sagas"],
    changefreq: "monthly",
    priority: 0.8,
    jsonLd: [webPage(base, routeMeta["/sagas"], "CollectionPage"), itemList("Naruto story arcs in order", base, sagas.map((s) => ({ name: s.title, path: `/sagas?arc=${s.id}` }))), breadcrumb(base, [["Home", "/"], ["Sagas", "/sagas"]])],
    body: shell(
      `<h1>Naruto story arcs in order</h1><p>${esc(routeMeta["/sagas"].description)}</p>${sagas
        .map((s, i) => `<article><h2>${i + 1}. ${esc(s.title)} (${esc(s.part)})</h2><p>${esc(s.story)}</p><p>Where: ${esc(s.where)}. Threat: ${esc(s.threat)}.</p><h3>Moments that mattered</h3>${ul(s.moments.map(esc))}<p>What changed: ${esc(s.changed)}</p><p>Characters: ${s.people.map(nameLink).join(", ")}.</p></article>`)
        .join("")}`,
    ),
  });

  // Games
  add({
    path: "/game",
    meta: routeMeta["/game"],
    changefreq: "monthly",
    priority: 0.8,
    jsonLd: [webPage(base, routeMeta["/game"], "CollectionPage"), itemList("Free Naruto games", base, games.map((g) => ({ name: g.title, path: `/game/${g.slug}` }))), breadcrumb(base, [["Home", "/"], ["Games", "/game"]])],
    body: shell(`<h1>Free Naruto games</h1><p>${esc(routeMeta["/game"].description)}</p>${ul(games.map((g) => `${a(`/game/${g.slug}`, g.title)} (${esc(g.kind)}, about ${esc(g.time)}): ${esc(g.blurb)}`))}`),
  });
  for (const g of games) {
    const m = routeMeta[`/game/${g.slug}`];
    add({
      path: m.path,
      meta: m,
      changefreq: "monthly",
      priority: 0.6,
      jsonLd: [
        { "@context": "https://schema.org", "@type": "WebApplication", name: g.title, url: base + m.path, description: m.description, applicationCategory: "GameApplication", genre: g.kind, operatingSystem: "Any, runs in a web browser", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, isAccessibleForFree: true, inLanguage: "en", isPartOf: { "@id": `${base}/#website` } },
        breadcrumb(base, [["Home", "/"], ["Games", "/game"], [g.title, m.path]]),
      ],
      body: shell(`<h1>${esc(g.title)}</h1><p>${esc(g.blurb)}</p><h2>How to play</h2><p>${esc(how[g.slug] ?? g.blurb)}</p><p>${a("/game", "More Naruto games")}</p>`),
    });
  }

  // About
  add({
    path: "/about",
    meta: routeMeta["/about"],
    changefreq: "monthly",
    priority: 0.6,
    jsonLd: [
      webPage(base, routeMeta["/about"], "AboutPage"),
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, ans]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: ans } })) },
      sourceCode,
      breadcrumb(base, [["Home", "/"], ["About", "/about"]]),
    ],
    body: shell(
      `<h1>About the Naruto Shippuden Archive</h1><p>${esc(routeMeta["/about"].description)}</p><p>The site was started by Vikhyat Singh as a starter repository for Hacktoberfest 2020, to give first-time contributors a friendly place to open a pull request. ${a(repoUrl, "Contribute on GitHub")}.</p><h2>Frequently asked questions</h2>${faq.map(([q, ans]) => `<h3>${esc(q)}</h3><p>${esc(ans)}</p>`).join("")}`,
    ),
  });

  add({
    path: "/contact",
    meta: routeMeta["/contact"],
    changefreq: "monthly",
    priority: 0.3,
    jsonLd: [webPage(base, routeMeta["/contact"], "ContactPage"), breadcrumb(base, [["Home", "/"], ["Contact", "/contact"]])],
    body: shell(`<h1>Contact</h1><p>${esc(routeMeta["/contact"].description)}</p><p>You can also ${a(`${repoUrl}/issues/new`, "open an issue on GitHub")}.</p>`),
  });

  return pages;
}

// --- Plain-text and JSON exports -------------------------------------------------------

export function buildLlms(base: string) {
  const lines = [
    `# ${siteName}`,
    "",
    `> ${defaultDescription}`,
    "",
    "This is an unofficial, open-source fan project. Naruto belongs to Masashi Kishimoto and Shueisha.",
    "",
    "## Main pages",
    ...nav.map((n) => `- [${n.label}](${base}${n.to})${n.hint ? `: ${n.hint}` : ""}`),
    "",
    "## Data for programs and AI agents",
    `- [All characters, JSON](${base}/data/characters.json): name, side, village, clan, title, techniques, squads, ratings, bio.`,
    `- [All techniques, JSON](${base}/data/techniques.json)`,
    `- [Story arcs, JSON](${base}/data/sagas.json)`,
    `- [Full text export](${base}/llms-full.txt)`,
    `- [Sitemap](${base}/sitemap.xml)`,
    "",
    "## Source",
    `- [GitHub repository](${repoUrl}): MIT licensed, built with React, TypeScript, Vite and Tailwind CSS, deployed on Vercel.`,
    "",
    "## Topics covered",
    "Naruto, Naruto Shippuden, Boruto, Naruto characters, Naruto jutsu list, Naruto clans, Akatsuki, Team 7, tailed beasts, Naruto story arcs, Naruto games, Which Naruto character are you quiz, Naruto trivia.",
    "",
  ];
  return lines.join("\n");
}

export function buildLlmsFull(base: string) {
  const out: string[] = [`# ${siteName}: full text`, "", defaultDescription, ""];
  out.push("## Characters", "");
  for (const c of characters) {
    const p = profileOf(c);
    out.push(`### ${c.name}`, `URL: ${base}/characters/${c.slug}`);
    out.push([p.title && `Title: ${p.title}`, p.village && `Village: ${p.village}`, p.clan && `Clan: ${p.clan}`, `Side: ${c.side}`, p.stats && `Power tier ${tierOf(totalOf(c))}, ${totalOf(c).toFixed(1)}/40`].filter(Boolean).join(" | "));
    if (p.abilities?.length) out.push(`Techniques: ${p.abilities.join(", ")}`);
    if (p.relations?.length) out.push(`Connections: ${p.relations.map(([l, n]) => `${l}: ${n}`).join("; ")}`);
    out.push("", ...(c.bio.length ? c.bio : ["No biography yet."]), "");
  }
  out.push("## Squads, clans and organizations", "");
  for (const g of groups) out.push(`### ${g.name} (${kindLabel[g.kind]})`, g.blurb, `Members: ${g.members.map((m) => m.name).join(", ")}`, "");
  out.push("## Story arcs", "");
  sagas.forEach((s, i) => out.push(`### ${i + 1}. ${s.title} (${s.part})`, s.story, `Where: ${s.where}. Threat: ${s.threat}.`, `Moments: ${s.moments.join(" / ")}`, `What changed: ${s.changed}`, `Characters: ${s.people.join(", ")}`, ""));
  out.push("## Techniques", "");
  for (const t of techniques) out.push(`- ${t.name} (${t.kind}${t.nature ? `, ${t.nature}` : ""})${t.desc ? `: ${t.desc}` : ""} Users: ${t.users.map((u) => u.name).join(", ")}`);
  out.push("");
  return out.join("\n");
}

export function buildData(base: string) {
  const characterRows = characters.map((c) => {
    const p = profileOf(c);
    return {
      slug: c.slug,
      name: c.name,
      url: `${base}/characters/${c.slug}`,
      image: c.image ? `${base}${c.image}` : null,
      side: c.side,
      title: p.title ?? null,
      village: p.village ?? null,
      clan: p.clan ?? null,
      tier: p.stats ? tierOf(totalOf(c)) : null,
      powerTotal: p.stats ? Number(totalOf(c).toFixed(1)) : null,
      ratings: p.stats ? Object.fromEntries(statLabels.map((l, i) => [l.toLowerCase(), p.stats![i]])) : null,
      techniques: p.abilities ?? [],
      squads: groupsOf(c).map((x) => x.group.name),
      connections: (p.relations ?? []).map(([label, name]) => ({ relation: label, name })),
      bio: c.bio,
    };
  });
  return {
    characters: characterRows,
    techniques: techniques.map((t) => ({ name: t.name, type: t.kind, element: t.nature ?? null, description: t.desc ?? null, users: t.users.map((u) => u.name) })),
    sagas: sagas.map((s) => ({ id: s.id, title: s.title, part: s.part, summary: s.story, where: s.where, threat: s.threat, moments: s.moments, whatChanged: s.changed, characters: s.people, url: `${base}/sagas?arc=${s.id}` })),
  };
}
