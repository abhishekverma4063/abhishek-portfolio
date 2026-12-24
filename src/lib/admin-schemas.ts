import { z } from "zod";

export const recordStatusSchema = z.enum(["active", "archived", "trashed"]);

export const skillItemSchema = z.object({
  name: z.string().trim().min(1).max(60),
  iconKey: z.string().trim().min(1).max(40).default("code"),
});

export const optionalUrlSchema = z
  .string()
  .trim()
  .max(400)
  .optional()
  .nullable()
  .transform((val) => (val && val.length > 0 ? val : null))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "URL must start with http:// or https://" }
  );

export const projectInputSchema = z.object({
  slug: z.string().trim().max(90).optional(),
  title: z.string().trim().min(2, "Title is required.").max(120),
  subtitle: z.string().trim().max(180).default(""),
  category: z
    .enum(["Full-Stack", "Backend", "Real-Time", "Frontend"])
    .default("Full-Stack"),
  featured: z.boolean().default(true),
  projectStatus: z
    .enum(["Production", "In Progress", "Completed"])
    .default("Completed"),
  summary: z.string().trim().min(5, "Summary is required.").max(1500),
  highlights: z.array(z.string().trim().min(1).max(400)).default([]),
  metrics: z.array(z.string().trim().min(1).max(60)).default([]),
  stack: z.array(skillItemSchema).default([]),
  repoUrl: optionalUrlSchema,
  liveUrl: optionalUrlSchema,
  status: recordStatusSchema.default("active"),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const skillInputSchema = z.object({
  slug: z.string().trim().max(90).optional(),
  name: z.string().trim().min(1, "Skill name is required.").max(60),
  category: z.enum(["backend", "frontend", "databases", "devops", "ai"]),
  iconKey: z.string().trim().min(1).max(40).default("code"),
  proficiency: z.string().trim().max(40).default("Core"),
  status: recordStatusSchema.default("active"),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const experienceInputSchema = z.object({
  slug: z.string().trim().max(90).optional(),
  role: z.string().trim().min(2, "Role is required.").max(120),
  company: z.string().trim().min(2, "Company is required.").max(120),
  location: z.string().trim().max(120).default(""),
  period: z.string().trim().min(2, "Period is required.").max(80),
  employmentType: z.string().trim().max(60).default("Full-Time"),
  summary: z.string().trim().max(1000).default(""),
  achievements: z.array(z.string().trim().min(1).max(400)).default([]),
  techStack: z.array(skillItemSchema).default([]),
  status: recordStatusSchema.default("active"),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const educationInputSchema = z.object({
  slug: z.string().trim().max(90).optional(),
  degree: z.string().trim().min(2, "Degree is required.").max(140),
  institution: z.string().trim().min(2, "Institution is required.").max(160),
  location: z.string().trim().max(120).default(""),
  period: z.string().trim().max(80).default(""),
  gpa: z.string().trim().max(40).default(""),
  highlights: z.array(z.string().trim().min(1).max(400)).default([]),
  status: recordStatusSchema.default("active"),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const profileInputSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  initials: z.string().trim().min(1).max(4).default("AV"),
  brandName: z.string().trim().min(2).max(60),
  headline: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(5).max(400),
  availabilityBadge: z.string().trim().max(120).default(""),
  location: z.string().trim().max(140).default(""),
  phone: z.string().trim().max(40).default(""),
  email: z.string().trim().email(),
  avatarUrl: z.string().trim().max(400).default("/images/profile.jpg"),
  githubUsername: z.string().trim().max(60).default("abhishekverma4063"),
  githubUrl: z.string().trim().max(300).default(""),
  linkedinUrl: z.string().trim().max(300).default(""),
  whatsappUrl: z.string().trim().max(300).default(""),
  highlights: z
    .array(
      z.object({
        value: z.string().trim().min(1).max(20),
        label: z.string().trim().min(1).max(50),
      })
    )
    .default([]),
});

export const resourceParamSchema = z.enum([
  "projects",
  "skills",
  "experience",
  "education",
  "profile",
  "cv_files",
]);
