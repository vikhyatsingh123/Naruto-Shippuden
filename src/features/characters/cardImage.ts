import type { Character } from "../../data/characters";
import { profileOf, tierOf, totalOf } from "../../data/groups";
import { statLabels } from "../../data/profiles";

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

// Draws a trading card for the character and downloads it as a PNG.
export async function downloadCard(c: Character) {
  await document.fonts.ready;
  const info = profileOf(c);
  const stats = info.stats ?? [];
  const side = c.side === "villain" ? "#c4262e" : "#e8590c";
  const W = 900;
  const H = 1260;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0d0c0a";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(237,228,211,0.18)";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // portrait window
  const px = 48, py = 48, pw = W - 96, ph = 780;
  ctx.fillStyle = "#1f1c17";
  ctx.fillRect(px, py, pw, ph);
  if (c.image) {
    try {
      const img = await load(c.image);
      const scale = Math.max(pw / img.width, ph / img.height);
      const sw = pw / scale;
      const sh = ph / scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.clip();
      ctx.drawImage(img, (img.width - sw) / 2, 0, sw, sh, px, py, pw, ph);
      ctx.restore();
    } catch {
      /* the card still renders without the picture */
    }
  }

  // tier badge
  if (stats.length) {
    ctx.fillStyle = side;
    ctx.fillRect(px, py, 110, 110);
    ctx.fillStyle = "#0d0c0a";
    ctx.font = "700 84px 'Barlow Condensed', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(tierOf(totalOf(c)), px + 55, py + 85);
  }

  // side bar
  ctx.fillStyle = side;
  ctx.fillRect(px, py + ph, pw, 8);

  // name
  ctx.textAlign = "left";
  ctx.fillStyle = "#ede4d3";
  let size = 96;
  ctx.font = `700 ${size}px 'Barlow Condensed', sans-serif`;
  while (ctx.measureText(c.name.toUpperCase()).width > pw - 160 && size > 48) {
    size -= 4;
    ctx.font = `700 ${size}px 'Barlow Condensed', sans-serif`;
  }
  ctx.fillText(c.name.toUpperCase(), px, py + ph + 100);

  ctx.fillStyle = "#8a8478";
  ctx.font = "600 26px 'Barlow Condensed', sans-serif";
  ctx.letterSpacing = "5px";
  ctx.fillText((info.title ?? (c.side === "hero" ? "Hero" : "Villain")).toUpperCase(), px, py + ph + 146);
  ctx.letterSpacing = "0px";

  if (stats.length) {
    ctx.textAlign = "right";
    ctx.fillStyle = "#ede4d3";
    ctx.font = "700 88px 'Barlow Condensed', sans-serif";
    ctx.fillText(totalOf(c).toFixed(1), px + pw, py + ph + 100);
    ctx.textAlign = "left";

    statLabels.forEach((label, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = px + col * (pw / 2 + 10);
      const y = py + ph + 200 + row * 40;
      ctx.fillStyle = "#8a8478";
      ctx.font = "600 20px 'Barlow Condensed', sans-serif";
      ctx.letterSpacing = "3px";
      ctx.fillText(label.slice(0, 3).toUpperCase(), x, y);
      ctx.letterSpacing = "0px";
      ctx.fillStyle = "rgba(237,228,211,0.14)";
      ctx.fillRect(x + 70, y - 14, pw / 2 - 100, 8);
      ctx.fillStyle = side;
      ctx.fillRect(x + 70, y - 14, ((pw / 2 - 100) * stats[i]) / 5, 8);
    });
  }

  ctx.fillStyle = "#8a8478";
  ctx.font = "600 18px 'Barlow Condensed', sans-serif";
  ctx.letterSpacing = "4px";
  ctx.textAlign = "center";
  ctx.fillText(`NARUTO SHIPPUDEN ARCHIVE · FILE ${String(c.number).padStart(3, "0")}`, W / 2, H - 52);

  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${c.slug}-card.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
