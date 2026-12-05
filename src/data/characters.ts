import raw from "./characters.json";

export type Side = "hero" | "villain";

export type Character = {
  slug: string;
  name: string;
  side: Side;
  image: string | null;
  bio: string[];
  number: number;
};

type RawCharacter = Omit<Character, "number" | "side"> & { side: string };

export const characters: Character[] = (raw as RawCharacter[]).map((c, i) => ({
  ...c,
  side: c.side === "villain" ? "villain" : "hero",
  number: i + 1,
}));

const index = new Map(characters.map((c) => [c.slug, c]));

export const getCharacter = (slug: string | undefined) => (slug ? index.get(slug) : undefined);

export const sideColor = (side: Side) => (side === "villain" ? "var(--color-blood)" : "var(--color-leaf)");

export function excerpt(c: Character, max = 150) {
  const text = c.bio.join(" ");
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.]$/, "") + "…";
}

export const initial = (c: Character) => c.name.normalize("NFKD")[0].toUpperCase();

export const formatNumber = (n: number) => String(n).padStart(3, "0");

export const counts = {
  all: characters.length,
  hero: characters.filter((c) => c.side === "hero").length,
  villain: characters.filter((c) => c.side === "villain").length,
};
