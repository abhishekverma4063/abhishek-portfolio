import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const ADMIN_COOKIE_NAME = "abhishek_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getExpectedPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() || "";
}

function getSigningSecret(): string {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim();
  if (explicit) return explicit;
  const passcode = getExpectedPasscode();
  if (passcode) {
    return crypto
      .createHash("sha256")
      .update(`cyberdev-session:${passcode}`)
      .digest("hex");
  }
  return "dev-ephemeral-local-secret-do-not-use-in-prod";
}

export function isAdminAuthConfigured(): {
  enabled: boolean;
  requiresPasscode: boolean;
  isDevFallback: boolean;
} {
  const hasPasscode = Boolean(getExpectedPasscode());
  const isDev = process.env.NODE_ENV === "development";

  if (hasPasscode) {
    return { enabled: true, requiresPasscode: true, isDevFallback: false };
  }
  if (isDev) {
    return { enabled: true, requiresPasscode: false, isDevFallback: true };
  }
  return { enabled: false, requiresPasscode: true, isDevFallback: false };
}

export function verifyPasscode(provided: string): boolean {
  const expected = getExpectedPasscode();
  if (!expected) {
    return process.env.NODE_ENV === "development";
  }
  const a = Buffer.from(provided.trim());
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken(): string {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(12).toString("hex");
  const payload = `${expiresAt}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }
  const payload = `${expStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function attachAdminSessionCookie(response: NextResponse): void {
  const token = createSessionToken();
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAdminSessionCookie(response: NextResponse): void {
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Checks if the incoming request carries a valid signed admin session cookie
 * (or optional `x-admin-passcode` header for automation/CLI calls).
 */
export async function isAuthenticatedRequest(request?: Request): Promise<boolean> {
  const auth = isAdminAuthConfigured();
  if (!auth.enabled) return false;

  if (request) {
    const headerPass = request.headers.get("x-admin-passcode");
    if (headerPass && verifyPasscode(headerPass)) {
      return true;
    }
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function unauthorizedResponse() {
  return NextResponse.json(
    { error: "Admin authentication required. Please sign in at /admin." },
    { status: 401 }
  );
}
