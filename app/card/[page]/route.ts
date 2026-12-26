import type { NextRequest } from "next/server";
import { card, clean } from "@/lib/card/card";
import { game } from "@/lib/card/games";

export async function GET(req: NextRequest, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const q = req.nextUrl.searchParams;
  const out = await card(page === "play" ? "play" : "home", clean(q.get("for")), game(q.get("game")));
  return new Response(new Uint8Array(out), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, s-maxage=31536000" } });
}
