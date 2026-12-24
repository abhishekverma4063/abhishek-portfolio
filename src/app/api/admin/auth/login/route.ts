import { NextResponse } from "next/server";
import {
  attachAdminSessionCookie,
  isAdminAuthConfigured,
  verifyPasscode,
} from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = isAdminAuthConfigured();
  if (!auth.enabled) {
    return NextResponse.json(
      {
        error:
          "Admin login is disabled in production because ADMIN_PASSCODE is not configured.",
      },
      { status: 403 }
    );
  }

  let passcode = "";
  try {
    const body = (await request.json()) as { passcode?: string };
    passcode = typeof body.passcode === "string" ? body.passcode : "";
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (auth.requiresPasscode && !verifyPasscode(passcode)) {
    return NextResponse.json(
      { error: "Incorrect admin passcode." },
      { status: 401 }
    );
  }

  const response = NextResponse.json({
    success: true,
    isDevFallback: auth.isDevFallback,
  });
  attachAdminSessionCookie(response);
  return response;
}
