import {
  education as seedEducation,
  experiences as seedExperiences,
  profile as seedProfile,
  projects as seedProjects,
  skillCategories as seedSkillCategories,
} from "@/data/portfolio";
import { getSupabaseAdmin } from "./supabase";
import { slugify } from "./portfolio-types";

export interface SeedOptions {
  /**
   * "insert_missing" skips existing slugs so live /admin edits are NEVER overwritten.
   * "upsert" updates matching slugs from `src/data/portfolio.ts` (never deletes DB-only rows unless prune=true).
   */
  mode?: "insert_missing" | "upsert";
  /**
   * Explicitly remove DB rows whose slug is not present in `src/data/portfolio.ts`.
   */
  prune?: boolean;
}

export interface SeedSummary {
  mode: "insert_missing" | "upsert";
  prune: boolean;
  counts: {
    profile: number;
    projects: number;
    skills: number;
    experience: number;
    education: number;
    pruned: number;
  };
}

export async function runPortfolioSeed(
  options: SeedOptions = {}
): Promise<SeedSummary> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  const mode = options.mode ?? "insert_missing";
  const prune = Boolean(options.prune);
  const ignoreDuplicates = mode === "insert_missing";

  const counts = {
    profile: 0,
    projects: 0,
    skills: 0,
    experience: 0,
    education: 0,
    pruned: 0,
  };

  // 1. Profile
  const profileRow = {
    slug: "primary",
    full_name: seedProfile.fullName,
    initials: seedProfile.initials,
    brand_name: seedProfile.brandName,
    headline: seedProfile.headline,
    tagline: seedProfile.tagline,
    availability_badge: seedProfile.availabilityBadge,
    location: seedProfile.location,
    phone: seedProfile.phone,
    email: seedProfile.email,
    avatar_url: seedProfile.avatarUrl,
    github_username: "abhishekverma4063",
    github_url: seedProfile.social.github,
    linkedin_url: seedProfile.social.linkedin,
    whatsapp_url: seedProfile.social.whatsapp,
    highlights: seedProfile.highlights,
    status: "active",
    is_visible: true,
    sort_order: 0,
  };

  const profileRes = await supabase
    .from("profile")
    .upsert(profileRow, { onConflict: "slug", ignoreDuplicates })
    .select("id");
  if (profileRes.error) throw new Error(`profile seed failed: ${profileRes.error.message}`);
  counts.profile = profileRes.data?.length ?? 0;

  // 2. Projects
  const projectRows = seedProjects.map((p, idx) => ({
    slug: p.id,
    title: p.title,
    subtitle: p.subtitle,
    category: p.category,
    featured: p.featured,
    project_status: p.status,
    summary: p.summary,
    highlights: p.architectureHighlights,
    metrics: p.metrics ?? [],
    stack: p.techStack,
    repo_url: p.githubUrl ?? null,
    live_url: p.liveUrl ?? null,
    status: "active",
    is_visible: true,
    sort_order: idx,
  }));

  const projectRes = await supabase
    .from("projects")
    .upsert(projectRows, { onConflict: "slug", ignoreDuplicates })
    .select("id");
  if (projectRes.error) throw new Error(`projects seed failed: ${projectRes.error.message}`);
  counts.projects = projectRes.data?.length ?? 0;

  // 3. Skills
  const skillRows: Array<Record<string, unknown>> = [];
  let sortIdx = 0;
  for (const cat of seedSkillCategories) {
    for (const skill of cat.skills) {
      skillRows.push({
        slug: `${cat.id}-${slugify(skill.name)}`,
        name: skill.name,
        category: cat.id,
        icon_key: skill.iconKey,
        proficiency: "Core",
        status: "active",
        is_visible: true,
        sort_order: sortIdx++,
      });
    }
  }

  const skillRes = await supabase
    .from("skills")
    .upsert(skillRows, { onConflict: "slug", ignoreDuplicates })
    .select("id");
  if (skillRes.error) throw new Error(`skills seed failed: ${skillRes.error.message}`);
  counts.skills = skillRes.data?.length ?? 0;

  // 4. Experience
  const expRows = seedExperiences.map((exp, idx) => ({
    slug: exp.id,
    role: exp.role,
    company: exp.company,
    location: exp.location,
    period: exp.period,
    employment_type: exp.employmentType,
    summary: exp.summary,
    achievements: exp.achievements,
    tech_stack: exp.techStack,
    status: "active",
    is_visible: true,
    sort_order: idx,
  }));

  const expRes = await supabase
    .from("experience")
    .upsert(expRows, { onConflict: "slug", ignoreDuplicates })
    .select("id");
  if (expRes.error) throw new Error(`experience seed failed: ${expRes.error.message}`);
  counts.experience = expRes.data?.length ?? 0;

  // 5. Education
  const eduRows = seedEducation.map((edu, idx) => ({
    slug: edu.id,
    degree: edu.degree,
    institution: edu.institution,
    location: edu.location,
    period: edu.period,
    gpa: edu.gpa,
    highlights: edu.highlights,
    status: "active",
    is_visible: true,
    sort_order: idx,
  }));

  const eduRes = await supabase
    .from("education")
    .upsert(eduRows, { onConflict: "slug", ignoreDuplicates })
    .select("id");
  if (eduRes.error) throw new Error(`education seed failed: ${eduRes.error.message}`);
  counts.education = eduRes.data?.length ?? 0;

  // 6. Optional explicit --prune
  if (prune) {
    const pruneTargets: Array<{ table: string; slugs: string[] }> = [
      { table: "projects", slugs: projectRows.map((r) => r.slug) },
      { table: "skills", slugs: skillRows.map((r) => String(r.slug)) },
      { table: "experience", slugs: expRows.map((r) => r.slug) },
      { table: "education", slugs: eduRows.map((r) => r.slug) },
    ];

    for (const target of pruneTargets) {
      const existing = await supabase.from(target.table).select("id, slug");
      if (existing.error || !existing.data) continue;
      const keepSet = new Set(target.slugs);
      const toDelete = existing.data
        .filter((row) => !keepSet.has(String(row.slug)))
        .map((row) => String(row.id));

      if (toDelete.length > 0) {
        const del = await supabase
          .from(target.table)
          .delete()
          .in("id", toDelete)
          .select("id");
        if (!del.error) {
          counts.pruned += del.data?.length ?? 0;
        }
      }
    }
  }

  return { mode, prune, counts };
}
