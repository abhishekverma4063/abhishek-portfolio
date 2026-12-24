"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Eye,
  MapPin,
} from "lucide-react";
import type { LiveProfile } from "@/lib/portfolio-types";
import { ProfileAvatar } from "./ProfileAvatar";
import { useToast } from "./Toast";

interface HeroProps {
  profile: LiveProfile;
  cvVersion: number;
  onOpenCvPreview: () => void;
}

const HERO_INDEX_PILLARS = [
  { num: "#01", label: "Distributed Systems" },
  { num: "#02", label: "Java & Spring Boot" },
  { num: "#03", label: "Next.js & TypeScript" },
  { num: "#04", label: "Real-Time Architecture" },
];

export function Hero({ profile, cvVersion, onOpenCvPreview }: HeroProps) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const downloadHref = profile.resumeUrl.includes("?")
    ? profile.resumeUrl
    : `${profile.resumeUrl}?v=${cvVersion}`;

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      showToast(`Copied ${profile.email} to clipboard`, "success");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast(`Copy manually: ${profile.email}`, "info");
    }
  }

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-white/[0.06] py-20 sm:py-24 lg:py-28"
    >
      {/* Editorial Crimson + Plum Studio Gradient Layer (matching reference) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-studio-mesh"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-subtle-grid bg-grid [mask-image:radial-gradient(ellipse_75%_60%_at_50%_20%,black,transparent)]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Monumental Display Typography */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="lg:col-span-7"
          >
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/[0.1] bg-[#0f0c12]/80 px-3.5 py-1.5 font-mono text-[11px] text-[#d4d4d8] backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f43f5e] shadow-[0_0_8px_#f43f5e]" />
              {profile.availabilityBadge}
            </div>

            <p className="mb-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#fb7185]">
              {profile.fullName}
            </p>

            <h1 className="font-display text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-[#f4f4f5] sm:text-5xl lg:text-[62px]">
              {profile.headline}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#a1a1aa] sm:text-lg">
              {profile.tagline}
            </p>

            <div className="mt-4 inline-flex items-center gap-2 font-mono text-xs text-[#71717a]">
              <MapPin className="h-3.5 w-3.5 text-[#f43f5e]" />
              {profile.location}
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#contact" className="cyber-btn-primary">
                Let&apos;s Connect
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href={downloadHref}
                download={profile.resumeFilename}
                className="cyber-btn-outline"
              >
                <Download className="h-4 w-4 text-[#fb7185]" />
                Download CV
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="cyber-btn-outline"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-[#fb7185]" />
                ) : (
                  <Copy className="h-4 w-4 text-[#a1a1aa]" />
                )}
                {copied ? "Email Copied" : "Copy Email"}
              </button>
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={onOpenCvPreview}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[#a1a1aa] underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-[#f43f5e]"
              >
                <Eye className="h-3.5 w-3.5 text-[#fb7185]" />
                Preview {profile.resumeFilename}
              </button>
            </div>

            {/* Key Metrics Strip */}
            <div className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-white/[0.08] pt-6">
              {profile.highlights.map((metric) => (
                <div key={metric.label}>
                  <p className="font-display text-2xl font-bold text-[#f4f4f5] sm:text-3xl">
                    {metric.value}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-[#71717a]">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Circular Portrait */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.08, ease: "easeOut" }}
            className="lg:col-span-5"
          >
            <ProfileAvatar
              src={profile.avatarUrl}
              alt={`${profile.fullName} — ${profile.headline}`}
              initials={profile.initials}
              label={profile.fullName}
            />
          </motion.div>
        </div>

        {/* Bottom Editorial Numbered Strip (#01 - #04 matching reference image) */}
        <div className="mt-16 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-6 sm:grid-cols-4">
          {HERO_INDEX_PILLARS.map((item) => (
            <div key={item.num} className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-semibold text-[#f97316]">
                {item.num}
              </span>
              <span className="text-xs font-medium text-[#d4d4d8] sm:text-sm">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
