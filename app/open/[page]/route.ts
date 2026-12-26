import type { NextRequest } from "next/server";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { clean } from "@/lib/card/card";
import { game } from "@/lib/card/games";

/* A personal link: the same static page, with the company's name in the WhatsApp title and picture,
   and with ?game= the game and gift chosen for them. */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function GET(req: NextRequest, { params }: { params: Promise<{ page: string }> }) {
  const page = (await params).page === "play" ? "play" : "home";
  let html = await readFile(join(process.cwd(), "public", page + ".html"), "utf8");
  const n = clean(req.nextUrl.searchParams.get("for"));
  const g = page === "play" ? game(req.nextUrl.searchParams.get("game")) : "";
  if (n || g) {
    const q = "?" + [n && "for=" + encodeURIComponent(n), g && "game=" + g].filter(Boolean).join("&");
    const title = page === "play" ? `Imagine this, made for ${n}` : `Something here has ${n}’s name on it`;
    const set = (key: string, v: string) => {
      html = html.replace(new RegExp(`(<meta (?:property|name)="${key}" content=")[^"]*(")`), (_, a, b) => a + esc(v) + b);
    };
    const img = `https://lampevent.com/card/${page}${q}&v=2`;
    if (n) ["og:title", "twitter:title", "og:image:alt"].forEach((k) => set(k, title));
    else set("og:image:alt", "A phone game beside its own gift, with the words Play the game. Keep the gift.");
    ["og:image", "og:image:secure_url", "twitter:image"].forEach((k) => set(k, img));
    set("og:url", `https://lampevent.com/${page === "play" ? "play" : ""}${q}`);
  }
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=86400" } });
}
