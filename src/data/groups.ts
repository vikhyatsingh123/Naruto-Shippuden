import { characters, type Character } from "./characters";
import { profiles, type Profile } from "./profiles";
import { extraAbilities, stats } from "./ratings";
import { teams, type Team } from "./teams";

export type Group = Omit<Team, "kind"> & { kind: Team["kind"] | "clan" };

const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
const byName = new Map(characters.map((c) => [fold(c.name), c]));

export const findByName = (name: string) => byName.get(fold(name));

export const profileOf = (c: Character): Profile => {
  const base = profiles[c.slug] ?? {};
  return { ...base, abilities: base.abilities ?? extraAbilities[c.slug], stats: base.stats ?? stats[c.slug] };
};

const clans: Group[] = (() => {
  const map = new Map<string, Character[]>();
  for (const c of characters) {
    const clan = profiles[c.slug]?.clan;
    if (clan) map.set(clan, [...(map.get(clan) ?? []), c]);
  }
  return [...map]
    .filter(([, list]) => list.length > 1)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([clan, list]) => ({
      id: `clan-${clan.toLowerCase().replace(/[^a-z]/g, "")}`,
      name: `${clan} clan`,
      kind: "clan" as const,
      blurb: `${list.length} members of the ${clan} bloodline in the files.`,
      members: list.map((c) => ({ name: c.name, role: profiles[c.slug]?.title })),
    }));
})();

export const groups: Group[] = [...teams, ...clans];

export function groupsOf(c: Character) {
  return groups
    .map((g) => ({ group: g, member: g.members.find((m) => fold(m.name) === fold(c.name)) }))
    .filter((x): x is { group: Group; member: Group["members"][number] } => Boolean(x.member));
}

export const kindLabel: Record<Group["kind"], string> = {
  squad: "Squad",
  organization: "Organization",
  group: "Collective",
  clan: "Clan",
};

export const totalOf = (c: Character) => (profileOf(c).stats ?? []).reduce((sum, v) => sum + v, 0);

// S to D, from the total of the eight ratings (out of 40).
export const tierOf = (total: number) => (total >= 34 ? "S" : total >= 29 ? "A" : total >= 23 ? "B" : total >= 17 ? "C" : "D");
