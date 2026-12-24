"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ExternalLink,
  Layers,
  X,
} from "lucide-react";
import { SiGithub } from "react-icons/si";
import type { LiveProject } from "@/lib/portfolio-types";
import { TechIcon } from "./TechIcon";

interface ProjectModalProps {
  project: LiveProject | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#fb7185]/40 bg-[#0f0c12] p-6 shadow-2xl shadow-rose-950/50 sm:p-8"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#241b28] bg-[#070609] text-[#a1a1aa] transition-colors hover:border-[#fb7185]/60 hover:text-[#fb7185]"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            <div className="pr-10">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-[#fb7185]/40 bg-[#fb7185]/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#fb7185]">
                  {project.category}
                </span>
                <span className="rounded-md border border-[#241b28] bg-[#070609] px-2.5 py-0.5 font-mono text-[11px] text-[#a1a1aa]">
                  {project.projectStatus}
                </span>
                {!project.liveUrl ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#241b28] bg-[#070609] px-2.5 py-0.5 font-mono text-[11px] text-[#d4d4d8]">
                    <SiGithub className="h-3 w-3 text-[#a1a1aa]" />
                    GitHub Only
                  </span>
                ) : null}
              </div>

              <h3
                id="project-modal-title"
                className="font-display text-2xl font-bold text-[#f4f4f5] sm:text-3xl"
              >
                {project.title}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#fb7185]">
                {project.subtitle}
              </p>
            </div>

            {/* Summary */}
            <p className="mt-5 text-sm leading-relaxed text-[#d4d4d8]">
              {project.summary}
            </p>

            {/* Key Badges */}
            {project.metrics && project.metrics.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {project.metrics.map((metric) => (
                  <span
                    key={metric}
                    className="rounded-full border border-[#241b28] bg-[#070609] px-3 py-1 font-mono text-[11px] text-[#fb7185]"
                  >
                    {metric}
                  </span>
                ))}
              </div>
            ) : null}

            {/* Architecture Highlights */}
            {project.highlights.length > 0 ? (
              <div className="mt-6 rounded-xl border border-[#241b28] bg-[#070609]/80 p-5">
                <h4 className="mb-3 inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#fb7185]">
                  <Layers className="h-3.5 w-3.5" />
                  Architecture &amp; Engineering Highlights
                </h4>
                <ul className="space-y-2.5 text-sm text-[#d4d4d8]">
                  {project.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#fb7185]" />
                      <span className="leading-relaxed">{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Stack */}
            <div className="mt-6">
              <h4 className="mb-2.5 font-mono text-xs uppercase tracking-wider text-[#71717a]">
                Technology Stack
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={`${project.id}-modal-${tech.name}`}
                    className="tech-badge"
                  >
                    <TechIcon iconKey={tech.iconKey} />
                    <span>{tech.name}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Links */}
            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#241b28] pt-5">
              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cyber-btn-outline"
                >
                  <SiGithub className="h-4 w-4" />
                  View Source Code
                </a>
              ) : null}

              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cyber-btn-primary"
                >
                  <ExternalLink className="h-4 w-4" />
                  Live Demo
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#241b28] bg-[#070609] px-3 py-2 font-mono text-xs text-[#a1a1aa]">
                  <SiGithub className="h-3.5 w-3.5 text-[#fb7185]" />
                  GitHub Only
                </span>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
