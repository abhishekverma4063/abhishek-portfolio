"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { SiGithub } from "react-icons/si";
import type { LiveProject } from "@/lib/portfolio-types";
import { SectionHeading } from "./SectionHeading";
import { TechIcon } from "./TechIcon";

type ProjectFilter = "All" | LiveProject["category"];
const PROJECT_FILTERS: ProjectFilter[] = [
  "All",
  "Full-Stack",
  "Real-Time",
  "Backend",
  "Frontend",
];

interface ProjectsProps {
  projects: LiveProject[];
  onSelectProject: (project: LiveProject) => void;
}

export function Projects({ projects, onSelectProject }: ProjectsProps) {
  const [filter, setFilter] = useState<ProjectFilter>("All");

  const visibleProjects =
    filter === "All"
      ? projects
      : projects.filter((proj) => proj.category === filter);

  return (
    <section
      id="projects"
      className="border-b border-white/[0.06] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Featured Work"
            title="Selected Engineering Projects"
            description="Click any card to inspect architecture highlights, engineering trade-offs, and deployment links."
          />

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap gap-2"
          >
            {PROJECT_FILTERS.map((cat) => {
              const isActive = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(cat)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? "border-[#f43f5e]/70 bg-[#e11d48]/15 text-white shadow-accent-sm"
                      : "border-white/[0.08] bg-[#0f0c12]/80 text-[#a1a1aa] hover:border-[#f43f5e]/40 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project, index) => (
            <motion.article
              key={project.id}
              layout
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: index * 0.04 }}
              onClick={() => onSelectProject(project)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectProject(project);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Open architecture details for ${project.title}`}
              className="cyber-card cyber-card-hover group flex cursor-pointer flex-col p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f43f5e]"
            >
              {/* Card Top Meta */}
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md border border-[#f43f5e]/35 bg-[#e11d48]/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#fb7185]">
                    {project.category}
                  </span>
                  {!project.liveUrl ? (
                    <span className="rounded-md border border-white/[0.08] bg-[#09070c] px-2 py-0.5 font-mono text-[10px] text-[#a1a1aa]">
                      GitHub Only
                    </span>
                  ) : null}
                </div>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#09070c] text-[#a1a1aa] transition-all duration-200 group-hover:border-[#f43f5e]/55 group-hover:text-white">
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>

              <h3 className="font-display text-xl font-bold tracking-tight text-[#f4f4f5] transition-colors group-hover:text-white">
                {project.title}
              </h3>
              <p className="mt-1 font-mono text-xs text-[#71717a]">
                {project.subtitle}
              </p>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#a1a1aa]">
                {project.summary}
              </p>

              {/* Inline Tech Icons */}
              <div className="mt-5 flex flex-wrap gap-1.5">
                {project.stack.slice(0, 5).map((tech) => (
                  <span
                    key={`${project.id}-${tech.name}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#09070c] px-2 py-1 font-mono text-[11px] text-[#d4d4d8]"
                  >
                    <TechIcon iconKey={tech.iconKey} className="h-3 w-3" />
                    <span>{tech.name}</span>
                  </span>
                ))}
                {project.stack.length > 5 ? (
                  <span className="inline-flex items-center rounded-md border border-white/[0.08] bg-[#09070c] px-2 py-1 font-mono text-[11px] text-[#fb7185]">
                    +{project.stack.length - 5}
                  </span>
                ) : null}
              </div>

              {/* Card Footer Actions — clearly labelled "Code" */}
              <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs">
                <span className="font-mono text-[#fb7185] group-hover:underline">
                  View Details
                </span>
                <div
                  className="flex items-center gap-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  {project.repoUrl ? (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.title} source code`}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#a1a1aa] transition-colors hover:text-white"
                    >
                      <SiGithub className="h-3.5 w-3.5" />
                      Code
                    </a>
                  ) : null}
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.title} live demo`}
                      className="inline-flex items-center gap-1 rounded-md border border-[#fb7185]/40 bg-[#e11d48]/15 px-2.5 py-1 font-mono text-[11px] font-medium text-[#fb7185] transition-colors hover:bg-[#e11d48] hover:text-white"
                    >
                      Live Demo <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : null}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
