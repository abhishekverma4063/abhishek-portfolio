"use client";

import { motion } from "framer-motion";
import type { LiveProfile } from "@/lib/portfolio-types";
import { SectionHeading } from "./SectionHeading";

const ENGINEERING_PILLARS = [
  {
    index: "#01",
    title: "Distributed Backend",
    description:
      "Designing clean Java and Spring Boot services with strict DTO validation, layered architecture, and disciplined API contracts.",
  },
  {
    index: "#02",
    title: "Full-Stack Systems",
    description:
      "Shipping cohesive Next.js and React applications backed by relational PostgreSQL, MySQL, and document-oriented MongoDB stores.",
  },
  {
    index: "#03",
    title: "Real-Time & Caching",
    description:
      "Delivering low-latency updates with WebSockets (STOMP & Socket.io), Redis Pub/Sub fan-out, and read-through caching strategies.",
  },
  {
    index: "#04",
    title: "Security & Delivery",
    description:
      "Hardening authentication via Spring Security and HTTP-only JWT cookies, containerizing services with Docker, and deploying cleanly.",
  },
];

export function AboutMe({ profile }: { profile: LiveProfile }) {
  return (
    <section
      id="about"
      className="relative border-b border-white/[0.06] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left: Concise Executive Introduction */}
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="About Me"
              title="Engineering Software That Holds Up Under Scale."
            />

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="mt-6 space-y-4 text-[15px] leading-relaxed text-[#a1a1aa]"
            >
              <p>
                I&apos;m{" "}
                <span className="font-medium text-[#f4f4f5]">
                  {profile.fullName}
                </span>
                , a Java Full-Stack Developer focused on building maintainable,
                production-grade systems end to end — from database schema
                design and Spring Boot APIs to responsive Next.js interfaces.
              </p>
              <p>
                Currently at{" "}
                <span className="font-medium text-[#f4f4f5]">Ocryn Media</span>,
                I&apos;m modernizing web infrastructure toward a dynamic Java
                Spring Boot and Next.js platform with an integrated hiring
                portal. Alongside that, I design real-time, security-conscious
                products such as VoyageIQ, WatchParty, and DocsPrompt.
              </p>
              <p>
                I care about clarity over hype: predictable APIs, thoughtful
                indexing, clean code boundaries, and software that feels fast
                and effortless for the people using it.
              </p>
            </motion.div>
          </div>

          {/* Right: Editorial Numbered Pillars (#01 - #04 inspired by reference) */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {ENGINEERING_PILLARS.map((pillar, idx) => (
              <motion.article
                key={pillar.index}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="cyber-card cyber-card-hover group p-6"
              >
                <p className="font-mono text-xs font-semibold tracking-wider text-[#f97316]">
                  {pillar.index}
                </p>
                <h3 className="mt-2 font-display text-lg font-bold tracking-tight text-[#f4f4f5] transition-colors group-hover:text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#a1a1aa]">
                  {pillar.description}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
