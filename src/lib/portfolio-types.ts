import type {
  ProfileConfig,
  SkillCategoryId,
  SkillItem,
  TechIconKey,
} from "@/data/portfolio";

export type RecordStatus = "active" | "archived" | "trashed";

export type AdminResource =
  | "projects"
  | "skills"
  | "experience"
  | "education"
  | "profile"
  | "cv_files";

export interface LiveProject {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: "Full-Stack" | "Backend" | "Real-Time" | "Frontend";
  featured: boolean;
  projectStatus: "Production" | "In Progress" | "Completed";
  summary: string;
  highlights: string[];
  metrics: string[];
  stack: SkillItem[];
  repoUrl: string | null;
  liveUrl: string | null;
  status: RecordStatus;
  isVisible: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface LiveSkill {
  id: string;
  slug: string;
  name: string;
  category: SkillCategoryId;
  iconKey: TechIconKey | string;
  proficiency: string;
  status: RecordStatus;
  isVisible: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface LiveExperience {
  id: string;
  slug: string;
  role: string;
  company: string;
  location: string;
  period: string;
  employmentType: string;
  summary: string;
  achievements: string[];
  techStack: SkillItem[];
  status: RecordStatus;
  isVisible: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface LiveEducation {
  id: string;
  slug: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  gpa: string;
  highlights: string[];
  status: RecordStatus;
  isVisible: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface LiveCvFile {
  id: string;
  slug: string;
  label: string;
  filename: string;
  storagePath: string;
  publicUrl: string;
  sizeBytes: number;
  isActive: boolean;
  status: RecordStatus;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface LiveProfile extends ProfileConfig {
  id?: string;
  slug?: string;
  githubUsername: string;
  updatedAt?: string;
}

export interface LivePortfolioPayload {
  source: "supabase" | "seed";
  supabaseConfigured: boolean;
  fetchedAt: string;
  profile: LiveProfile;
  projects: LiveProject[];
  skills: LiveSkill[];
  experience: LiveExperience[];
  education: LiveEducation[];
  activeCv: LiveCvFile | null;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
