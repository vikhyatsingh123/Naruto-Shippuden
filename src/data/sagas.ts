export type Part = "Origins" | "Part I" | "Shippuden" | "Next generation";

export type Saga = {
  id: string;
  part: Part;
  title: string;
  kanji: string;
  blurb: string;
  story: string;
  // Names that match a character file become links.
  people: string[];
  where: string;
  threat: string;
  moments: string[];
  changed: string;
  /** Ids from teams.ts */
  teams: string[];
};

export const parts: Part[] = ["Origins", "Part I", "Shippuden", "Next generation"];

const base: Omit<Saga, "where" | "threat" | "moments" | "changed" | "teams">[] = [
  {
    id: "sage",
    part: "Origins",
    title: "The Age of the Sage",
    kanji: "始",
    blurb: "Where chakra, the beasts and the feud between brothers began.",
    story: "Kaguya Ōtsutsuki eats the fruit of the God Tree and becomes the first to wield chakra. Her sons Hagoromo and Hamura seal her away, and Hagoromo splits the Ten-Tails into nine beasts. The rivalry between his sons, Indra and Asura, repeats itself for a thousand years.",
    people: ["Kaguya Otsutsuki", "Hagoromo Otsutsuki", "Hamura Otsutsuki", "Indra Otsutsuki", "Asura", "Ten-Tails"],
  },
  {
    id: "waves",
    part: "Part I",
    title: "Land of Waves",
    kanji: "波",
    blurb: "A C-rank escort that stops being one.",
    story: "Team 7's first real mission is to guard a bridge builder. Along the way they meet Zabuza, the Demon of the Hidden Mist, and his apprentice Haku. It is where Sasuke first unlocks the Sharingan and where Naruto learns what it means to protect someone.",
    people: ["Naruto Uzumaki", "Sasuke Uchiha", "Kakashi Hatake", "Zabuza", "Haku", "Tazuna", "Inari", "The Demon Brothers"],
  },
  {
    id: "chunin",
    part: "Part I",
    title: "Chūnin Exams",
    kanji: "試",
    blurb: "A tournament that ends in an invasion.",
    story: "Genin from every village gather in Konoha to be tested in the Forest of Death and in one-on-one matches. Orochimaru is hiding among the examinees, and the finals are used as cover for an attack on the village. The Third Hokage does not survive it.",
    people: ["Naruto Uzumaki", "Sasuke Uchiha", "Rock Lee", "Neji Hyuga", "Shikamaru Nara", "Gaara", "Temari", "Kankuro", "Orochimaru", "Kabuto Yakushi", "Hayate Gekko"],
  },
  {
    id: "tsunade",
    part: "Part I",
    title: "Search for Tsunade",
    kanji: "探",
    blurb: "Finding a Hokage who does not want the job.",
    story: "With the Hokage gone, Jiraiya and Naruto set out to bring back Tsunade, the legendary medic and one of the Sannin. Orochimaru and Kabuto arrive with their own offer. Naruto's Rasengan, and his promise to her, settle it.",
    people: ["Jiraiya", "Tsunade", "Naruto Uzumaki", "Shizune", "Orochimaru", "Kabuto Yakushi", "Tonton", "Katsuyu"],
  },
  {
    id: "retrieval",
    part: "Part I",
    title: "Sasuke Retrieval",
    kanji: "奪",
    blurb: "The Sound Four, and a fight at the Valley of the End.",
    story: "Sasuke leaves the village for Orochimaru's power. A hastily formed team goes after him and runs into the Sound Four and their leader Kimimaro. It ends with Naruto and Sasuke fighting at the Valley of the End, and Sasuke walking away anyway.",
    people: ["Sasuke Uchiha", "Naruto Uzumaki", "Shikamaru Nara", "Choji Akimichi", "Kiba Inuzuka", "Akamaru", "Neji Hyuga", "Rock Lee", "Gaara", "Kimimaro", "Sakon and Ukon", "Tayuya", "Kidomaru", "Jirobo"],
  },
  {
    id: "kazekage",
    part: "Shippuden",
    title: "Kazekage Rescue",
    kanji: "救",
    blurb: "Akatsuki's first move on the nine beasts.",
    story: "Two and a half years later Naruto is back, and Akatsuki is hunting jinchūriki. Deidara and Sasori take Gaara from Sunagakure. Kakashi's team and Sand's elders race to bring him back, at a cost.",
    people: ["Naruto Uzumaki", "Kakashi Hatake", "Gaara", "Kankuro", "Deidara", "Temari", "Baki", "Matsuri"],
  },
  {
    id: "asuma",
    part: "Shippuden",
    title: "Hidan and Kakuzu",
    kanji: "討",
    blurb: "An immortal, a treasurer, and a death in Team 10.",
    story: "Two Akatsuki members who cannot be killed the usual way attack the Fire Temple. Asuma is lost in the fight. Shikamaru spends the rest of the arc working out how to take down an immortal.",
    people: ["Asuma Sarutobi", "Shikamaru Nara", "Choji Akimichi", "Ino Yamanaka", "Kakashi Hatake", "Naruto Uzumaki", "Hidan", "Kakuzu", "Bansai", "Chiriku"],
  },
  {
    id: "itachi",
    part: "Shippuden",
    title: "Itachi's Truth",
    kanji: "真",
    blurb: "Sasuke finally gets his answer.",
    story: "Sasuke leaves Orochimaru and gathers his own team, Hebi, later Taka. He finds Itachi and gets the revenge he trained for, and then learns what the Uchiha clan's night really was.",
    people: ["Sasuke Uchiha", "Itachi Uchiha", "Kisame Hoshigaki", "Orochimaru", "Kabuto Yakushi", "Suigetsu", "Karin", "Jugo", "Shisui Uchiha", "Danzo Shimura"],
  },
  {
    id: "pain",
    part: "Shippuden",
    title: "Pain's Assault",
    kanji: "痛",
    blurb: "A village flattened, and a speech about peace.",
    story: "Jiraiya goes to Amegakure to learn who Pain is and does not return. Pain then arrives at Konoha with six bodies and a single demand. Naruto, newly trained in Sage Mode, has to face the man his teacher died against.",
    people: ["Jiraiya", "Pain", "Nagato Uzumaki", "Konan", "Naruto Uzumaki", "Hinata Hyuga", "Tsunade", "Kakashi Hatake", "Fukusaku", "Gamabunta", "Asura Path of Pain"],
  },
  {
    id: "kage",
    part: "Shippuden",
    title: "Five Kage Summit",
    kanji: "会",
    blurb: "Every nation's leader in one room.",
    story: "The five great nations meet to decide how to deal with Sasuke and Akatsuki. Sasuke crashes the summit in search of Danzō, and the masked man turns up with an announcement that changes everything: the world will be asked to fight a war.",
    people: ["Tsunade", "Gaara", "Mei Terumi", "Onoki", "Third Raikage", "Danzo Shimura", "Sasuke Uchiha", "Killer Bee", "Obito Uchiha"],
  },
  {
    id: "war",
    part: "Shippuden",
    title: "Fourth Great Ninja War",
    kanji: "戦",
    blurb: "Five nations, one banner, a resurrected army.",
    story: "The alliance stands against Obito and a revived Madara, who has raised the dead with Edo Tensei. The real enemy proves to be older than both of them. It is the largest battle the series has, and it ends with Naruto and Sasuke fighting side by side.",
    people: ["Naruto Uzumaki", "Sasuke Uchiha", "Kakashi Hatake", "Obito Uchiha", "Madara Uchiha", "Black Zetsu", "Kaguya Otsutsuki", "Hashirama Senju", "Tobirama Senju", "Minato Namikaze", "Might Guy", "Killer Bee", "Gaara", "Onoki", "Mei Terumi", "Third Raikage"],
  },
  {
    id: "last",
    part: "Next generation",
    title: "The Last",
    kanji: "月",
    blurb: "A moon, a threat, and a long-delayed answer.",
    story: "Two years after the war, Hanabi is kidnapped and the moon starts falling. Naruto and his friends travel to the moon to stop Toneri Ōtsutsuki. It is also where Naruto, finally, tells Hinata how he feels.",
    people: ["Naruto Uzumaki", "Hinata Hyuga", "Hanabi Hyuga", "Toneri Ōtsutsuki", "Sakura Haruno", "Shikamaru Nara", "Kakashi Hatake"],
  },
  {
    id: "boruto",
    part: "Next generation",
    title: "Boruto",
    kanji: "次",
    blurb: "Peace has a price, and a new generation to pay it.",
    story: "Naruto is Hokage and rarely home. His son Boruto, Sarada and Mitsuki form a new Team 7 under Konohamaru. The old problems, the Ōtsutsuki and the struggle to be understood by a famous parent, come back in new shapes.",
    people: ["Boruto Uzumaki", "Sarada Uchiha", "Mitsuki", "Konohamaru Sarutobi", "Shikadai Nara", "Himawari Uzumaki", "Naruto Uzumaki", "Sasuke Uchiha", "Hinata Hyuga", "Sumire Kakei"],
  },
  {
    id: "kara",
    part: "Next generation",
    title: "Kara",
    kanji: "殻",
    blurb: "An organization built for an Ōtsutsuki.",
    story: "Kara is a group of cyborg-like Inners serving Isshiki Ōtsutsuki. Their search for a vessel brings them to Kawaki, and later to Konoha itself. Amado, Code, Daemon and Eida all have their own reasons to be there.",
    people: ["Kawaki Uzumaki", "Code", "Daemon", "Eida", "Amado", "Boruto Uzumaki", "Naruto Uzumaki", "Sasuke Uchiha", "Sarada Uchiha"],
  },
];

