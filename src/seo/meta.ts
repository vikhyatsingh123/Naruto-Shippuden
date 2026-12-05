import { characters, excerpt, type Character } from "../data/characters";
import { games } from "../data/games";
import { profileOf, tierOf, totalOf } from "../data/groups";

export const siteName = "Naruto Shippuden Archive";
export const defaultTitle = "Naruto Shippuden Archive: Characters, Jutsu, Teams & Games";
export const defaultDescription = `A free, fan-made Naruto database with ${characters.length} characters, bios, power ratings, techniques, squads, clans, story arcs and 9 browser games.`;
export const defaultImage = "/og.jpg";

export type Meta = { title: string; description: string; path: string; image?: string; noindex?: boolean };

const clip = (text: string, max: number) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), 40)).replace(/[,;:.\s]+$/, "") + "…";
};

const gameMeta: Record<string, { title: string; description: string }> = {
  quiz: { title: "Which Naruto Character Are You? Free Personality Quiz", description: "Answer eight questions, add your birthday and favourite food, and find out which Naruto character you match, with your chakra nature and ninja rank." },
  seals: { title: "Naruto Hand Seal Memory Game: Repeat the Jutsu Chain", description: "Watch the twelve hand seals light up and repeat the chain from memory. A free Naruto memory game that gets harder every round." },
  guess: { title: "Who's That Shinobi? Naruto Guessing Game", description: "Guess the Naruto character from a silhouette and five hints. A free Naruto trivia game with eight rounds." },
  kunai: { title: "Kunai Toss: Free Naruto Reflex Game", description: "Throw ten kunai at a moving target that speeds up each throw. A quick Naruto aiming game that runs in your browser." },
  showdown: { title: "Naruto Power Showdown: Higher or Lower Game", description: "Does the challenger have a higher power rating than the champion? Build a streak in this Naruto higher-or-lower game." },
  match: { title: "Naruto Memory Match: Card Matching Game", description: "Flip cards and match every pair of Naruto character portraits in as few moves as possible. Three difficulty levels." },
  trivia: { title: "Naruto Trivia Quiz: Test Your Shinobi Knowledge", description: "Ten fresh Naruto questions every game about villages, clans, teachers and jutsu. Fifteen seconds each." },
  ramen: { title: "Ramen Rush: Naruto Ichiraku Catching Game", description: "Catch ramen toppings, dodge paper bombs and keep your combo alive for forty seconds in this free Naruto arcade game." },
  clones: { title: "Shadow Clone Shuffle: Naruto Memory Game", description: "Follow the real Shadow Clone as they swap places, then pick the original. A Naruto focus game that gets faster every round." },
};

export const routeMeta: Record<string, Meta> = {
  "/": { path: "/", title: defaultTitle, description: defaultDescription },
  "/characters": {
    path: "/characters",
    title: "Naruto Characters: Full List, Bios & Power Ratings",
    description: `Browse all ${characters.length} Naruto and Naruto Shippuden characters. Search, filter heroes and villains, sort by power tier, and open a profile with bio, jutsu, clan and squads.`,
  },
  "/teams": {
    path: "/teams",
    title: "Naruto Teams, Clans & Organizations: Team 7, Akatsuki and More",
    description: "Every Naruto squad, clan and organization with full rosters, leaders and a combined power profile: Team 7, Team 8, Team 10, Akatsuki, the Uchiha, Hyuga and more.",
  },
  "/compare": {
    path: "/compare",
    title: "Naruto Character Comparison: Who Would Win?",
    description: "Compare any two Naruto characters side by side: eight power stats, techniques, squads and common ground. Try Naruto vs Sasuke, Itachi vs Kakashi or Hashirama vs Madara.",
  },
  "/jutsu": {
    path: "/jutsu",
    title: "Naruto Jutsu List: Every Technique and Who Uses It",
    description: "A searchable index of Naruto jutsu, dōjutsu, bloodlines and signature skills sorted by type and element, with write-ups and every character who uses each one.",
  },
  "/sagas": {
    path: "/sagas",
    title: "Naruto Story Arcs in Order: From Land of Waves to the War",
    description: "Every major Naruto and Naruto Shippuden arc in order, with where it happened, the threat, the moments that mattered, what changed and who was there.",
  },
  "/game": {
    path: "/game",
    title: "Free Naruto Games: Quiz, Trivia, Memory & Arcade",
    description: "Nine free Naruto browser games: a personality quiz, trivia, guessing, memory, reflex and arcade games built around the characters in the archive.",
  },
  "/about": {
    path: "/about",
    title: "About the Naruto Shippuden Archive: an Open-Source Fan Project",
    description: "A fan-made, open-source Naruto character archive started for Hacktoberfest 2020. Meet the contributors and learn how to add your own character on GitHub.",
  },
  "/contact": {
    path: "/contact",
    title: "Contact the Naruto Shippuden Archive",
    description: "Report a bug, fix a character bio, dispute a power rating or suggest a new character for the Naruto Shippuden Archive.",
  },
  ...Object.fromEntries(
    games.map((g) => [
      `/game/${g.slug}`,
      { path: `/game/${g.slug}`, title: gameMeta[g.slug]?.title ?? g.title, description: gameMeta[g.slug]?.description ?? g.blurb } satisfies Meta,
    ]),
  ),
};

export function characterMeta(c: Character): Meta {
  const info = profileOf(c);
  const lead = [info.title ?? (c.side === "hero" ? "Hero" : "Villain"), info.village].filter(Boolean).join(", ");
  const head = `${c.name} (${lead}). `;
  const tail = info.stats ? ` Power tier ${tierOf(totalOf(c))}, ${totalOf(c).toFixed(1)}/40.` : "";
  // The bio gets whatever room is left, so the rating is never cut off.
  const room = 158 - head.length - tail.length;
  return {
    path: `/characters/${c.slug}`,
    title: `${c.name}: Naruto Character Bio, Jutsu & Power Rating`,
    description: `${head}${clip(excerpt(c, 200), Math.max(room, 40))}${tail}`,
    image: `/og/${c.slug}.jpg`,
  };
}
