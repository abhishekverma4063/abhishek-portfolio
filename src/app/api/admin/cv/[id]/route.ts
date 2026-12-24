import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  isAuthenticatedRequest,
  unauthorizedResponse,
} from "@/lib/admin-auth";
import { mapCvRow } from "@/lib/portfolio-repository";
import { RESUMES_BUCKET, getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  let body: {
    label?: string;
    isActive?: boolean;
    status?: "active" | "archived" | "trashed";
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (body.isActive === true) {
    await supabase.from("cv_files").update({ is_active: false }).neq("id", id);
  }

  const updates: Record<string, unknown> = {};
  if (typeof body.label === "string" && body.label.trim()) {
    updates.label = body.label.trim();
  }
  if (typeof body.isActive === "boolean") {
    updates.is_active = body.isActive;
    if (body.isActive) {
      updates.status = "active";
      updates.deleted_at = null;
    }
  }
  if (
    body.status === "active" ||
    body.status === "archived" ||
    body.status === "trashed"
  ) {
    updates.status = body.status;
    updates.deleted_at =
      body.status === "trashed" ? new Date().toISOString() : null;
    if (body.status !== "active") {
      updates.is_active = false;
    }
  }

  const { data, error } = await supabase
    .from("cv_files")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({
    success: true,
    item: mapCvRow(data as Record<string, unknown>),
  });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const hard = new URL(request.url).searchParams.get("hard") === "true";

  const existing = await supabase
    .from("cv_files")
    .select("storage_path")
    .eq("id", id)
    .single();

  if (existing.error) {
    return NextResponse.json({ error: existing.error.message }, { status: 404 });
  }

  if (hard) {
    const storagePath = String(existing.data?.storage_path ?? "");
    if (storagePath) {
      await supabase.storage.from(RESUMES_BUCKET).remove([storagePath]);
    }
    const { error } = await supabase.from("cv_files").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    revalidatePath("/");
    return NextResponse.json({
      success: true,
      hardDeleted: true,
      message: "CV PDF permanently removed from storage and database.",
    });
  }

  const { data, error } = await supabase
    .from("cv_files")
    .update({
      status: "trashed",
      is_active: false,
      deleted_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({
    success: true,
    hardDeleted: false,
    message: "CV moved to Trash.",
    item: mapCvRow(data as Record<string, unknown>),
  });
}
