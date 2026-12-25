import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  isAuthenticatedRequest,
  unauthorizedResponse,
} from "@/lib/admin-auth";
import {
  educationInputSchema,
  experienceInputSchema,
  profileInputSchema,
  projectInputSchema,
  resourceParamSchema,
  skillInputSchema,
} from "@/lib/admin-schemas";
import { readLocalStore, tryWriteLocalStore } from "@/lib/local-store";
import {
  getSeedPortfolioPayload,
  mapCvRow,
  mapEducationRow,
  mapExperienceRow,
  mapProfileRow,
  mapProjectRow,
  mapSkillRow,
} from "@/lib/portfolio-repository";
import { slugify } from "@/lib/portfolio-types";
import { getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

function mapRowByResource(resource: string, row: Record<string, unknown>) {
  switch (resource) {
    case "projects":
      return mapProjectRow(row);
    case "skills":
      return mapSkillRow(row);
    case "experience":
      return mapExperienceRow(row);
    case "education":
      return mapEducationRow(row);
    case "profile":
      return mapProfileRow(row);
    case "cv_files":
      return mapCvRow(row);
    default:
      return row;
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  if (!(await isAuthenticatedRequest(request))) {
    return unauthorizedResponse();
  }

  const { resource: rawResource, id } = await context.params;
  const parsedResource = resourceParamSchema.safeParse(rawResource);
  if (!parsedResource.success) {
    return NextResponse.json({ error: "Invalid resource." }, { status: 400 });
  }
  const resource = parsedResource.data;

  let rawBody: Record<string, unknown>;
  try {
    rawBody = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  // Local file-backed CRUD when Supabase is not configured
  if (!supabase) {
    const { data: local } = await readLocalStore(getSeedPortfolioPayload);
    const now = new Date().toISOString();

    if (resource === "profile") {
      const parsed = profileInputSchema.partial().safeParse(rawBody);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid profile fields." },
          { status: 422 }
        );
      }
      const d = parsed.data;
      local.profile = {
        ...local.profile,
        ...(d.fullName !== undefined ? { fullName: d.fullName } : {}),
        ...(d.initials !== undefined ? { initials: d.initials } : {}),
        ...(d.brandName !== undefined ? { brandName: d.brandName } : {}),
        ...(d.headline !== undefined ? { headline: d.headline } : {}),
        ...(d.tagline !== undefined ? { tagline: d.tagline } : {}),
        ...(d.availabilityBadge !== undefined ? { availabilityBadge: d.availabilityBadge } : {}),
        ...(d.location !== undefined ? { location: d.location } : {}),
        ...(d.phone !== undefined ? { phone: d.phone } : {}),
        ...(d.email !== undefined ? { email: d.email } : {}),
        ...(d.avatarUrl !== undefined ? { avatarUrl: d.avatarUrl } : {}),
        ...(d.githubUsername !== undefined ? { githubUsername: d.githubUsername } : {}),
        ...(d.highlights !== undefined ? { highlights: d.highlights } : {}),
        social: {
          github: d.githubUrl ?? local.profile.social.github,
          linkedin: d.linkedinUrl ?? local.profile.social.linkedin,
          email: `mailto:${d.email ?? local.profile.email}`,
          phone: `tel:${(d.phone ?? local.profile.phone).replace(/[^+\d]/g, "")}`,
          whatsapp: d.whatsappUrl ?? local.profile.social.whatsapp,
        },
        updatedAt: now,
      };
      const wr = await tryWriteLocalStore(local);
      if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: wr.status });
      revalidatePath("/");
      return NextResponse.json({ success: true, item: local.profile });
    }

    if (resource === "cv_files") {
      return NextResponse.json({ error: "Not supported in local mode." }, { status: 400 });
    }

    const list = local[resource] as unknown as Array<Record<string, unknown>>;
    const idx = list.findIndex((item) => item.id === id);
    if (idx < 0) {
      return NextResponse.json({ error: "Item not found." }, { status: 404 });
    }

    const updated: Record<string, unknown> = { ...list[idx], updatedAt: now };
    if (
      rawBody.status === "active" ||
      rawBody.status === "archived" ||
      rawBody.status === "trashed"
    ) {
      updated.status = rawBody.status;
    }
    if (typeof rawBody.isVisible === "boolean") {
      updated.isVisible = rawBody.isVisible;
    }
    if (typeof rawBody.sortOrder === "number" && Number.isFinite(rawBody.sortOrder)) {
      updated.sortOrder = Math.max(0, Math.round(rawBody.sortOrder));
    }

    for (const [k, v] of Object.entries(rawBody)) {
      if (!["status", "isVisible", "sortOrder"].includes(k)) {
        updated[k] = v;
      }
    }
    if (typeof updated.slug === "string" && updated.slug) {
      updated.slug = slugify(updated.slug);
    }

    list[idx] = updated;
    const wr = await tryWriteLocalStore(local);
    if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: wr.status });
    revalidatePath("/");
    return NextResponse.json({ success: true, item: updated });
  }

  // Supabase mode
  const updatePayload: Record<string, unknown> = {};

  if (
    rawBody.status === "active" ||
    rawBody.status === "archived" ||
    rawBody.status === "trashed"
  ) {
    updatePayload.status = rawBody.status;
    updatePayload.deleted_at =
      rawBody.status === "trashed" ? new Date().toISOString() : null;
  }
  if (typeof rawBody.isVisible === "boolean") {
    updatePayload.is_visible = rawBody.isVisible;
  }
  if (typeof rawBody.sortOrder === "number" && Number.isFinite(rawBody.sortOrder)) {
    updatePayload.sort_order = Math.max(0, Math.round(rawBody.sortOrder));
  }

  const hasEntityFields = Object.keys(rawBody).some(
    (k) => !["status", "isVisible", "sortOrder"].includes(k)
  );

  if (hasEntityFields) {
    if (resource === "projects") {
      const parsed = projectInputSchema.partial().safeParse(rawBody);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid project fields." },
          { status: 422 }
        );
      }
      const d = parsed.data;
      if (d.slug !== undefined && d.slug) updatePayload.slug = slugify(d.slug);
      if (d.title !== undefined) updatePayload.title = d.title;
      if (d.subtitle !== undefined) updatePayload.subtitle = d.subtitle;
      if (d.category !== undefined) updatePayload.category = d.category;
      if (d.featured !== undefined) updatePayload.featured = d.featured;
      if (d.projectStatus !== undefined) updatePayload.project_status = d.projectStatus;
      if (d.summary !== undefined) updatePayload.summary = d.summary;
      if (d.highlights !== undefined) updatePayload.highlights = d.highlights;
      if (d.metrics !== undefined) updatePayload.metrics = d.metrics;
      if (d.stack !== undefined) updatePayload.stack = d.stack;
      if ("repoUrl" in rawBody) updatePayload.repo_url = d.repoUrl ?? null;
      if ("liveUrl" in rawBody) updatePayload.live_url = d.liveUrl ?? null;
    } else if (resource === "skills") {
      const parsed = skillInputSchema.partial().safeParse(rawBody);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid skill fields." },
          { status: 422 }
        );
      }
      const d = parsed.data;
      if (d.slug !== undefined && d.slug) updatePayload.slug = slugify(d.slug);
      if (d.name !== undefined) updatePayload.name = d.name;
      if (d.category !== undefined) updatePayload.category = d.category;
      if (d.iconKey !== undefined) updatePayload.icon_key = d.iconKey;
      if (d.proficiency !== undefined) updatePayload.proficiency = d.proficiency;
    } else if (resource === "experience") {
      const parsed = experienceInputSchema.partial().safeParse(rawBody);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid experience fields." },
          { status: 422 }
        );
      }
      const d = parsed.data;
      if (d.slug !== undefined && d.slug) updatePayload.slug = slugify(d.slug);
      if (d.role !== undefined) updatePayload.role = d.role;
      if (d.company !== undefined) updatePayload.company = d.company;
      if (d.location !== undefined) updatePayload.location = d.location;
      if (d.period !== undefined) updatePayload.period = d.period;
      if (d.employmentType !== undefined) updatePayload.employment_type = d.employmentType;
      if (d.summary !== undefined) updatePayload.summary = d.summary;
      if (d.achievements !== undefined) updatePayload.achievements = d.achievements;
      if (d.techStack !== undefined) updatePayload.tech_stack = d.techStack;
    } else if (resource === "education") {
      const parsed = educationInputSchema.partial().safeParse(rawBody);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid education fields." },
          { status: 422 }
        );
      }
      const d = parsed.data;
      if (d.slug !== undefined && d.slug) updatePayload.slug = slugify(d.slug);
      if (d.degree !== undefined) updatePayload.degree = d.degree;
      if (d.institution !== undefined) updatePayload.institution = d.institution;
      if (d.location !== undefined) updatePayload.location = d.location;
      if (d.period !== undefined) updatePayload.period = d.period;
      if (d.gpa !== undefined) updatePayload.gpa = d.gpa;
      if (d.highlights !== undefined) updatePayload.highlights = d.highlights;
    } else if (resource === "profile") {
      const parsed = profileInputSchema.partial().safeParse(rawBody);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid profile fields." },
          { status: 422 }
        );
      }
      const d = parsed.data;
      if (d.fullName !== undefined) updatePayload.full_name = d.fullName;
      if (d.initials !== undefined) updatePayload.initials = d.initials;
      if (d.brandName !== undefined) updatePayload.brand_name = d.brandName;
      if (d.headline !== undefined) updatePayload.headline = d.headline;
      if (d.tagline !== undefined) updatePayload.tagline = d.tagline;
      if (d.availabilityBadge !== undefined)
        updatePayload.availability_badge = d.availabilityBadge;
      if (d.location !== undefined) updatePayload.location = d.location;
      if (d.phone !== undefined) updatePayload.phone = d.phone;
      if (d.email !== undefined) updatePayload.email = d.email;
      if (d.avatarUrl !== undefined) updatePayload.avatar_url = d.avatarUrl;
      if (d.githubUsername !== undefined) updatePayload.github_username = d.githubUsername;
      if (d.githubUrl !== undefined) updatePayload.github_url = d.githubUrl;
      if (d.linkedinUrl !== undefined) updatePayload.linkedin_url = d.linkedinUrl;
      if (d.whatsappUrl !== undefined) updatePayload.whatsapp_url = d.whatsappUrl;
      if (d.highlights !== undefined) updatePayload.highlights = d.highlights;
    }
  }

  if (Object.keys(updatePayload).length === 0) {
    return NextResponse.json(
      { error: "No valid fields provided for update." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from(resource)
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({
    success: true,
    item: mapRowByResource(resource, data as Record<string, unknown>),
  });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ resource: string; id: string }> }
) {
  if (!(await isAuthenticatedRequest(request))) {
    return unauthorizedResponse();
  }

  const { resource: rawResource, id } = await context.params;
  const parsedResource = resourceParamSchema.safeParse(rawResource);
  if (!parsedResource.success) {
    return NextResponse.json({ error: "Invalid resource." }, { status: 400 });
  }
  const resource = parsedResource.data;
  const hard = new URL(request.url).searchParams.get("hard") === "true";

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    if (resource === "profile" || resource === "cv_files") {
      return NextResponse.json({ error: "Cannot delete this resource." }, { status: 400 });
    }
    const { data: local } = await readLocalStore(getSeedPortfolioPayload);
    const list = local[resource] as unknown as Array<Record<string, unknown>>;
    const idx = list.findIndex((i) => i.id === id);
    if (idx < 0) {
      return NextResponse.json({ error: "Item not found." }, { status: 404 });
    }

    if (hard) {
      list.splice(idx, 1);
      const wr = await tryWriteLocalStore(local);
      if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: wr.status });
      revalidatePath("/");
      return NextResponse.json({
        success: true,
        hardDeleted: true,
        message: "Item permanently deleted.",
      });
    }

    list[idx] = {
      ...list[idx],
      status: "trashed",
      isVisible: false,
      updatedAt: new Date().toISOString(),
    };
    const wr = await tryWriteLocalStore(local);
    if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: wr.status });
    revalidatePath("/");
    return NextResponse.json({
      success: true,
      hardDeleted: false,
      message: "Item moved to Trash. You can restore it anytime.",
      item: list[idx],
    });
  }

  if (hard) {
    const { error } = await supabase.from(resource).delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    revalidatePath("/");
    return NextResponse.json({
      success: true,
      hardDeleted: true,
      message: "Item permanently deleted.",
    });
  }

  const { data, error } = await supabase
    .from(resource)
    .update({
      status: "trashed",
      is_visible: false,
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
    message: "Item moved to Trash. You can restore it anytime.",
    item: mapRowByResource(resource, data as Record<string, unknown>),
  });
}
