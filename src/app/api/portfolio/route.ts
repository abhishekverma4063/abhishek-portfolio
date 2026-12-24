import { NextResponse } from "next/server";
import { loadLivePortfolio } from "@/lib/portfolio-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const payload = await loadLivePortfolio();
  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
