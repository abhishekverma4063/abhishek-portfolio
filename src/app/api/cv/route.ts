import { NextResponse } from "next/server";
import { getCvMetadata } from "@/lib/cv-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const metadata = await getCvMetadata();
  return NextResponse.json(metadata, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
