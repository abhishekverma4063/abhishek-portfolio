import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import type {
  LiveEducation,
  LiveExperience,
  LivePortfolioPayload,
  LiveProfile,
  LiveProject,
  LiveSkill,
} from "./portfolio-types";

export interface LocalStoreData {
  profile: LiveProfile;
  projects: LiveProject[];
  skills: LiveSkill[];
  experience: LiveExperience[];
  education: LiveEducation[];
}

const LOCAL_STORE_PATH = path.join(
  process.cwd(),
  "src",
  "data",
  "portfolio.local.json"
);

export async function readLocalStore(
  seedFactory: () => LivePortfolioPayload
): Promise<{ data: LocalStoreData; fromFile: boolean }> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as LocalStoreData;
    return { data: parsed, fromFile: true };
  } catch {
    const seed = seedFactory();
    return {
      data: {
        profile: seed.profile,
        projects: seed.projects,
        skills: seed.skills,
        experience: seed.experience,
        education: seed.education,
      },
      fromFile: false,
    };
  }
}

export async function writeLocalStore(data: LocalStoreData): Promise<void> {
  const dir = path.dirname(LOCAL_STORE_PATH);
  const tmp = `${LOCAL_STORE_PATH}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, LOCAL_STORE_PATH);
}

export async function tryWriteLocalStore(
  data: LocalStoreData
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  try {
    await writeLocalStore(data);
    return { ok: true };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      return {
        ok: false,
        status: 409,
        error:
          "Vercel's server filesystem is read-only. To edit live in /admin, connect Supabase (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY) in Vercel → Environment Variables.",
      };
    }
    return {
      ok: false,
      status: 500,
      error:
        err instanceof Error ? err.message : "Failed to save changes locally.",
    };
  }
}

/**
 * Merges missing items from `src/data/portfolio.ts` into `portfolio.local.json`
 * (or resets/upserts by slug) without deleting admin-created items unless `prune` is true.
 */
export async function syncLocalStoreFromSeed(
  seedFactory: () => LivePortfolioPayload,
  mode: "insert_missing" | "upsert" = "insert_missing",
  prune = false
): Promise<LocalStoreData> {
  const seed = seedFactory();
  const { data: current } = await readLocalStore(seedFactory);

  function mergeList<T extends { id: string; slug: string }>(
    existing: T[],
    seeded: T[]
  ): T[] {
    const bySlug = new Map(existing.map((item) => [item.slug, item]));
    const result: T[] = prune ? [] : [...existing];

    for (const sItem of seeded) {
      const found = bySlug.get(sItem.slug);
      if (!found) {
        result.push(sItem);
      } else if (mode === "upsert") {
        const idx = result.findIndex((r) => r.slug === sItem.slug);
        if (idx >= 0) {
          result[idx] = { ...sItem, id: found.id };
        } else {
          result.push({ ...sItem, id: found.id });
        }
      } else if (prune) {
        result.push(found);
      }
    }
    return result;
  }

  const next: LocalStoreData = {
    profile: mode === "upsert" ? seed.profile : current.profile,
    projects: mergeList(current.projects, seed.projects),
    skills: mergeList(current.skills, seed.skills),
    experience: mergeList(current.experience, seed.experience),
    education: mergeList(current.education, seed.education),
  };

  await writeLocalStore(next);
  return next;
}
