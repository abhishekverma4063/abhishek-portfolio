"use client";

import { useEffect, useMemo, useState, type ComponentType } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Copy,
  Download,
  Eye,
  FolderGit2,
  Lock,
  Search,
  User,
} from "lucide-react";
import { SiGithub } from "react-icons/si";
import type { LiveProfile, LiveProject } from "@/lib/portfolio-types";
import { useToast } from "./Toast";

interface CommandItem {
  id: string;
  group: string;
  label: string;
  subtitle?: string;
  icon: ComponentType<{ className?: string }>;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  profile: LiveProfile;
  projects: LiveProject[];
  onSelectProject: (project: LiveProject) => void;
  onOpenCvPreview: () => void;
}

export function CommandPalette({
  open,
  onClose,
  profile,
  projects,
  onSelectProject,
  onOpenCvPreview,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const { showToast } = useToast();

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const commands = useMemo<CommandItem[]>(() => {
    const nav: CommandItem[] = [
      { id: "nav-home", group: "Navigate", label: "Home", icon: User, action: () => { window.location.hash = "#home"; onClose(); } },
      { id: "nav-skills", group: "Navigate", label: "Technical Skills", icon: ArrowRight, action: () => { window.location.hash = "#skills"; onClose(); } },
      { id: "nav-projects", group: "Navigate", label: "Featured Projects", icon: FolderGit2, action: () => { window.location.hash = "#projects"; onClose(); } },
      { id: "nav-github", group: "Navigate", label: "GitHub Stats", icon: SiGithub, action: () => { window.location.hash = "#github"; onClose(); } },
      { id: "nav-exp", group: "Navigate", label: "Experience & Education", icon: ArrowRight, action: () => { window.location.hash = "#experience"; onClose(); } },
      { id: "nav-contact", group: "Navigate", label: "Contact Form", icon: ArrowRight, action: () => { window.location.hash = "#contact"; onClose(); } },
    ];

    const quick: CommandItem[] = [
      {
        id: "act-copy-email",
        group: "Quick Actions",
        label: "Copy Email Address",
        subtitle: profile.email,
        icon: Copy,
        action: () => {
          navigator.clipboard?.writeText(profile.email).catch(() => {});
          showToast(`Copied ${profile.email}`, "success");
          onClose();
        },
      },
      {
        id: "act-preview-cv",
        group: "Quick Actions",
        label: "Preview CV in Browser",
        subtitle: profile.resumeFilename,
        icon: Eye,
        action: () => {
          onClose();
          onOpenCvPreview();
        },
      },
      {
        id: "act-download-cv",
        group: "Quick Actions",
        label: "Download Active CV",
        subtitle: profile.resumeFilename,
        icon: Download,
        action: () => {
          const a = document.createElement("a");
          a.href = profile.resumeUrl;
          a.download = profile.resumeFilename;
          a.click();
          onClose();
        },
      },
      {
        id: "act-github",
        group: "Quick Actions",
        label: "Open GitHub Profile",
        subtitle: `@${profile.githubUsername}`,
        icon: SiGithub,
        action: () => {
          window.open(profile.social.github, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "act-admin",
        group: "Quick Actions",
        label: "Open Admin CMS (/admin)",
        subtitle: "Add, edit, archive or reorder content",
        icon: Lock,
        action: () => {
          onClose();
          router.push("/admin");
        },
      },
    ];

    const projectItems: CommandItem[] = projects.map((proj) => ({
      id: `proj-${proj.id}`,
      group: "Projects",
      label: proj.title,
      subtitle: proj.liveUrl ? "Live Demo + GitHub" : "GitHub Only",
      icon: FolderGit2,
      action: () => {
        onClose();
        onSelectProject(proj);
      },
    }));

    return [...quick, ...nav, ...projectItems];
  }, [profile, projects, onClose, onOpenCvPreview, onSelectProject, router, showToast]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        (c.subtitle && c.subtitle.toLowerCase().includes(q)) ||
        c.group.toLowerCase().includes(q)
    );
  }, [commands, query]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          className="fixed inset-0 z-[120] flex items-start justify-center bg-black/80 px-4 pt-[12vh] backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#fb7185]/40 bg-[#0f0c12] shadow-2xl shadow-rose-950/50"
          >
            <div className="flex items-center gap-3 border-b border-[#241b28] px-4 py-3">
              <Search className="h-4 w-4 text-[#fb7185]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a project, section, CV, or /admin..."
                className="w-full bg-transparent text-sm text-[#f4f4f5] placeholder-[#71717a] focus:outline-none"
              />
              <kbd className="rounded border border-[#241b28] bg-[#070609] px-1.5 py-0.5 font-mono text-[10px] text-[#71717a]">
                ESC
              </kbd>
            </div>

            <div className="max-h-[360px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="py-8 text-center font-mono text-xs text-[#71717a]">
                  No commands match &ldquo;{query}&rdquo;.
                </p>
              ) : (
                filtered.map((cmd) => {
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onClick={cmd.action}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#241b28]/50"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#241b28] bg-[#070609] text-[#fb7185]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#f4f4f5]">
                            {cmd.label}
                          </p>
                          {cmd.subtitle ? (
                            <p className="truncate font-mono text-[11px] text-[#71717a]">
                              {cmd.subtitle}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#71717a]">
                        {cmd.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
