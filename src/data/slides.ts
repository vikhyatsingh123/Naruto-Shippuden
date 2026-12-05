export type Slide = {
  slug: string;
  name: string;
  kana: string;
  kanji: string;
  accent: string;
  bio: string;
  facts: [label: string, value: string][];
  figure?: string;
  /** Set for landscape cut-outs (group shots) so they are sized by width. */
  wide?: boolean;
  /** Close to square (a three-quarter figure), so it is sized by width and kept clear of the thumbnails. */
  square?: boolean;
  background?: string;
};

// To upgrade a slide, drop a transparent PNG/WebP cut-out and a wide background
// into public/images/hero and point `figure` / `background` at them.
export const slides: Slide[] = [
  {
    slug: "naruto-uzumaki",
    name: "Naruto Uzumaki",
    kana: "うずまきナルト",
    kanji: "火",
    accent: "#e8590c",
    bio: "Shunned by his own village for the Nine-Tails sealed inside him, he answered every insult with a louder promise: one day, Hokage. He kept it.",
    facts: [
      ["Village", "Konohagakure"],
      ["Clan", "Uzumaki"],
      ["Nature", "Wind"],
    ],
    figure: "/images/hero/naruto-sage.webp",
    square: true,
    background: "/images/hero/naruto-bg.webp",
  },
  {
    slug: "kakashi-hatake",
    name: "Kakashi Hatake",
    kana: "はたけカカシ",
    kanji: "雷",
    accent: "#4f8fd6",
    bio: "The Copy Ninja. Over a thousand jutsu learned through a borrowed Sharingan, a habit of arriving late, and a team of three he would not let fall apart.",
    facts: [
      ["Village", "Konohagakure"],
      ["Clan", "Hatake"],
      ["Nature", "Lightning"],
    ],
    figure: "/images/hero/kakashi-figure.webp",
  },
  {
    slug: "sasuke-uchiha",
    name: "Sasuke Uchiha",
    kana: "うちはサスケ",
    kanji: "鷹",
    accent: "#6a4fd1",
    bio: "Last of the Uchiha. He left the Leaf to chase his brother and the truth behind the massacre, and came back carrying both.",
    facts: [
      ["Village", "Konohagakure"],
      ["Clan", "Uchiha"],
      ["Nature", "Lightning · Fire"],
    ],
    background: "/images/hero/sasuke-bg.webp",
  },
  {
    slug: "pain",
    name: "Pain",
    kana: "ペイン",
    kanji: "痛",
    accent: "#c4262e",
    bio: "Six bodies, one will. The leader of the Akatsuki believed the world would only learn peace once it had felt real pain, and he flattened Konoha to prove it.",
    facts: [
      ["Village", "Amegakure"],
      ["Affiliation", "Akatsuki"],
      ["Dōjutsu", "Rinnegan"],
    ],
    figure: "/images/hero/pain-figure.webp",
    wide: true,
  },
];
