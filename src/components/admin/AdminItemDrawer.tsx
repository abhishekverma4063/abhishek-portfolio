"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Plus, Save, Trash2, X } from "lucide-react";
import type { SkillItem } from "@/data/portfolio";
import type {
  LiveEducation,
  LiveExperience,
  LiveProject,
  LiveSkill,
} from "@/lib/portfolio-types";
import { TechIcon } from "@/components/TechIcon";

export type EditableResource = "projects" | "skills" | "experience" | "education";

interface AdminItemDrawerProps {
  open: boolean;
  resource: EditableResource;
  item: LiveProject | LiveSkill | LiveExperience | LiveEducation | null;
  saving: boolean;
  onClose: () => void;
  onSave: (payload: Record<string, unknown>, existingId: string | null) => Promise<void>;
}

const ICON_KEY_OPTIONS = [
  "java",
  "springboot",
  "springsecurity",
  "spring",
  "hibernate",
  "nodejs",
  "express",
  "csharp",
  "dotnet",
  "api",
  "websocket",
  "react",
  "nextjs",
  "typescript",
  "javascript",
  "tailwindcss",
  "zustand",
  "framer",
  "html5",
  "css3",
  "mysql",
  "postgresql",
  "mongodb",
  "sqlserver",
  "oracle",
  "redis",
  "docker",
  "jwt",
  "git",
  "github",
  "intellij",
  "vscode",
  "maven",
  "pgadmin",
  "vercel",
  "railway",
  "flutter",
  "wordpress",
  "security",
  "cursor",
  "claude",
  "antigravity",
  "sparkles",
  "code",
];

function serializeSkillStack(list: SkillItem[]): string {
  return list.map((s) => `${s.name}:${s.iconKey}`).join("\n");
}

function parseSkillStack(raw: string): SkillItem[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [namePart, keyPart] = line.split(":");
      return {
        name: (namePart ?? "").trim(),
        iconKey: ((keyPart ?? "").trim() || "code") as SkillItem["iconKey"],
      };
    })
    .filter((s) => s.name.length > 0);
}

function parseLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

