export const axes = ["Drive", "Mind", "Heart", "Edge", "Energy", "Discipline"] as const;
export type Axis = (typeof axes)[number];
export type Traits = Record<Axis, number>;

// Each option pulls the listed axes toward a value from 1 to 5.
export type Option = { text: string; pull: Partial<Traits> };
export type Question = { prompt: string; options: Option[] };

export const questions: Question[] = [
  {
    prompt: "The plan falls apart halfway through the mission. You…",
    options: [
      { text: "Improvise loudly and trust your gut", pull: { Energy: 5, Mind: 2, Drive: 4 } },
      { text: "Stop, recalculate and rebuild the plan", pull: { Mind: 5, Discipline: 4, Energy: 2 } },
      { text: "Cover your teammates first, think later", pull: { Heart: 5, Drive: 3 } },
      { text: "Finish it your way, whatever it costs", pull: { Edge: 5, Drive: 5, Heart: 2 } },
    ],
  },
  {
    prompt: "How do you train?",
    options: [
      { text: "Until I collapse, then once more", pull: { Drive: 5, Discipline: 5, Mind: 1 } },
      { text: "I study the opponent first", pull: { Mind: 5, Discipline: 4 } },
      { text: "With friends, it's more fun", pull: { Heart: 5, Energy: 4, Discipline: 2 } },
      { text: "Alone, late at night", pull: { Edge: 4, Energy: 1, Drive: 4 } },
    ],
  },
  {
    prompt: "Pick a dream.",
    options: [
      { text: "Lead the whole village", pull: { Drive: 5, Heart: 4 } },
      { text: "A quiet life with clouds to watch", pull: { Drive: 2, Energy: 1, Mind: 4 } },
      { text: "Be strong enough that nobody can hurt the people I love", pull: { Heart: 5, Drive: 4 } },
      { text: "Prove everyone wrong", pull: { Edge: 4, Drive: 5, Energy: 3 } },
    ],
  },
  {
    prompt: "What do people say about you?",
    options: [
      { text: "You're too loud", pull: { Energy: 5, Discipline: 2 } },
      { text: "You're too serious", pull: { Energy: 1, Discipline: 5 } },
      { text: "You're too kind for your own good", pull: { Heart: 5, Edge: 1 } },
      { text: "You're intimidating", pull: { Edge: 5, Heart: 2 } },
    ],
  },
  {
    prompt: "A rival shows up. You…",
    options: [
      { text: "Challenge them on the spot", pull: { Drive: 5, Energy: 5, Mind: 2 } },
      { text: "Befriend them. Eventually.", pull: { Heart: 5, Edge: 1 } },
      { text: "Study them from the shadows", pull: { Mind: 5, Edge: 3, Energy: 1 } },
      { text: "Ignore them and keep getting stronger", pull: { Discipline: 5, Drive: 4, Energy: 2 } },
    ],
  },
  {
    prompt: "A free afternoon. You choose…",
    options: [
      { text: "Ramen with everyone", pull: { Energy: 5, Heart: 4, Discipline: 1 } },
      { text: "Reading or meditating", pull: { Mind: 4, Energy: 1, Discipline: 5 } },
      { text: "Pranking someone", pull: { Edge: 3, Energy: 5, Discipline: 1, Mind: 3 } },
      { text: "Scouting the area for threats", pull: { Discipline: 4, Mind: 4, Edge: 3 } },
    ],
  },
  {
    prompt: "Which flaw is yours?",
    options: [
      { text: "Reckless", pull: { Mind: 1, Discipline: 1, Drive: 5 } },
      { text: "Cold", pull: { Heart: 2, Edge: 4 } },
      { text: "Lazy", pull: { Drive: 2, Discipline: 2, Mind: 4 } },
      { text: "Holds grudges", pull: { Edge: 5, Heart: 2, Drive: 4 } },
    ],
  },
  {
    prompt: "Pick a motto.",
    options: [
      { text: "Never give up", pull: { Drive: 5, Heart: 4 } },
      { text: "Plan for everything", pull: { Mind: 5, Discipline: 5 } },
      { text: "Protect what matters", pull: { Heart: 5 } },
      { text: "Power decides", pull: { Edge: 5, Drive: 5, Heart: 1 } },
    ],
  },
];

