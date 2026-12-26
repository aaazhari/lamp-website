import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { picture } from "./games";

/* The picture WhatsApp shows for a LAMP link. A personal link (?for=Company) carries the company's name,
   and ?game=clear-to-land shows that game beside its own gift (pictures: scenes/cards.py). */
const dir = join(process.cwd(), "lib/card");

export const clean = (v: string | null) => {
  const n = (v || "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 22);
  return /^[\p{Script=Latin}0-9 .,&'’+!()]+$/u.test(n) ? n.replace(/\b[a-z]/g, (m) => m.toUpperCase()) : "";
};

export async function card(page: "home" | "play", name: string, slug = "") {
  const [font, bg] = await Promise.all([readFile(join(dir, "poppins-800.woff")), readFile(join(dir, (page === "home" ? "home" : picture(slug)) + ".jpg"))]);
  const lines: [string, string][] =
    page === "home"
      ? name
        ? [["Something", "#fff"], ["here has", "#fff"], [name + "’s", "#FFD98A"], ["name on it.", "#fff"]]
        : [["Something", "#fff"], ["here has", "#fff"], ["your name", "#FFD98A"], ["on it.", "#fff"]]
      : [...(name ? [[name + ",", "#FFD98A"] as [string, string]] : []), [name ? "play" : "Play", "#FFF0D8"], ["the game.", "#FFF0D8"], ["Keep", "#FF8A4D"], ["the gift.", "#FF8A4D"]];
  const base = page === "home" ? 80 : name ? 66 : 86;
  const text = await new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: page === "home" ? "0 0 58px 60px" : "0 0 44px 60px", fontFamily: "P" }}>
        {lines.map(([t, c], i) => {
          const size = Math.min(base, Math.floor((page === "home" ? 640 : 500) / (t.length * 0.6)));
          return <div key={i} style={{ display: "flex", fontSize: size, lineHeight: page === "home" ? 1.1 : 1, letterSpacing: "-0.025em", color: c, whiteSpace: "nowrap" }}>{t}</div>;
        })}
        {page === "play" && (
          <div style={{ display: "flex", alignSelf: "flex-start", alignItems: "center", marginTop: 26, padding: "0 34px", height: 76, borderRadius: 38, background: "#FF8A4D", color: "#1E1530", fontSize: 34, letterSpacing: "-0.01em" }}>
            <svg width="24" height="28" viewBox="0 0 24 28" style={{ marginRight: 16 }}><path d="M2 2 L22 14 L2 26 Z" fill="#1E1530" /></svg>
            Play now
          </div>
        )}
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: "P", data: font, weight: 800, style: "normal" }] },
  ).arrayBuffer();
  return sharp(bg).composite([{ input: Buffer.from(text) }]).jpeg({ quality: 84 }).toBuffer();
}