export function AdminItemDrawer({
  open,
  resource,
  item,
  saving,
  onClose,
  onSave,
}: AdminItemDrawerProps) {
  // Project state
  const [pTitle, setPTitle] = useState("");
  const [pSubtitle, setPSubtitle] = useState("");
  const [pSlug, setPSlug] = useState("");
  const [pCategory, setPCategory] = useState("Full-Stack");
  const [pProjectStatus, setPProjectStatus] = useState("Completed");
  const [pFeatured, setPFeatured] = useState(true);
  const [pSummary, setPSummary] = useState("");
  const [pHighlights, setPHighlights] = useState("");
  const [pMetrics, setPMetrics] = useState("");
  const [pStack, setPStack] = useState("");
  const [pRepoUrl, setPRepoUrl] = useState("");
  const [pLiveUrl, setPLiveUrl] = useState("");
  const [pSortOrder, setPSortOrder] = useState(0);
  const [pVisible, setPVisible] = useState(true);

  // Skill state
  const [sName, setSName] = useState("");
  const [sCategory, setSCategory] = useState("backend");
  const [sIconKey, setSIconKey] = useState("code");
  const [sProficiency, setSProficiency] = useState("Core");

  // Experience state
  const [eRole, setERole] = useState("");
  const [eCompany, setECompany] = useState("");
  const [eLocation, setELocation] = useState("");
  const [ePeriod, setEPeriod] = useState("");
  const [eType, setEType] = useState("Full-Time");
  const [eSummary, setESummary] = useState("");
  const [eAchievements, setEAchievements] = useState("");
  const [eStack, setEStack] = useState("");

  // Education state
  const [edDegree, setEdDegree] = useState("");
  const [edInstitution, setEdInstitution] = useState("");
  const [edLocation, setEdLocation] = useState("");
  const [edPeriod, setEdPeriod] = useState("");
  const [edGpa, setEdGpa] = useState("");
  const [edHighlights, setEdHighlights] = useState("");

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);

    if (resource === "projects") {
      const p = item as LiveProject | null;
      setPTitle(p?.title ?? "");
      setPSubtitle(p?.subtitle ?? "");
      setPSlug(p?.slug ?? "");
      setPCategory(p?.category ?? "Full-Stack");
      setPProjectStatus(p?.projectStatus ?? "Completed");
      setPFeatured(p?.featured ?? true);
      setPSummary(p?.summary ?? "");
      setPHighlights((p?.highlights ?? []).join("\n"));
      setPMetrics((p?.metrics ?? []).join("\n"));
      setPStack(serializeSkillStack(p?.stack ?? []));
      setPRepoUrl(p?.repoUrl ?? "");
      setPLiveUrl(p?.liveUrl ?? "");
      setPSortOrder(p?.sortOrder ?? 0);
      setPVisible(p?.isVisible ?? true);
    } else if (resource === "skills") {
      const s = item as LiveSkill | null;
      setSName(s?.name ?? "");
      setSCategory(s?.category ?? "backend");
      setSIconKey(String(s?.iconKey ?? "code"));
      setSProficiency(s?.proficiency ?? "Core");
      setPSlug(s?.slug ?? "");
      setPSortOrder(s?.sortOrder ?? 0);
      setPVisible(s?.isVisible ?? true);
    } else if (resource === "experience") {
      const e = item as LiveExperience | null;
      setERole(e?.role ?? "");
      setECompany(e?.company ?? "");
      setELocation(e?.location ?? "");
      setEPeriod(e?.period ?? "");
      setEType(e?.employmentType ?? "Full-Time");
      setESummary(e?.summary ?? "");
      setEAchievements((e?.achievements ?? []).join("\n"));
      setEStack(serializeSkillStack(e?.techStack ?? []));
      setPSlug(e?.slug ?? "");
      setPSortOrder(e?.sortOrder ?? 0);
      setPVisible(e?.isVisible ?? true);
    } else if (resource === "education") {
      const ed = item as LiveEducation | null;
      setEdDegree(ed?.degree ?? "");
      setEdInstitution(ed?.institution ?? "");
      setEdLocation(ed?.location ?? "");
      setEdPeriod(ed?.period ?? "");
      setEdGpa(ed?.gpa ?? "");
      setEdHighlights((ed?.highlights ?? []).join("\n"));
      setPSlug(ed?.slug ?? "");
      setPSortOrder(ed?.sortOrder ?? 0);
      setPVisible(ed?.isVisible ?? true);
    }
  }, [open, resource, item]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    let payload: Record<string, unknown> = {};
    if (resource === "projects") {
      if (!pTitle.trim() || !pSummary.trim()) {
        setError("Project title and summary are required.");
        return;
      }
      payload = {
        slug: pSlug.trim() || undefined,
        title: pTitle.trim(),
        subtitle: pSubtitle.trim(),
        category: pCategory,
        projectStatus: pProjectStatus,
        featured: pFeatured,
        summary: pSummary.trim(),
        highlights: parseLines(pHighlights),
        metrics: parseLines(pMetrics),
        stack: parseSkillStack(pStack),
        repoUrl: pRepoUrl.trim() || null,
        liveUrl: pLiveUrl.trim() || null,
        sortOrder: Number(pSortOrder) || 0,
        isVisible: pVisible,
      };
    } else if (resource === "skills") {
      if (!sName.trim()) {
        setError("Skill name is required.");
        return;
      }
      payload = {
        slug: pSlug.trim() || undefined,
        name: sName.trim(),
        category: sCategory,
        iconKey: sIconKey.trim() || "code",
        proficiency: sProficiency.trim() || "Core",
        sortOrder: Number(pSortOrder) || 0,
        isVisible: pVisible,
      };
    } else if (resource === "experience") {
      if (!eRole.trim() || !eCompany.trim() || !ePeriod.trim()) {
        setError("Role, company, and period are required.");
        return;
      }
      payload = {
        slug: pSlug.trim() || undefined,
        role: eRole.trim(),
        company: eCompany.trim(),
        location: eLocation.trim(),
        period: ePeriod.trim(),
        employmentType: eType.trim() || "Full-Time",
        summary: eSummary.trim(),
        achievements: parseLines(eAchievements),
        techStack: parseSkillStack(eStack),
        sortOrder: Number(pSortOrder) || 0,
        isVisible: pVisible,
      };
    } else {
      if (!edDegree.trim() || !edInstitution.trim()) {
        setError("Degree and institution are required.");
        return;
      }
      payload = {
        slug: pSlug.trim() || undefined,
        degree: edDegree.trim(),
        institution: edInstitution.trim(),
        location: edLocation.trim(),
        period: edPeriod.trim(),
        gpa: edGpa.trim(),
        highlights: parseLines(edHighlights),
        sortOrder: Number(pSortOrder) || 0,
        isVisible: pVisible,
      };
    }

    try {
      await onSave(payload, item?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save item.");
    }
  }

  const labelTitle = item ? `Edit ${resource.slice(0, -1)}` : `New ${resource.slice(0, -1)}`;
  const niceTitle =
    resource === "experience"
      ? item
        ? "Edit Experience"
        : "Add Experience"
      : resource === "education"
        ? item
          ? "Edit Education"
          : "Add Education"
        : labelTitle.replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex justify-end bg-black/75 backdrop-blur-sm"
        >
          <motion.form
            onSubmit={handleSubmit}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col border-l border-[#241b28] bg-[#0f0c12] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#241b28] px-6 py-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-[#fb7185]">
                  {resource}
                </p>
                <h2 className="font-display text-xl font-bold text-[#f4f4f5]">
                  {niceTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close editor"
                className="rounded-lg border border-[#241b28] bg-[#070609] p-2 text-[#a1a1aa] hover:border-[#fb7185]/60 hover:text-[#fb7185]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              {resource === "projects" ? (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Title *">
                      <input
                        className="cyber-input"
                        value={pTitle}
                        onChange={(e) => setPTitle(e.target.value)}
                        placeholder="VoyageIQ"
                      />
                    </Field>
                    <Field label="Slug (optional)">
                      <input
                        className="cyber-input font-mono text-xs"
                        value={pSlug}
                        onChange={(e) => setPSlug(e.target.value)}
                        placeholder="voyage-iq"
                      />
                    </Field>
                  </div>
                  <Field label="Subtitle">
                    <input
                      className="cyber-input"
                      value={pSubtitle}
                      onChange={(e) => setPSubtitle(e.target.value)}
                      placeholder="Autonomous Travel Logistics Platform"
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Category">
                      <select
                        className="cyber-input"
                        value={pCategory}
                        onChange={(e) => setPCategory(e.target.value)}
                      >
                        <option value="Full-Stack">Full-Stack</option>
                        <option value="Backend">Backend</option>
                        <option value="Real-Time">Real-Time</option>
                        <option value="Frontend">Frontend</option>
                      </select>
                    </Field>
                    <Field label="Build Status">
                      <select
                        className="cyber-input"
                        value={pProjectStatus}
                        onChange={(e) => setPProjectStatus(e.target.value)}
                      >
                        <option value="Production">Production</option>
                        <option value="Completed">Completed</option>
                        <option value="In Progress">In Progress</option>
                      </select>
                    </Field>
                  </div>
                  <Field label="Summary *">
                    <textarea
                      rows={3}
                      className="cyber-input resize-none"
                      value={pSummary}
                      onChange={(e) => setPSummary(e.target.value)}
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="GitHub / Repo URL">
                      <input
                        className="cyber-input font-mono text-xs"
                        value={pRepoUrl}
                        onChange={(e) => setPRepoUrl(e.target.value)}
                        placeholder="https://github.com/abhishekverma4063/..."
                      />
                    </Field>
                    <Field label="Live Demo URL (leave blank → GitHub Only)">
                      <input
                        className="cyber-input font-mono text-xs"
                        value={pLiveUrl}
                        onChange={(e) => setPLiveUrl(e.target.value)}
                        placeholder="https://your-app.vercel.app"
                      />
                    </Field>
                  </div>
                  <Field label="Architecture Highlights (one per line)">
                    <textarea
                      rows={4}
                      className="cyber-input font-mono text-xs resize-none"
                      value={pHighlights}
                      onChange={(e) => setPHighlights(e.target.value)}
                      placeholder="Built SHA-256 Zero-Knowledge Biometric Gateway&#10;Real-time STOMP WebSockets"
                    />
                  </Field>
                  <Field label="Metrics / Badges (one per line)">
                    <textarea
                      rows={2}
                      className="cyber-input font-mono text-xs resize-none"
                      value={pMetrics}
                      onChange={(e) => setPMetrics(e.target.value)}
                      placeholder="Socket.io Sync&#10;HTTP-only JWT"
                    />
                  </Field>
                  <Field label="Tech Stack (one per line: Name:iconKey)">
                    <textarea
                      rows={4}
                      className="cyber-input font-mono text-xs resize-none"
                      value={pStack}
                      onChange={(e) => setPStack(e.target.value)}
                      placeholder="React:react&#10;TypeScript:typescript&#10;Spring Boot:springboot"
                    />
                  </Field>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#d4d4d8]">
                    <input
                      type="checkbox"
                      checked={pFeatured}
                      onChange={(e) => setPFeatured(e.target.checked)}
                      className="h-4 w-4 rounded border-[#241b28] accent-[#e11d48]"
                    />
                    Featured project
                  </label>
                </>
              ) : null}

              {resource === "skills" ? (
                <>
                  <Field label="Skill Name *">
                    <input
                      className="cyber-input"
                      value={sName}
                      onChange={(e) => setSName(e.target.value)}
                      placeholder="Apache Kafka"
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Category">
                      <select
                        className="cyber-input"
                        value={sCategory}
                        onChange={(e) => setSCategory(e.target.value)}
                      >
                        <option value="backend">Backend</option>
                        <option value="frontend">Frontend</option>
                        <option value="databases">Databases &amp; Caching</option>
                        <option value="devops">DevOps &amp; Tools</option>
                        <option value="ai">AI Tools</option>
                      </select>
                    </Field>
                    <Field label="Proficiency Label">
                      <input
                        className="cyber-input"
                        value={sProficiency}
                        onChange={(e) => setSProficiency(e.target.value)}
                        placeholder="Core / Advanced"
                      />
                    </Field>
                  </div>
                  <Field label="Icon Key (live preview)">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#fb7185]/40 bg-[#070609]">
                        <TechIcon iconKey={sIconKey} className="h-5 w-5" />
                      </div>
                      <select
                        className="cyber-input font-mono text-xs"
                        value={ICON_KEY_OPTIONS.includes(sIconKey) ? sIconKey : "code"}
                        onChange={(e) => setSIconKey(e.target.value)}
                      >
                        {ICON_KEY_OPTIONS.map((key) => (
                          <option key={key} value={key}>
                            {key}
                          </option>
                        ))}
                      </select>
                    </div>
                  </Field>
                  <Field label="Slug (optional)">
                    <input
                      className="cyber-input font-mono text-xs"
                      value={pSlug}
                      onChange={(e) => setPSlug(e.target.value)}
                      placeholder="backend-kafka"
                    />
                  </Field>
                </>
              ) : null}

              {resource === "experience" ? (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Role *">
                      <input
                        className="cyber-input"
                        value={eRole}
                        onChange={(e) => setERole(e.target.value)}
                        placeholder="Java Full Stack Developer"
                      />
                    </Field>
                    <Field label="Company *">
                      <input
                        className="cyber-input"
                        value={eCompany}
                        onChange={(e) => setECompany(e.target.value)}
                        placeholder="Ocryn Media"
                      />
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Period *">
                      <input
                        className="cyber-input font-mono text-xs"
                        value={ePeriod}
                        onChange={(e) => setEPeriod(e.target.value)}
                        placeholder="Jun 2026 – Present"
                      />
                    </Field>
                    <Field label="Type">
                      <input
                        className="cyber-input"
                        value={eType}
                        onChange={(e) => setEType(e.target.value)}
                        placeholder="Full-Time"
                      />
                    </Field>
                    <Field label="Location">
                      <input
                        className="cyber-input"
                        value={eLocation}
                        onChange={(e) => setELocation(e.target.value)}
                        placeholder="Noida, India"
                      />
                    </Field>
                  </div>
                  <Field label="Summary">
                    <textarea
                      rows={2}
                      className="cyber-input resize-none"
                      value={eSummary}
                      onChange={(e) => setESummary(e.target.value)}
                    />
                  </Field>
                  <Field label="Achievements (one per line)">
                    <textarea
                      rows={4}
                      className="cyber-input font-mono text-xs resize-none"
                      value={eAchievements}
                      onChange={(e) => setEAchievements(e.target.value)}
                    />
                  </Field>
                  <Field label="Tech Stack (one per line: Name:iconKey)">
                    <textarea
                      rows={3}
                      className="cyber-input font-mono text-xs resize-none"
                      value={eStack}
                      onChange={(e) => setEStack(e.target.value)}
                      placeholder="Java:java&#10;Spring Boot:springboot"
                    />
                  </Field>
                </>
              ) : null}

              {resource === "education" ? (
                <>
                  <Field label="Degree *">
                    <input
                      className="cyber-input"
                      value={edDegree}
                      onChange={(e) => setEdDegree(e.target.value)}
                    />
                  </Field>
                  <Field label="Institution *">
                    <input
                      className="cyber-input"
                      value={edInstitution}
                      onChange={(e) => setEdInstitution(e.target.value)}
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="Period">
                      <input
                        className="cyber-input font-mono text-xs"
                        value={edPeriod}
                        onChange={(e) => setEdPeriod(e.target.value)}
                      />
                    </Field>
                    <Field label="GPA">
                      <input
                        className="cyber-input font-mono text-xs"
                        value={edGpa}
                        onChange={(e) => setEdGpa(e.target.value)}
                      />
                    </Field>
                    <Field label="Location">
                      <input
                        className="cyber-input"
                        value={edLocation}
                        onChange={(e) => setEdLocation(e.target.value)}
                      />
                    </Field>
                  </div>
                  <Field label="Highlights (one per line)">
                    <textarea
                      rows={4}
                      className="cyber-input font-mono text-xs resize-none"
                      value={edHighlights}
                      onChange={(e) => setEdHighlights(e.target.value)}
                    />
                  </Field>
                </>
              ) : null}

              {/* Shared visibility & order */}
              <div className="grid gap-4 border-t border-[#241b28] pt-4 sm:grid-cols-2">
                <Field label="Sort Order (lower shows first)">
                  <input
                    type="number"
                    min={0}
                    className="cyber-input font-mono text-xs"
                    value={pSortOrder}
                    onChange={(e) => setPSortOrder(Number(e.target.value))}
                  />
                </Field>
                <div className="flex items-end pb-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#d4d4d8]">
                    <input
                      type="checkbox"
                      checked={pVisible}
                      onChange={(e) => setPVisible(e.target.checked)}
                      className="h-4 w-4 rounded border-[#241b28] accent-[#e11d48]"
                    />
                    Visible on public site
                  </label>
                </div>
              </div>

              {error ? (
                <p className="rounded-lg border border-red-500/40 bg-red-950/30 px-3 py-2 text-xs text-red-200">
                  {error}
                </p>
              ) : null}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-[#241b28] px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="cyber-btn-outline"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="cyber-btn-primary">
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : item ? (
                  <Save className="h-4 w-4" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                {item ? "Save Changes" : "Create Item"}
              </button>
            </div>
          </motion.form>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-[#a1a1aa]">
        {label}
      </label>
      {children}
    </div>
  );
}
// Keep unused icon import lint-safe note: Trash2 removed if unused
void Trash2;
