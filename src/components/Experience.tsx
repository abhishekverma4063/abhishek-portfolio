"use client";

import { motion } from "framer-motion";
import { Briefcase, Calendar, GraduationCap, MapPin } from "lucide-react";
import type { LiveEducation, LiveExperience } from "@/lib/portfolio-types";
import { SectionHeading } from "./SectionHeading";
import { TechIcon } from "./TechIcon";

export function Experience({
  experiences,
  education,
}: {
  experiences: LiveExperience[];
  education: LiveEducation[];
}) {
  return (
    <section
      id="experience"
      className="border-b border-white/[0.06] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Career & Academics"
          title="Experience & Education"
          description="Professional engineering work paired with university degree and schooling milestones."
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Experience Timeline */}
          <div className="lg:col-span-7">
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.16em] text-[#f97316]">
              #01 &mdash; Work Experience
            </p>
            <div className="relative space-y-6 border-l border-white/[0.1] pl-6 sm:pl-8">
              {experiences.map((exp, idx) => (
                <motion.article
                  key={exp.id}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="cyber-card cyber-card-hover relative p-6 sm:p-7"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[33px] top-7 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#f43f5e] bg-[#070609] shadow-[0_0_12px_rgba(244,63,94,0.55)] sm:-left-[41px]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#f43f5e]" />
                  </span>

                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="mb-1.5 inline-flex items-center gap-2 font-mono text-xs text-[#fb7185]">
                        <Briefcase className="h-3.5 w-3.5" />
                        <span>{exp.company}</span>
                        <span className="text-white/20">&bull;</span>
                        <span className="text-[#a1a1aa]">
                          {exp.employmentType}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#f4f4f5]">
                        {exp.role}
                      </h3>
                    </div>

                    <div className="flex flex-col items-start gap-1 font-mono text-xs text-[#a1a1aa] sm:items-end">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#09070c] px-2.5 py-1 text-[#fb7185]">
                        <Calendar className="h-3 w-3" />
                        {exp.period}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#71717a]">
                        <MapPin className="h-3 w-3" />
                        {exp.location}
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#a1a1aa]">
                    {exp.summary}
                  </p>

                  <ul className="mt-4 space-y-2.5 text-sm text-[#e4e4e7]">
                    {exp.achievements.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f43f5e]" />
                        <span className="leading-relaxed text-[#d4d4d8]">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-2 border-t border-white/[0.08] pt-4">
                    {exp.techStack.map((tech) => (
                      <span key={`${exp.id}-${tech.name}`} className="tech-badge">
                        <TechIcon iconKey={tech.iconKey} />
                        <span>{tech.name}</span>
                      </span>
                    ))}
                  </div>
                </motion.article>
              ))}
            </div>
          </div>

          {/* Education & Schooling Timeline */}
          <div className="lg:col-span-5">
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.16em] text-[#f97316]">
              #02 &mdash; Education &amp; Schooling
            </p>
            <div className="relative space-y-4 border-l border-white/[0.1] pl-6">
              {education.map((edu, idx) => (
                <motion.article
                  key={edu.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="cyber-card cyber-card-hover relative p-5"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[31px] top-6 flex h-3 w-3 items-center justify-center rounded-full border-2 border-[#fb7185] bg-[#070609]"
                  />

                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#f43f5e]/30 bg-[#e11d48]/10 text-[#fb7185]">
                      <GraduationCap className="h-4 w-4" />
                    </div>
                    {edu.gpa ? (
                      <span className="rounded-md border border-[#f43f5e]/35 bg-[#e11d48]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#fb7185]">
                        {edu.gpa}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="font-display text-base font-bold text-[#f4f4f5]">
                    {edu.degree}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#d4d4d8]">
                    {edu.institution}
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-3 font-mono text-[11px] text-[#71717a]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-[#fb7185]" />
                      {edu.period}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#fb7185]" />
                      {edu.location}
                    </span>
                  </div>

                  {edu.highlights.length > 0 ? (
                    <ul className="mt-3 space-y-1.5 border-t border-white/[0.08] pt-3 text-xs leading-relaxed text-[#a1a1aa]">
                      {edu.highlights.map((note) => (
                        <li key={note} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#fb7185]" />
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
