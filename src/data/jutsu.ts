import { characters, type Character } from "./characters";
import { findByName, profileOf } from "./groups";
import { describe, type Kind, type Nature } from "./jutsuInfo";
import { sagas } from "./sagas";

export type Technique = {
  name: string;
  users: Character[];
  kind: Kind;
  nature?: Nature;
  desc?: string;
  /** Other techniques that the same characters tend to have. */
  related: string[];
  /** Arcs in which at least one user appears. */
  arcs: { id: string; title: string }[];
};

// Grouped case-insensitively, so "Sage Mode" and "Sage mode" count as one entry.
const map = new Map<string, { name: string; users: Character[] }>();
for (const c of characters) {
  for (const raw of profileOf(c).abilities ?? []) {
    const name = raw.trim();
    const key = name.toLowerCase();
    const entry = map.get(key) ?? { name, users: [] };
    if (!entry.users.includes(c)) entry.users.push(c);
    map.set(key, entry);
  }
}

const arcSlugs = sagas.map((s) => ({ id: s.id, title: s.title, slugs: new Set(s.people.map((n) => findByName(n)?.slug).filter(Boolean) as string[]) }));

export const techniques: Technique[] = [...map.values()]
  .map((entry) => {
    const together = new Map<string, number>();
    for (const u of entry.users) {
      for (const other of profileOf(u).abilities ?? []) {
        if (other.trim().toLowerCase() === entry.name.toLowerCase()) continue;
        together.set(other.trim(), (together.get(other.trim()) ?? 0) + 1);
      }
    }
    const related = [...together].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 4).map(([n]) => n);
    const arcs = arcSlugs.filter((a) => entry.users.some((u) => a.slugs.has(u.slug))).map(({ id, title }) => ({ id, title }));
    return { ...entry, ...describe(entry.name), related, arcs };
  })
  .sort((a, b) => b.users.length - a.users.length || a.name.localeCompare(b.name));

export const techniqueByName = new Map(techniques.map((t) => [t.name.toLowerCase(), t]));

// The techniques most common among a group of characters, for an arc's page.
export function techniquesAmong(slugs: Set<string>, limit = 6) {
  return techniques
    .map((t) => ({ t, n: t.users.filter((u) => slugs.has(u.slug)).length }))
    .filter((x) => x.n > 0 && x.t.kind !== "Skill & trait")
    .sort((a, b) => b.n - a.n || b.t.users.length - a.t.users.length)
    .slice(0, limit)
    .map((x) => x.t);
}
