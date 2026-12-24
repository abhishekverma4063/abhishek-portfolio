import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  isAuthenticatedRequest,
  unauthorizedResponse,
} from "@/lib/admin-auth";
import { syncLocalStoreFromSeed } from "@/lib/local-store";
import { getSeedPortfolioPayload } from "@/lib/portfolio-repository";
import { runPortfolioSeed } from "@/lib/seed-service";
import { isSupabaseConfigured } from "@/lib/supabase";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!(await isAuthenticatedRequest(request))) {
    return unauthorizedResponse();
  }

  let mode: "insert_missing" | "upsert" = "insert_missing";
  let prune = false;

  try {
    const body = (await request.json()) as {
      mode?: "insert_missing" | "upsert";
      prune?: boolean;
    };
    if (body.mode === "upsert" || body.mode === "insert_missing") {
      mode = body.mode;
    }
    prune = Boolean(body.prune);
  } catch {
    // Allow empty POST body with safe defaults
  }

  if (!isSupabaseConfigured()) {
    await syncLocalStoreFromSeed(getSeedPortfolioPayload, mode, prune);
    revalidatePath("/");
    return NextResponse.json({
      success: true,
      message: "Synced new/updated items from src/data/portfolio.ts into local store.",
    });
  }

  try {
    const summary = await runPortfolioSeed({ mode, prune });
    revalidatePath("/");
    return NextResponse.json({
      success: true,
      summary,
      message:
        mode === "insert_missing"
          ? "Imported missing items from src/data/portfolio.ts without overwriting existing edits."
          : `Synced src/data/portfolio.ts (${prune ? "pruned extra rows" : "preserved DB-only items"}).`,
    });
  } catch (err) {
    console.error("[/api/admin/seed] Error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to seed database from src/data/portfolio.ts.",
      },
      { status: 500 }
    );
  }
}
