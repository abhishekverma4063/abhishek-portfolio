import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { profile } from "@/data/portfolio";

export const MAX_CV_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface CvMetadata {
  exists: boolean;
  filename: string;
  url: string;
  sizeBytes: number;
  updatedAt: string | null;
  uploadEnabled: boolean;
  requiresPasscode: boolean;
}

export function getResumeAbsolutePath(): string {
  const safeRelative = profile.resumeUrl.replace(/^\/+/, "");
  return path.join(process.cwd(), "public", safeRelative);
}

/**
 * Computes whether the in-app Update CV endpoint accepts uploads and whether
 * an ADMIN_PASSCODE header/field is required.
 */
export function getUploadAuthMode(): {
  uploadEnabled: boolean;
  requiresPasscode: boolean;
} {
  const hasPasscode = Boolean(process.env.ADMIN_PASSCODE?.trim());
  const isDev = process.env.NODE_ENV === "development";

  if (hasPasscode) {
    return { uploadEnabled: true, requiresPasscode: true };
  }
  if (isDev) {
    return { uploadEnabled: true, requiresPasscode: false };
  }
  return { uploadEnabled: false, requiresPasscode: true };
}

/**
 * Constant-time comparison to guard ADMIN_PASSCODE against timing attacks.
 */
export function verifyAdminPasscode(provided: string): boolean {
  const expected = process.env.ADMIN_PASSCODE?.trim() || "";
  if (!expected) {
    return process.env.NODE_ENV === "development";
  }
  const a = Buffer.from(provided.trim());
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Reads live file metadata directly from disk so both in-app uploads and
 * 1-step Git replacements immediately reflect accurate size & timestamp.
 */
export async function getCvMetadata(): Promise<CvMetadata> {
  const filePath = getResumeAbsolutePath();
  const { uploadEnabled, requiresPasscode } = getUploadAuthMode();

  try {
    const stats = await fs.stat(filePath);
    return {
      exists: stats.isFile(),
      filename: profile.resumeFilename,
      url: profile.resumeUrl,
      sizeBytes: stats.size,
      updatedAt: stats.mtime.toISOString(),
      uploadEnabled,
      requiresPasscode,
    };
  } catch {
    return {
      exists: false,
      filename: profile.resumeFilename,
      url: profile.resumeUrl,
      sizeBytes: 0,
      updatedAt: null,
      uploadEnabled,
      requiresPasscode,
    };
  }
}

/**
 * Checks the PDF magic bytes (%PDF-) so renamed non-PDF files are rejected.
 */
export function hasPdfMagicBytes(buffer: Buffer): boolean {
  if (buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
}

/**
 * Atomically writes the validated PDF buffer into `public/resume/`.
 */
export async function saveCvPdf(buffer: Buffer): Promise<CvMetadata> {
  const filePath = getResumeAbsolutePath();
  const dir = path.dirname(filePath);
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString("hex")}.tmp`;

  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(tempPath, buffer);
  await fs.rename(tempPath, filePath);

  return getCvMetadata();
}
