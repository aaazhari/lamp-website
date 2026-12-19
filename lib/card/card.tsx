import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

/* The picture WhatsApp shows for a LAMP link. A personal link (?for=Company) carries the company's name. */
const dir = join(process.cwd(), "lib/card");

export const clean = (v: string | null) => {
  const n = (v || "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 22);
  return /^[\p{Script=Latin}0-9 .,&'’+!()]+$/u.test(n) ? n.replace(/\b[a-z]/g, (m) => m.toUpperCase()) : "";
};

export async function card(page: "home" | "play", name: string) {
  const [font, bg] = await Promise.all([readFile(join(dir, "poppins-800.woff")), readFile(join(dir, page + ".jpg"))]);
  const lines: [string, string][] =
    page === "home"
      ? name
        ? [["Something", "#fff"], ["here has", "#fff"], [name + "’s", "#FFD98A"], ["name on it.", "#fff"]]
        : [["Something", "#fff"], ["here has", "#fff"], ["your name", "#FFD98A"], ["on it.", "#fff"]]
      : name
        ? [[name + ",", "#FF8A4D"], ["level 1", "#FFF0D8"], ["is easy.", "#FFF0D8"]]
        : [["Level 1", "#FFF0D8"], ["is easy.", "#FF8A4D"]];
  const base = page === "home" ? 80 : name ? 88 : 112;
  const text = await new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 0 58px 60px", fontFamily: "P" }}>
        {lines.map(([t, c], i) => {
          const size = Math.min(base, Math.floor((page === "home" ? 640 : 500) / (t.length * 0.6)));
          return <div key={i} style={{ display: "flex", fontSize: size, lineHeight: 1.1, letterSpacing: "-0.025em", color: c, whiteSpace: "nowrap" }}>{t}</div>;
        })}
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: "P", data: font, weight: 800, style: "normal" }] },
  ).arrayBuffer();
  return sharp(bg).composite([{ input: Buffer.from(text) }]).jpeg({ quality: 84 }).toBuffer();
}
