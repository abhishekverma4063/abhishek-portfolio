import {
  education as seedEducation,
  experiences as seedExperiences,
  profile as seedProfile,
  projects as seedProjects,
  skillCategories as seedSkillCategories,
  type SkillCategoryId,
  type SkillItem,
} from "@/data/portfolio";
import { getSupabaseAdmin, getSupabasePublic, isSupabaseConfigured } from "./supabase";
import { readLocalStore } from "./local-store";
import {
  slugify,
  type LiveCvFile,
  type LiveEducation,
  type LiveExperience,
  type LivePortfolioPayload,
  type LiveProfile,
  type LiveProject,
  type LiveSkill,
  type RecordStatus,
} from "./portfolio-types";

// -----------------------------------------------------------------------------
// Row Mappers (snake_case DB rows -> camelCase app models)
// -----------------------------------------------------------------------------
function parseSkillArray(value: unknown): SkillItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      if (typeof entry === "string") {
        return { name: entry, iconKey: "code" as SkillItem["iconKey"] };
      }
      if (entry && typeof entry === "object" && "name" in entry) {
        const obj = entry as { name?: unknown; iconKey?: unknown };
        return {
          name: String(obj.name ?? ""),
          iconKey: String(obj.iconKey ?? "code") as SkillItem["iconKey"],
        };
      }
      return null;
    })
    .filter((item): item is SkillItem => Boolean(item && item.name));
}

function parseStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((v) => String(v)).filter(Boolean);
}

