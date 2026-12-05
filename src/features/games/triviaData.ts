import { characters, type Character } from "../../data/characters";
import { profileOf } from "../../data/groups";

export type TriviaQuestion = { prompt: string; options: string[]; answer: string; character?: Character; note: string };

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const shuffle = <T,>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const unique = <T,>(list: T[]) => [...new Set(list)];

const profiles = characters.map((c) => ({ c, p: profileOf(c) }));
const villages = unique(profiles.map((x) => x.p.village).filter((v): v is string => Boolean(v)));
const clans = unique(profiles.map((x) => x.p.clan).filter((v): v is string => Boolean(v)));
const allAbilities = unique(profiles.flatMap((x) => x.p.abilities ?? []));
const allNames = characters.map((c) => c.name);
const relationLabels = new Set(["Father", "Mother", "Brother", "Sister", "Husband", "Wife", "Son", "Daughter", "Teacher", "Student", "Partner", "Rival", "Teammate", "Cousin", "Uncle", "Grandfather", "Master"]);

const options = (answer: string, pool: string[]) => {
  const wrong = shuffle(pool.filter((p) => p !== answer));
  return wrong.length >= 3 ? shuffle([answer, ...wrong.slice(0, 3)]) : null;
};

type Maker = () => TriviaQuestion | null;

const makers: Maker[] = [
  () => {
    const { c, p } = pick(profiles.filter((x) => x.p.village && x.c.image));
    const o = options(p.village!, villages);
    return o && { prompt: `Which village does ${c.name} come from?`, options: o, answer: p.village!, character: c, note: `${c.name} is from ${p.village}.` };
  },
  () => {
    const { c, p } = pick(profiles.filter((x) => x.p.clan && x.c.image));
    const o = options(p.clan!, clans);
    return o && { prompt: `Which clan does ${c.name} belong to?`, options: o, answer: p.clan!, character: c, note: `${c.name} belongs to the ${p.clan} clan.` };
  },
  () => {
    const { c, p } = pick(profiles.filter((x) => x.p.title && x.c.image));
    const others = profiles.filter((x) => x.p.title && x.p.title !== p.title).map((x) => x.c.name);
    const o = options(c.name, others);
    return o && { prompt: `Who is known as “${p.title}”?`, options: o, answer: c.name, note: `${c.name}: ${p.title}.` };
  },
  () => {
    const { c, p } = pick(profiles.filter((x) => (x.p.abilities?.length ?? 0) > 1 && x.c.image));
    const answer = pick(p.abilities!);
    const o = options(answer, allAbilities.filter((a) => !p.abilities!.includes(a)).concat(answer));
    return o && { prompt: `Which of these is one of ${c.name}'s techniques?`, options: o, answer, character: c, note: `${c.name} is known for ${p.abilities!.slice(0, 3).join(", ")}.` };
  },
  () => {
    const rows = profiles.flatMap(({ c, p }) => (p.relations ?? []).filter(([label]) => relationLabels.has(label) && c.image).map(([label, name]) => ({ c, label, name })));
    const { c, label, name } = pick(rows);
    const o = options(name, allNames.filter((n) => n !== c.name));
    return o && { prompt: `Who is ${c.name}'s ${label.toLowerCase()}?`, options: o, answer: name, character: c, note: `${name} is ${c.name}'s ${label.toLowerCase()}.` };
  },
];

export function buildQuestions(count = 10): TriviaQuestion[] {
  const out: TriviaQuestion[] = [];
  const used = new Set<string>();
  let guard = 0;
  while (out.length < count && guard++ < 400) {
    const q = pick(makers)();
    if (!q || used.has(q.prompt)) continue;
    used.add(q.prompt);
    out.push(q);
  }
  return out;
}

