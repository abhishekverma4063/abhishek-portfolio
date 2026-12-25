import crypto from "crypto";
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
import { slugify, type LiveEducation, type LiveExperience, type LiveProject, type LiveSkill } from "@/lib/portfolio-types";
import { getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

export async function GET(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  if (!(await isAuthenticatedRequest(request))) {
    return unauthorizedResponse();
  }

  const { resource: rawResource } = await context.params;
  const parsedResource = resourceParamSchema.safeParse(rawResource);
  if (!parsedResource.success) {
    return NextResponse.json({ error: "Invalid resource." }, { status: 400 });
  }
  const resource = parsedResource.data;
  const url = new URL(request.url);
  const statusFilter = url.searchParams.get("status");

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const { data: local } = await readLocalStore(getSeedPortfolioPayload);
    if (resource === "profile") {
      return NextResponse.json({
        supabaseConfigured: false,
        mode: "local",
        items: [local.profile],
      });
    }
    if (resource === "cv_files") {
      return NextResponse.json({
        supabaseConfigured: false,
        mode: "local",
        items: [],
      });
    }
    let list = [...local[resource]];
    if (
      statusFilter === "active" ||
      statusFilter === "archived" ||
      statusFilter === "trashed"
    ) {
      list = list.filter((i) => i.status === statusFilter);
    }
    list.sort((a, b) => a.sortOrder - b.sortOrder);
    return NextResponse.json({
      supabaseConfigured: false,
      mode: "local",
      items: list,
    });
  }

  let query = supabase
    .from(resource)
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (
    statusFilter === "active" ||
    statusFilter === "archived" ||
    statusFilter === "trashed"
  ) {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json(
      { error: `Failed to fetch ${resource}: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    supabaseConfigured: true,
    mode: "supabase",
    items: (data ?? []).map((row) =>
      mapRowByResource(resource, row as Record<string, unknown>)
    ),
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  if (!(await isAuthenticatedRequest(request))) {
    return unauthorizedResponse();
  }

  const { resource: rawResource } = await context.params;
  const parsedResource = resourceParamSchema.safeParse(rawResource);
  if (!parsedResource.success) {
    return NextResponse.json({ error: "Invalid resource." }, { status: 400 });
  }
  const resource = parsedResource.data;

  if (resource === "cv_files") {
    return NextResponse.json(
      { error: "Use POST /api/admin/cv to upload CV PDFs." },
      { status: 405 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  // Local file-backed fallback when Supabase is not configured
  if (!supabase) {
    const { data: local } = await readLocalStore(getSeedPortfolioPayload);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    if (resource === "projects") {
      const parsed = projectInputSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Validation failed." },
          { status: 422 }
        );
      }
      const d = parsed.data;
      const item: LiveProject = {
        id,
        slug: d.slug ? slugify(d.slug) : `${slugify(d.title)}-${Date.now().toString(36)}`,
        title: d.title,
        subtitle: d.subtitle,
        category: d.category,
        featured: d.featured,
        projectStatus: d.projectStatus,
        summary: d.summary,
        highlights: d.highlights,
        metrics: d.metrics,
        stack: d.stack.map((s) => ({ name: s.name, iconKey: s.iconKey as LiveProject["stack"][number]["iconKey"] })),
        repoUrl: d.repoUrl ?? null,
        liveUrl: d.liveUrl ?? null,
        status: d.status,
        isVisible: d.isVisible,
        sortOrder: d.sortOrder,
        updatedAt: now,
      };
      local.projects.push(item);
      const wr = await tryWriteLocalStore(local);
      if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: wr.status });
      revalidatePath("/");
      return NextResponse.json({ success: true, item }, { status: 201 });
    }

    if (resource === "skills") {
      const parsed = skillInputSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Validation failed." },
          { status: 422 }
        );
      }
      const d = parsed.data;
      const item: LiveSkill = {
        id,
        slug: d.slug ? slugify(d.slug) : `${d.category}-${slugify(d.name)}`,
        name: d.name,
        category: d.category,
        iconKey: d.iconKey,
        proficiency: d.proficiency,
        status: d.status,
        isVisible: d.isVisible,
        sortOrder: d.sortOrder,
        updatedAt: now,
      };
      local.skills.push(item);
      const wr = await tryWriteLocalStore(local);
      if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: wr.status });
      revalidatePath("/");
      return NextResponse.json({ success: true, item }, { status: 201 });
    }

    if (resource === "experience") {
      const parsed = experienceInputSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Validation failed." },
          { status: 422 }
        );
      }
      const d = parsed.data;
      const item: LiveExperience = {
        id,
        slug: d.slug ? slugify(d.slug) : `${slugify(d.company)}-${Date.now().toString(36)}`,
        role: d.role,
        company: d.company,
        location: d.location,
        period: d.period,
        employmentType: d.employmentType,
        summary: d.summary,
        achievements: d.achievements,
        techStack: d.techStack.map((s) => ({ name: s.name, iconKey: s.iconKey as LiveExperience["techStack"][number]["iconKey"] })),
        status: d.status,
        isVisible: d.isVisible,
        sortOrder: d.sortOrder,
        updatedAt: now,
      };
      local.experience.push(item);
      const wr = await tryWriteLocalStore(local);
      if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: wr.status });
      revalidatePath("/");
      return NextResponse.json({ success: true, item }, { status: 201 });
    }

    if (resource === "education") {
      const parsed = educationInputSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Validation failed." },
          { status: 422 }
        );
      }
      const d = parsed.data;
      const item: LiveEducation = {
        id,
        slug: d.slug ? slugify(d.slug) : `${slugify(d.institution)}-${Date.now().toString(36)}`,
        degree: d.degree,
        institution: d.institution,
        location: d.location,
        period: d.period,
        gpa: d.gpa,
        highlights: d.highlights,
        status: d.status,
        isVisible: d.isVisible,
        sortOrder: d.sortOrder,
        updatedAt: now,
      };
      local.education.push(item);
      const wr = await tryWriteLocalStore(local);
      if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: wr.status });
      revalidatePath("/");
      return NextResponse.json({ success: true, item }, { status: 201 });
    }

    const parsed = profileInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 422 }
      );
    }
    const d = parsed.data;
    local.profile = {
      ...local.profile,
      fullName: d.fullName,
      initials: d.initials,
      brandName: d.brandName,
      headline: d.headline,
      tagline: d.tagline,
      availabilityBadge: d.availabilityBadge,
      location: d.location,
      phone: d.phone,
      email: d.email,
      avatarUrl: d.avatarUrl,
      githubUsername: d.githubUsername,
      social: {
        github: d.githubUrl,
        linkedin: d.linkedinUrl,
        email: `mailto:${d.email}`,
        phone: `tel:${d.phone.replace(/[^+\d]/g, "")}`,
        whatsapp: d.whatsappUrl,
      },
      highlights: d.highlights,
      updatedAt: now,
    };
    const wr = await tryWriteLocalStore(local);
    if (!wr.ok) return NextResponse.json({ error: wr.error }, { status: wr.status });
    revalidatePath("/");
    return NextResponse.json({ success: true, item: local.profile });
  }

  // Supabase mode
  let insertPayload: Record<string, unknown>;

  if (resource === "projects") {
    const parsed = projectInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 422 }
      );
    }
    const d = parsed.data;
    insertPayload = {
      slug: d.slug ? slugify(d.slug) : `${slugify(d.title)}-${Date.now().toString(36)}`,
      title: d.title,
      subtitle: d.subtitle,
      category: d.category,
      featured: d.featured,
      project_status: d.projectStatus,
      summary: d.summary,
      highlights: d.highlights,
      metrics: d.metrics,
      stack: d.stack,
      repo_url: d.repoUrl,
      live_url: d.liveUrl,
      status: d.status,
      is_visible: d.isVisible,
      sort_order: d.sortOrder,
    };
  } else if (resource === "skills") {
    const parsed = skillInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 422 }
      );
    }
    const d = parsed.data;
    insertPayload = {
      slug: d.slug ? slugify(d.slug) : `${d.category}-${slugify(d.name)}`,
      name: d.name,
      category: d.category,
      icon_key: d.iconKey,
      proficiency: d.proficiency,
      status: d.status,
      is_visible: d.isVisible,
      sort_order: d.sortOrder,
    };
  } else if (resource === "experience") {
    const parsed = experienceInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 422 }
      );
    }
    const d = parsed.data;
    insertPayload = {
      slug: d.slug
        ? slugify(d.slug)
        : `${slugify(d.company)}-${slugify(d.role)}-${Date.now().toString(36)}`,
      role: d.role,
      company: d.company,
      location: d.location,
      period: d.period,
      employment_type: d.employmentType,
      summary: d.summary,
      achievements: d.achievements,
      tech_stack: d.techStack,
      status: d.status,
      is_visible: d.isVisible,
      sort_order: d.sortOrder,
    };
  } else if (resource === "education") {
    const parsed = educationInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 422 }
      );
    }
    const d = parsed.data;
    insertPayload = {
      slug: d.slug
        ? slugify(d.slug)
        : `${slugify(d.institution)}-${Date.now().toString(36)}`,
      degree: d.degree,
      institution: d.institution,
      location: d.location,
      period: d.period,
      gpa: d.gpa,
      highlights: d.highlights,
      status: d.status,
      is_visible: d.isVisible,
      sort_order: d.sortOrder,
    };
  } else {
    const parsed = profileInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed." },
        { status: 422 }
      );
    }
    const d = parsed.data;
    const { data, error } = await supabase
      .from("profile")
      .upsert(
        {
          slug: "primary",
          full_name: d.fullName,
          initials: d.initials,
          brand_name: d.brandName,
          headline: d.headline,
          tagline: d.tagline,
          availability_badge: d.availabilityBadge,
          location: d.location,
          phone: d.phone,
          email: d.email,
          avatar_url: d.avatarUrl,
          github_username: d.githubUsername,
          github_url: d.githubUrl,
          linkedin_url: d.linkedinUrl,
          whatsapp_url: d.whatsappUrl,
          highlights: d.highlights,
          status: "active",
          is_visible: true,
        },
        { onConflict: "slug" }
      )
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    revalidatePath("/");
    return NextResponse.json({
      success: true,
      item: mapProfileRow(data as Record<string, unknown>),
    });
  }

  const { data, error } = await supabase
    .from(resource)
    .insert(insertPayload)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  revalidatePath("/");
  return NextResponse.json(
    {
      success: true,
      item: mapRowByResource(resource, data as Record<string, unknown>),
    },
    { status: 201 }
  );
}
