export type GameKind = "Personality" | "Memory" | "Trivia" | "Reflexes" | "Arcade";

export type GameInfo = {
  slug: string;
  title: string;
  kana: string;
  kanji: string;
  kind: GameKind;
  blurb: string;
  time: string;
  status: "live" | "soon";
  /** localStorage score keys, see useBest. The hub shows the highest. */
  bests?: string[];
};

// Add a game here and give it a lazy route in router.tsx.
export const games: GameInfo[] = [
  { slug: "quiz", title: "Which Shinobi Are You?", kana: "あなたは誰", kanji: "鏡", kind: "Personality", blurb: "Tell us a little about yourself, answer eight questions, and find out which character you are closest to.", time: "3 min", status: "live" },
  { slug: "seals", bests: ["seals"], title: "Hand Seal Memory", kana: "印", kanji: "印", kind: "Memory", blurb: "Watch the hand seals light up, then repeat them in order. One slip and the jutsu fizzles.", time: "2 min", status: "live" },
  { slug: "guess", bests: ["guess"], title: "Who's That Shinobi?", kana: "影", kanji: "影", kind: "Trivia", blurb: "Five hints, one name, no Sharingan allowed. The fewer hints you need, the more you score. Eight rounds.", time: "5 min", status: "live" },
  { slug: "kunai", bests: ["kunai"], title: "Kunai Toss", kana: "苦無", kanji: "的", kind: "Reflexes", blurb: "Ten kunai, one moving target. Aim fast, and aim true, because the target keeps getting quicker.", time: "1 min", status: "live" },
  { slug: "showdown", bests: ["showdown"], title: "Power Showdown", kana: "力比べ", kanji: "力", kind: "Trivia", blurb: "Two shinobi, one question: does the challenger out-rate the champion? Build the longest streak you can.", time: "3 min", status: "live" },
  { slug: "match", bests: ["match-6", "match-8", "match-10"], title: "Memory Match", kana: "札合わせ", kanji: "札", kind: "Memory", blurb: "Flip the cards and find every matching pair of portraits, in as few moves as you can.", time: "3 min", status: "live" },
  { slug: "trivia", bests: ["trivia"], title: "Shinobi Trivia", kana: "忍者問答", kanji: "問", kind: "Trivia", blurb: "Ten questions built from the archive: villages, clans, teachers and techniques. Fifteen seconds each.", time: "4 min", status: "live" },
  { slug: "ramen", bests: ["ramen"], title: "Ramen Rush", kana: "一楽", kanji: "麺", kind: "Arcade", blurb: "Catch the toppings for Teuchi, dodge the paper bombs, and keep your combo alive for forty seconds.", time: "1 min", status: "live" },
  { slug: "clones", bests: ["clones"], title: "Shadow Clone Shuffle", kana: "分身", kanji: "分", kind: "Memory", blurb: "One of the clones is real. Follow it while they swap places, then point it out.", time: "3 min", status: "live" },
];