export const foods = [
  { key: "ramen", label: "Ramen", likes: ["naruto-uzumaki"] },
  { key: "bbq", label: "Barbecue", likes: ["choji-akimichi"] },
  { key: "dango", label: "Dango", likes: ["itachi-uchiha", "anko-mitarashi"] },
  { key: "tomato", label: "Tomatoes", likes: ["sasuke-uchiha"] },
  { key: "curry", label: "Curry", likes: ["might-guy", "rock-lee"] },
  { key: "fish", label: "Grilled fish", likes: ["kakashi-hatake"] },
  { key: "zenzai", label: "Sweet red bean soup", likes: ["hinata-hyuga"] },
] as const;

export type FoodKey = (typeof foods)[number]["key"];

// Our own read on each character, 1 to 5, in the order of `axes`.
export const candidates: Record<string, [number, number, number, number, number, number]> = {
  "naruto-uzumaki": [5, 2, 5, 2, 5, 2],
  "sasuke-uchiha": [5, 4, 2, 5, 2, 4],
  "kakashi-hatake": [3, 5, 4, 3, 2, 4],
  "itachi-uchiha": [4, 5, 5, 4, 1, 5],
  "hinata-hyuga": [4, 3, 5, 1, 2, 4],
  "shikamaru-nara": [2, 5, 4, 1, 1, 3],
  gaara: [4, 4, 4, 4, 1, 4],
  "rock-lee": [5, 1, 5, 1, 5, 5],
  "might-guy": [5, 2, 5, 1, 5, 5],
  "neji-hyuga": [4, 5, 3, 3, 2, 5],
  tsunade: [4, 4, 5, 2, 4, 3],
  orochimaru: [5, 5, 1, 5, 2, 4],
  "minato-namikaze": [4, 5, 5, 1, 3, 5],
  "kushina-uzumaki": [4, 3, 5, 3, 5, 2],
  "madara-uchiha": [5, 5, 1, 5, 3, 4],
  "obito-uchiha": [4, 3, 3, 5, 2, 2],
  "killer-bee": [4, 2, 4, 2, 5, 2],
  "choji-akimichi": [3, 3, 5, 1, 3, 3],
  "ino-yamanaka": [3, 3, 4, 2, 5, 3],
  "kiba-inuzuka": [3, 2, 4, 3, 5, 2],
  "shino-aburame": [3, 5, 3, 2, 1, 5],
  tenten: [3, 4, 3, 1, 3, 5],
  temari: [3, 4, 3, 3, 4, 4],
  kankuro: [3, 3, 4, 3, 3, 3],
  konan: [4, 5, 4, 3, 1, 5],
  pain: [5, 5, 2, 5, 1, 4],
  "hashirama-senju": [5, 3, 5, 1, 4, 3],
  "tobirama-senju": [4, 5, 3, 3, 1, 5],
  "iruka-umino": [3, 3, 5, 1, 3, 5],
  "kisame-hoshigaki": [3, 3, 2, 5, 3, 3],
  deidara: [4, 3, 1, 5, 5, 2],
  "sai-yamanaka": [3, 4, 3, 2, 1, 4],
  "sarada-uchiha": [4, 4, 4, 2, 3, 4],
  "boruto-uzumaki": [4, 3, 4, 3, 4, 2],
  "konohamaru-sarutobi": [4, 2, 4, 2, 5, 3],
  zabuza: [4, 4, 2, 5, 2, 4],
  haku: [3, 4, 5, 2, 1, 4],
  yamato: [3, 4, 4, 2, 2, 5],
  "anko-mitarashi": [3, 3, 3, 4, 5, 2],
  shizune: [3, 4, 5, 1, 3, 5],
};

export const natures = ["Fire", "Wind", "Lightning", "Earth", "Water"] as const;
export type Nature = (typeof natures)[number];

export const natureKanji: Record<Nature, string> = { Fire: "火", Wind: "風", Lightning: "雷", Earth: "土", Water: "水" };
