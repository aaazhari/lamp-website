import type { NextRequest } from "next/server";
import { card, clean } from "@/lib/card/card";

export async function GET(req: NextRequest, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const out = await card(page === "play" ? "play" : "home", clean(req.nextUrl.searchParams.get("for")));
  return new Response(new Uint8Array(out), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, s-maxage=31536000" } });
}