export function mapProfileRow(row: Record<string, unknown>): LiveProfile {
  const email = String(row.email ?? seedProfile.email);
  const phone = String(row.phone ?? seedProfile.phone);
  const githubUrl = String(row.github_url ?? seedProfile.social.github);
  const linkedinUrl = String(row.linkedin_url ?? seedProfile.social.linkedin);
  const whatsappUrl = String(row.whatsapp_url ?? seedProfile.social.whatsapp);
  const highlights = Array.isArray(row.highlights)
    ? (row.highlights as Array<{ value: string; label: string }>).filter(
        (h) => h && h.value && h.label
      )
    : seedProfile.highlights;

  return {
    id: String(row.id ?? ""),
    slug: String(row.slug ?? "primary"),
    fullName: String(row.full_name ?? seedProfile.fullName),
    initials: String(row.initials ?? seedProfile.initials),
    brandName: String(row.brand_name ?? seedProfile.brandName),
    headline: String(row.headline ?? seedProfile.headline),
    tagline: String(row.tagline ?? seedProfile.tagline),
    availabilityBadge: String(
      row.availability_badge ?? seedProfile.availabilityBadge
    ),
    location: String(row.location ?? seedProfile.location),
    phone,
    email,
    avatarUrl: String(row.avatar_url ?? seedProfile.avatarUrl),
    resumeUrl: seedProfile.resumeUrl,
    resumeFilename: seedProfile.resumeFilename,
    siteUrl: seedProfile.siteUrl,
    githubUsername: String(row.github_username ?? "abhishekverma4063"),
    social: {
      github: githubUrl,
      linkedin: linkedinUrl,
      email: `mailto:${email}`,
      phone: `tel:${phone.replace(/[^+\d]/g, "")}`,
      whatsapp: whatsappUrl,
    },
    highlights,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export function mapProjectRow(row: Record<string, unknown>): LiveProject {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    subtitle: String(row.subtitle ?? ""),
    category: (row.category ?? "Full-Stack") as LiveProject["category"],
    featured: Boolean(row.featured ?? true),
    projectStatus: (row.project_status ??
      "Completed") as LiveProject["projectStatus"],
    summary: String(row.summary ?? ""),
    highlights: parseStringArray(row.highlights),
    metrics: parseStringArray(row.metrics),
    stack: parseSkillArray(row.stack),
    repoUrl: row.repo_url ? String(row.repo_url) : null,
    liveUrl: row.live_url ? String(row.live_url) : null,
    status: (row.status ?? "active") as RecordStatus,
    isVisible: Boolean(row.is_visible ?? true),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export function mapSkillRow(row: Record<string, unknown>): LiveSkill {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    category: String(row.category ?? "backend") as SkillCategoryId,
    iconKey: String(row.icon_key ?? "code"),
    proficiency: String(row.proficiency ?? "Core"),
    status: (row.status ?? "active") as RecordStatus,
    isVisible: Boolean(row.is_visible ?? true),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export function mapExperienceRow(row: Record<string, unknown>): LiveExperience {
  return {
    id: String(row.id),
    slug: String(row.slug),
    role: String(row.role),
    company: String(row.company),
    location: String(row.location ?? ""),
    period: String(row.period ?? ""),
    employmentType: String(row.employment_type ?? "Full-Time"),
    summary: String(row.summary ?? ""),
    achievements: parseStringArray(row.achievements),
    techStack: parseSkillArray(row.tech_stack),
    status: (row.status ?? "active") as RecordStatus,
    isVisible: Boolean(row.is_visible ?? true),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export function mapEducationRow(row: Record<string, unknown>): LiveEducation {
  return {
    id: String(row.id),
    slug: String(row.slug),
    degree: String(row.degree),
    institution: String(row.institution),
    location: String(row.location ?? ""),
    period: String(row.period ?? ""),
    gpa: String(row.gpa ?? ""),
    highlights: parseStringArray(row.highlights),
    status: (row.status ?? "active") as RecordStatus,
    isVisible: Boolean(row.is_visible ?? true),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export function mapCvRow(row: Record<string, unknown>): LiveCvFile {
  return {
    id: String(row.id),
    slug: String(row.slug),
    label: String(row.label ?? "Resume"),
    filename: String(row.filename ?? seedProfile.resumeFilename),
    storagePath: String(row.storage_path ?? ""),
    publicUrl: String(row.public_url ?? seedProfile.resumeUrl),
    sizeBytes: Number(row.size_bytes ?? 0),
    isActive: Boolean(row.is_active ?? false),
    status: (row.status ?? "active") as RecordStatus,
    sortOrder: Number(row.sort_order ?? 0),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

// -----------------------------------------------------------------------------
// Static Seed Snapshot (fallback when Supabase is unconfigured or empty)
// -----------------------------------------------------------------------------
export function getSeedPortfolioPayload(): LivePortfolioPayload {
  const skills: LiveSkill[] = [];
  let sortCounter = 0;
  for (const cat of seedSkillCategories) {
    for (const s of cat.skills) {
      skills.push({
        id: `seed-skill-${cat.id}-${slugify(s.name)}`,
        slug: `${cat.id}-${slugify(s.name)}`,
        name: s.name,
        category: cat.id,
        iconKey: s.iconKey,
        proficiency: "Core",
        status: "active",
        isVisible: true,
        sortOrder: sortCounter++,
      });
    }
  }

  return {
    source: "seed",
    supabaseConfigured: isSupabaseConfigured(),
    fetchedAt: new Date().toISOString(),
    profile: {
      ...seedProfile,
      githubUsername: "abhishekverma4063",
    },
    projects: seedProjects.map((p, idx) => ({
      id: p.id,
      slug: p.id,
      title: p.title,
      subtitle: p.subtitle,
      category: p.category,
      featured: p.featured,
      projectStatus: p.status,
      summary: p.summary,
      highlights: p.architectureHighlights,
      metrics: p.metrics ?? [],
      stack: p.techStack,
      repoUrl: p.githubUrl ?? null,
      liveUrl: p.liveUrl ?? null,
      status: "active",
      isVisible: true,
      sortOrder: idx,
    })),
    skills,
    experience: seedExperiences.map((e, idx) => ({
      id: e.id,
      slug: e.id,
      role: e.role,
      company: e.company,
      location: e.location,
      period: e.period,
      employmentType: e.employmentType,
      summary: e.summary,
      achievements: e.achievements,
      techStack: e.techStack,
      status: "active",
      isVisible: true,
      sortOrder: idx,
    })),
    education: seedEducation.map((ed, idx) => ({
      id: ed.id,
      slug: ed.id,
      degree: ed.degree,
      institution: ed.institution,
      location: ed.location,
      period: ed.period,
      gpa: ed.gpa,
      highlights: ed.highlights,
      status: "active",
      isVisible: true,
      sortOrder: idx,
    })),
    activeCv: {
      id: "local-default-cv",
      slug: "local-default-cv",
      label: "Default Portfolio CV",
      filename: seedProfile.resumeFilename,
      storagePath: `public${seedProfile.resumeUrl}`,
      publicUrl: seedProfile.resumeUrl,
      sizeBytes: 0,
      isActive: true,
      status: "active",
      sortOrder: 0,
    },
  };
}

/**
 * Loads the live portfolio strictly preferring Supabase (never auto-seeding
 * or overwriting DB edits). Falls back gracefully to `src/data/portfolio.ts`
 * only if Supabase is unconfigured or unreachable.
 */
export async function loadLivePortfolio(): Promise<LivePortfolioPayload> {
  const supabase = getSupabaseAdmin() ?? getSupabasePublic();
  const seed = getSeedPortfolioPayload();

  if (!supabase) {
    const { data: local, fromFile } = await readLocalStore(getSeedPortfolioPayload);
    if (!fromFile) return seed;

    return {
      source: "seed",
      supabaseConfigured: false,
      fetchedAt: new Date().toISOString(),
      profile: local.profile,
      projects: local.projects
        .filter((p) => p.status === "active" && p.isVisible)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      skills: local.skills
        .filter((s) => s.status === "active" && s.isVisible)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      experience: local.experience
        .filter((e) => e.status === "active" && e.isVisible)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      education: local.education
        .filter((ed) => ed.status === "active" && ed.isVisible)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      activeCv: seed.activeCv,
    };
  }

  try {
    const [profileRes, projectsRes, skillsRes, expRes, eduRes, cvRes] =
      await Promise.all([
        supabase
          .from("profile")
          .select("*")
          .eq("status", "active")
          .eq("is_visible", true)
          .order("sort_order", { ascending: true })
          .limit(1),
        supabase
          .from("projects")
          .select("*")
          .eq("status", "active")
          .eq("is_visible", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true }),
        supabase
          .from("skills")
          .select("*")
          .eq("status", "active")
          .eq("is_visible", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true }),
        supabase
          .from("experience")
          .select("*")
          .eq("status", "active")
          .eq("is_visible", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true }),
        supabase
          .from("education")
          .select("*")
          .eq("status", "active")
          .eq("is_visible", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true }),
        supabase
          .from("cv_files")
          .select("*")
          .eq("status", "active")
          .eq("is_active", true)
          .order("updated_at", { ascending: false })
          .limit(1),
      ]);

    const anyError =
      profileRes.error ||
      projectsRes.error ||
      skillsRes.error ||
      expRes.error ||
      eduRes.error;

    if (anyError) {
      console.warn("[portfolio-repository] Supabase query error, falling back to seed:", anyError.message);
      return seed;
    }

    const dbHasRows =
      (profileRes.data?.length ?? 0) > 0 ||
      (projectsRes.data?.length ?? 0) > 0 ||
      (skillsRes.data?.length ?? 0) > 0 ||
      (expRes.data?.length ?? 0) > 0 ||
      (eduRes.data?.length ?? 0) > 0;

    if (!dbHasRows) {
      return {
        ...seed,
        source: "seed",
        supabaseConfigured: true,
      };
    }

    const liveProfile =
      profileRes.data && profileRes.data[0]
        ? mapProfileRow(profileRes.data[0] as Record<string, unknown>)
        : seed.profile;

    const activeCvRow =
      !cvRes.error && cvRes.data && cvRes.data[0]
        ? mapCvRow(cvRes.data[0] as Record<string, unknown>)
        : seed.activeCv;

    if (activeCvRow) {
      liveProfile.resumeUrl = activeCvRow.publicUrl;
      liveProfile.resumeFilename = activeCvRow.filename;
    }

    return {
      source: "supabase",
      supabaseConfigured: true,
      fetchedAt: new Date().toISOString(),
      profile: liveProfile,
      projects: (projectsRes.data ?? []).map((r) =>
        mapProjectRow(r as Record<string, unknown>)
      ),
      skills: (skillsRes.data ?? []).map((r) =>
        mapSkillRow(r as Record<string, unknown>)
      ),
      experience: (expRes.data ?? []).map((r) =>
        mapExperienceRow(r as Record<string, unknown>)
      ),
      education: (eduRes.data ?? []).map((r) =>
        mapEducationRow(r as Record<string, unknown>)
      ),
      activeCv: activeCvRow,
    };
  } catch (err) {
    console.warn("[portfolio-repository] Unexpected error, falling back to seed:", err);
    return seed;
  }
}
