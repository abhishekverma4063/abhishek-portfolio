import { NextResponse } from "next/server";
import {
  isAdminAuthConfigured,
  isAuthenticatedRequest,
} from "@/lib/admin-auth";
import { isSupabaseConfigured } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = isAdminAuthConfigured();
  const authenticated = await isAuthenticatedRequest(request);
  return NextResponse.json(
    {
      authenticated,
      authEnabled: auth.enabled,
      requiresPasscode: auth.requiresPasscode,
      isDevFallback: auth.isDevFallback,
      supabaseConfigured: isSupabaseConfigured(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
