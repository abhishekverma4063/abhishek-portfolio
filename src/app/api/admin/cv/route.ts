import crypto from "crypto";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  isAuthenticatedRequest,
  unauthorizedResponse,
} from "@/lib/admin-auth";
import {
  MAX_CV_SIZE_BYTES,
  hasPdfMagicBytes,
} from "@/lib/cv-storage";
import { mapCvRow } from "@/lib/portfolio-repository";
import { slugify } from "@/lib/portfolio-types";
import { RESUMES_BUCKET, getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isAuthenticatedRequest(request))) {
    return unauthorizedResponse();
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      {
        supabaseConfigured: false,
        items: [],
        error: "Supabase is not configured.",
      },
      { status: 503 }
    );
  }

  const { data, error } = await supabase
    .from("cv_files")
    .select("*")
    .order("is_active", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    supabaseConfigured: true,
    items: (data ?? []).map((r) => mapCvRow(r as Record<string, unknown>)),
  });
}

export async function POST(request: Request) {
  if (!(await isAuthenticatedRequest(request))) {
    return unauthorizedResponse();
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data upload." },
      { status: 400 }
    );
  }

  const fileEntry = formData.get("file");
  const labelRaw = formData.get("label");
  const setActive = String(formData.get("setActive") ?? "true") !== "false";

  if (!(fileEntry instanceof File)) {
    return NextResponse.json(
      { error: "Please attach a PDF file." },
      { status: 400 }
    );
  }

  if (!fileEntry.name.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json(
      { error: "Only .pdf files are supported." },
      { status: 415 }
    );
  }

  if (fileEntry.size === 0 || fileEntry.size > MAX_CV_SIZE_BYTES) {
    return NextResponse.json(
      { error: "PDF size must be between 1 byte and 10 MB." },
      { status: 413 }
    );
  }

  const buffer = Buffer.from(await fileEntry.arrayBuffer());
  if (!hasPdfMagicBytes(buffer)) {
    return NextResponse.json(
      { error: "Invalid PDF header. Upload an authentic PDF file." },
      { status: 415 }
    );
  }

  const safeBase = slugify(fileEntry.name.replace(/\.pdf$/i, "")) || "resume";
  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  const storagePath = `cv/${safeBase}-${uniqueSuffix}.pdf`;
  const cleanFilename = `${safeBase}.pdf`;
  const label =
    typeof labelRaw === "string" && labelRaw.trim().length > 0
      ? labelRaw.trim()
      : fileEntry.name.replace(/\.pdf$/i, "");

  // Ensure bucket upload succeeds
  const uploadRes = await supabase.storage
    .from(RESUMES_BUCKET)
    .upload(storagePath, buffer, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (uploadRes.error) {
    return NextResponse.json(
      {
        error: `Storage upload failed (${RESUMES_BUCKET} bucket): ${uploadRes.error.message}`,
      },
      { status: 500 }
    );
  }

  const { data: pubUrlData } = supabase.storage
    .from(RESUMES_BUCKET)
    .getPublicUrl(storagePath);

  if (setActive) {
    await supabase
      .from("cv_files")
      .update({ is_active: false })
      .neq("storage_path", "");
  }

  const { data, error } = await supabase
    .from("cv_files")
    .insert({
      slug: `${safeBase}-${uniqueSuffix}`,
      label,
      filename: cleanFilename,
      storage_path: storagePath,
      public_url: pubUrlData.publicUrl,
      size_bytes: fileEntry.size,
      is_active: setActive,
      status: "active",
      sort_order: 0,
    })
    .select("*")
    .single();

  if (error) {
    await supabase.storage.from(RESUMES_BUCKET).remove([storagePath]);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json(
    {
      success: true,
      item: mapCvRow(data as Record<string, unknown>),
      message: setActive
        ? "CV uploaded and set as active download resume."
        : "CV uploaded to version history.",
    },
    { status: 201 }
  );
}
