import { NextResponse } from "next/server";
import {
  MAX_CV_SIZE_BYTES,
  getUploadAuthMode,
  hasPdfMagicBytes,
  saveCvPdf,
  verifyAdminPasscode,
} from "@/lib/cv-storage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const authMode = getUploadAuthMode();

  if (!authMode.uploadEnabled) {
    return NextResponse.json(
      {
        error:
          "In-app CV uploads are disabled in production because ADMIN_PASSCODE is not set. Set ADMIN_PASSCODE in your environment or use the 1-step Git replacement workflow.",
        code: "UPLOAD_DISABLED",
      },
      { status: 403 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data request." },
      { status: 400 }
    );
  }

  const passcodeField = formData.get("passcode");
  const headerPasscode = request.headers.get("x-admin-passcode") ?? "";
  const providedPasscode =
    typeof passcodeField === "string" && passcodeField.length > 0
      ? passcodeField
      : headerPasscode;

  if (authMode.requiresPasscode && !verifyAdminPasscode(providedPasscode)) {
    return NextResponse.json(
      { error: "Invalid admin passcode.", code: "UNAUTHORIZED" },
      { status: 401 }
    );
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File)) {
    return NextResponse.json(
      { error: "Please select a PDF file to upload." },
      { status: 400 }
    );
  }

  const isPdfExtension = fileEntry.name.toLowerCase().endsWith(".pdf");
  const isPdfMime =
    fileEntry.type === "application/pdf" || fileEntry.type === "";

  if (!isPdfExtension || !isPdfMime) {
    return NextResponse.json(
      { error: "Only valid .pdf files are accepted." },
      { status: 415 }
    );
  }

  if (fileEntry.size === 0) {
    return NextResponse.json(
      { error: "The selected PDF file is empty." },
      { status: 400 }
    );
  }

  if (fileEntry.size > MAX_CV_SIZE_BYTES) {
    return NextResponse.json(
      { error: "File exceeds the 10 MB maximum size limit." },
      { status: 413 }
    );
  }

  const arrayBuffer = await fileEntry.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!hasPdfMagicBytes(buffer)) {
    return NextResponse.json(
      {
        error:
          "Invalid PDF header detected. Please upload an authentic PDF document.",
      },
      { status: 415 }
    );
  }

  try {
    const updatedMeta = await saveCvPdf(buffer);
    return NextResponse.json(
      {
        success: true,
        message: "CV updated successfully! Preview and downloads now serve the new PDF.",
        cv: updatedMeta,
      },
      { status: 200 }
    );
  } catch (err) {
    const nodeErr = err as NodeJS.ErrnoException;
    if (nodeErr.code === "EROFS" || nodeErr.code === "EACCES") {
      return NextResponse.json(
        {
          error:
            "This deployment uses a read-only filesystem (standard on Vercel serverless). Replace public/resume/Abhishek_Verma_CV.pdf in Git and push to update your live CV permanently, or wire up Vercel Blob.",
          code: "READ_ONLY_FS",
        },
        { status: 409 }
      );
    }

    console.error("[/api/cv/upload] Failed to save CV:", err);
    return NextResponse.json(
      { error: "Failed to save the uploaded PDF. Please try again." },
      { status: 500 }
    );
  }
}
