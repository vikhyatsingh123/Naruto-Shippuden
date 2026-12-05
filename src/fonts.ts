import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow-condensed/latin-500.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/kalam/latin-700.css";
import { slides } from "./data/slides";

// Yuji Syuku is only used for decorative kanji, so request just those glyphs.
const decorative = "忍木暁文謎無子丑寅卯辰巳午未申酉戌亥火風雷土水鏡印影的遊力札問麺分";
const glyphs = [...new Set(slides.map((s) => s.kana + s.kanji).join("") + decorative)].join("");

const link = document.createElement("link");
link.rel = "stylesheet";
link.href = `https://fonts.googleapis.com/css2?family=Yuji+Syuku&display=swap&text=${encodeURIComponent(glyphs)}`;
document.head.appendChild(link);
