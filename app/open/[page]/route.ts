import type { NextRequest } from "next/server";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { clean } from "@/lib/card/card";

/* A personal link: the same static page, with the company's name in the WhatsApp title and picture. */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function GET(req: NextRequest, { params }: { params: Promise<{ page: string }> }) {
  const page = (await params).page === "play" ? "play" : "home";
  let html = await readFile(join(process.cwd(), "public", page + ".html"), "utf8");
  const n = clean(req.nextUrl.searchParams.get("for"));
  if (n) {
    const q = "?for=" + encodeURIComponent(n);
    const title = page === "play" ? `${n}, level 1 is easy. Who reaches 10?` : `Something here has ${n}’s name on it`;
    const set = (key: string, v: string) => {
      html = html.replace(new RegExp(`(<meta (?:property|name)="${key}" content=")[^"]*(")`), (_, a, b) => a + esc(v) + b);
    };
    const img = `https://lampevent.com/card/${page}${q}&v=1`;
    ["og:title", "twitter:title", "og:image:alt"].forEach((k) => set(k, title));
    ["og:image", "og:image:secure_url", "twitter:image"].forEach((k) => set(k, img));
    set("og:url", `https://lampevent.com/${page === "play" ? "play" : ""}${q}`);
  }
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=86400" } });
}