const details: Record<string, Pick<Saga, "where" | "threat" | "moments" | "changed" | "teams">> = {
  sage: {
    where: "The land that would become the Elemental Nations",
    threat: "Kaguya, then the Ten-Tails",
    moments: ["Kaguya eats the fruit of the God Tree and gains chakra", "Her sons Hagoromo and Hamura seal her away, and the moon is formed", "The Ten-Tails is split into nine tailed beasts", "Indra and Asura inherit his power and begin the long rivalry"],
    changed: "Chakra, the tailed beasts and the Uchiha and Senju feud all trace back to this moment.",
    teams: ["tailed-beasts"],
  },
  waves: {
    where: "The Land of Waves",
    threat: "Zabuza and Haku, working for the businessman Gatō",
    moments: ["Team 7 finds out that a C-rank job is really far above its pay grade", "Sasuke's Sharingan awakens against Haku's ice mirrors", "Naruto taps into the Nine-Tails' chakra for the first time", "The finished bridge is named after Naruto"],
    changed: "Team 7 stops being three kids and a teacher and starts being a team.",
    teams: ["team-7", "zabuza"],
  },
  chunin: {
    where: "Konoha and the Forest of Death",
    threat: "Orochimaru",
    moments: ["Orochimaru marks Sasuke with the Cursed Seal in the Forest of Death", "Naruto beats Neji in the preliminaries", "Rock Lee opens the gates against Gaara", "Sound and Sand attack Konoha, and the Third Hokage falls facing Orochimaru"],
    changed: "The Third Hokage is dead, and Sasuke now carries a seal that pulls him toward Orochimaru.",
    teams: ["team-7", "team-8", "team-10", "team-guy", "sand-siblings"],
  },
  tsunade: {
    where: "Tanzaku Town and Konoha",
    threat: "Orochimaru and Kabuto",
    moments: ["Jiraiya teaches Naruto the Rasengan", "Tsunade bets her necklace that Naruto cannot learn it in a week", "Orochimaru asks Tsunade to heal his arms, and she refuses", "Katsuyu and Tonton stand beside Tsunade as she takes the hat"],
    changed: "Konoha has a Fifth Hokage, and Naruto has found a teacher in Jiraiya.",
    teams: ["sannin"],
  },
  retrieval: {
    where: "The border of the Land of Fire, then the Valley of the End",
    threat: "The Sound Four and their leader Kimimaro",
    moments: ["Sasuke leaves Konoha for Orochimaru's hideout", "A hastily assembled genin squad fights the Sound Four", "Gaara steps in to stop Kimimaro", "Naruto and Sasuke fight at the Valley of the End"],
    changed: "Sasuke is gone, and Naruto promises to bring him back.",
    teams: ["team-7", "sound-four"],
  },
  kazekage: {
    where: "Sunagakure and a cave in the Land of Wind",
    threat: "Deidara and Sasori of Akatsuki",
    moments: ["Deidara kidnaps Gaara from Sunagakure", "Kankuro and Chiyo face Sasori and his puppets", "Kakashi has to answer Deidara's explosions", "Chiyo gives up her life to bring Gaara back"],
    changed: "Gaara is saved, and Akatsuki becomes the open threat of the series.",
    teams: ["team-7", "sand-siblings", "akatsuki"],
  },
  asuma: {
    where: "The Land of Fire and the Fire Temple",
    threat: "Hidan and Kakuzu of Akatsuki",
    moments: ["Hidan and Kakuzu attack the Fire Temple", "Asuma is lost protecting Team 10", "Naruto finishes the Wind Release Rasenshuriken against Kakuzu", "Shikamaru traps Hidan with Shadow Possession and buries him"],
    changed: "Team 10 loses its teacher, and Shikamaru takes the first step toward becoming a leader.",
    teams: ["team-10", "akatsuki"],
  },
  itachi: {
    where: "Orochimaru's lair and the old Uchiha hideout",
    threat: "Itachi and Kisame, and later Tobi",
    moments: ["Sasuke leaves Orochimaru and gathers his own team", "Sasuke fights Itachi in the Uchiha hideout", "Tobi tells Sasuke the truth about the clan's massacre", "Sasuke sets his sights on Konoha itself"],
    changed: "Sasuke gets his revenge on Itachi, then learns what it was really for.",
    teams: ["taka", "akatsuki"],
  },
  pain: {
    where: "Amegakure and Konoha",
    threat: "Pain and the Six Paths",
    moments: ["Jiraiya dies leaving a message about Pain's bodies", "Pain levels Konoha with Shinra Tensei and Chibaku Tensei", "Hinata confronts Pain to protect Naruto", "Naruto defeats Pain and talks Nagato into undoing the destruction"],
    changed: "The village is rebuilt, Naruto is finally respected, and Nagato revives the dead before he dies.",
    teams: ["akatsuki", "sannin"],
  },
  kage: {
    where: "The Land of Iron",
    threat: "Madara, in the guise of Tobi, and Sasuke",
    moments: ["The five Kage meet to decide what to do about Akatsuki", "Sasuke storms in looking for Danzō", "Danzō falls in his fight with Sasuke", "The summit ends with the Fourth Great Ninja War looming"],
    changed: "The five nations agree to fight together, and Sasuke is marked as an enemy.",
    teams: ["hokage", "raikage"],
  },
  war: {
    where: "The battlefields of the Land of Fire",
    threat: "Obito, Madara, Kaguya and an Edo Tensei army",
    moments: ["The Alliance meets an army of resurrected fighters", "Obito becomes the Ten-Tails' jinchūriki", "Madara is revived and takes the tailed beasts", "Naruto, Sasuke, Sakura and Kakashi face Kaguya together"],
    changed: "Kaguya is sealed, the nations stand together, and Naruto and Sasuke finally fight on the same side.",
    teams: ["hokage", "akatsuki", "tailed-beasts"],
  },
  last: {
    where: "Konoha and the moon",
    threat: "Toneri Ōtsutsuki",
    moments: ["Hanabi is kidnapped", "Naruto's team travels to the moon", "Naruto faces Toneri's Tenseigan", "Naruto finally tells Hinata how he feels"],
    changed: "The moon stops falling, and Naruto and Hinata become a couple.",
    teams: ["team-7"],
  },
  boruto: {
    where: "Konoha",
    threat: "The Ōtsutsuki, and the shadow of a famous father",
    moments: ["Boruto's Chūnin Exam trick is exposed by Naruto", "Momoshiki arrives and Naruto and Sasuke have to work together", "Team Konohamaru forms with Boruto, Sarada and Mitsuki", "Boruto learns what being Hokage's son costs"],
    changed: "A new generation takes its first real steps in a village that has never been safer.",
    teams: ["next-generation"],
  },
  kara: {
    where: "Konoha and the world beyond",
    threat: "Isshiki Ōtsutsuki and Kara",
    moments: ["Kawaki arrives in Konoha under Naruto's protection", "Kara's Inners hunt for a vessel for Isshiki", "Amado turns on Kara and helps Konoha", "The Ōtsutsuki threat becomes personal for Boruto and Kawaki"],
    changed: "The next war is clearly on the way, and it is no longer a story only for the old generation.",
    teams: ["next-generation"],
  },
};

export const sagas: Saga[] = base.map((b) => ({ ...b, ...details[b.id] }));
