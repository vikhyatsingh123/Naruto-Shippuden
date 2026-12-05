import { axes, candidates, foods, natures, type FoodKey, type Nature, type Option, type Traits } from "./data";

export type Profile = { name: string; month: number; day: number; food: FoodKey };

export type Match = { slug: string; percent: number };

export type Outcome = {
  traits: Traits;
  nature: Nature;
  rank: string;
  matches: Match[];
};

// Average the pull of every answer on each axis. Axes nobody touched stay neutral.
export function traitsFrom(answers: Option[]): Traits {
  const out = {} as Traits;
  for (const axis of axes) {
    const values = answers.map((a) => a.pull[axis]).filter((v): v is number => typeof v === "number");
    out[axis] = values.length ? values.reduce((s, v) => s + v, 0) / values.length : 3;
  }
  return out;
}

// Birthday decides the chakra nature. It is deterministic, so the same date always gets the same one.
export const natureFor = (month: number, day: number): Nature => natures[(month * 31 + day) % natures.length];

export function rankFor(traits: Traits) {
  const total = axes.reduce((s, a) => s + traits[a], 0);
  if (total >= 23) return "Kage-level";
  if (total >= 20) return "Jōnin";
  if (total >= 17) return "Chūnin";
  return "Genin";
}

export function match(traits: Traits, food: FoodKey): Match[] {
  const liked = new Set<string>(foods.find((f) => f.key === food)?.likes ?? []);
  return Object.entries(candidates)
    .map(([slug, vector]) => {
      const distance = Math.sqrt(axes.reduce((sum, axis, i) => sum + (traits[axis] - vector[i]) ** 2, 0));
      const bonus = liked.has(slug) ? 4 : 0;
      return { slug, percent: Math.max(35, Math.min(99, Math.round(100 - distance * 10.5 + bonus))) };
    })
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 4);
}

export function outcome(profile: Profile, answers: Option[]): Outcome {
  const traits = traitsFrom(answers);
  return { traits, nature: natureFor(profile.month, profile.day), rank: rankFor(traits), matches: match(traits, profile.food) };
}
