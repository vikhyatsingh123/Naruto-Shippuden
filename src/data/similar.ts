import { characters, type Character } from "./characters";
import { profileOf } from "./groups";

// The characters whose eight ratings sit closest to this one's.
export function similarTo(c: Character, count = 4) {
  const mine = profileOf(c).stats;
  if (!mine) return [];
  return characters
    .filter((o) => o.slug !== c.slug && o.image && profileOf(o).stats)
    .map((o) => {
      const theirs = profileOf(o).stats!;
      const distance = Math.sqrt(mine.reduce((sum, v, i) => sum + (v - theirs[i]) ** 2, 0));
      return { character: o, match: Math.max(1, Math.round(100 - (distance / 14) * 100)) };
    })
    .sort((a, b) => b.match - a.match)
    .slice(0, count);
}
