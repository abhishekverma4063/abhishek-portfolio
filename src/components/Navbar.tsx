"use client";

import { useEffect, useState } from "react";
import { Download, FileText, Search } from "lucide-react";
import { navItems } from "@/data/portfolio";
import type { LiveProfile } from "@/lib/portfolio-types";

interface NavbarProps {
  profile: LiveProfile;
  cvVersion: number;
  onOpenCvPreview: () => void;
  onOpenCommandPalette: () => void;
}

export function Navbar({
  profile,
  cvVersion,
  onOpenCvPreview,
  onOpenCommandPalette,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState("#home");

  const downloadHref = profile.resumeUrl.includes("?")
    ? profile.resumeUrl
    : `${profile.resumeUrl}?v=${cvVersion}`;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
      const scrollPos = window.scrollY + 140;
      for (let i = navItems.length - 1; i >= 0; i--) {
        const id = navItems[i].href.replace("#", "");
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveHash(navItems[i].href);
          break;
        }
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-white/[0.08] bg-[#070609]/90 backdrop-blur-xl"
          : "border-b border-white/[0.05] bg-[#070609]/65 backdrop-blur-md"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
      >
        {/* Brand Name: Abhishek Verma */}
        <a
          href="#home"
          className="group inline-flex shrink-0 items-center gap-2.5 font-display text-base font-bold tracking-tight text-[#f4f4f5] transition-colors hover:text-white sm:text-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] bg-[#0f0c12] font-display text-xs font-bold text-[#fb7185] transition-colors group-hover:border-[#f43f5e]/60">
            {profile.initials}
          </span>
          <span className="whitespace-nowrap">{profile.fullName}</span>
        </a>

        {/* Desktop / Tablet Nav Links (visible from md upward) */}
        <div className="hidden items-center gap-0.5 md:flex">
          {navItems.map((item) => {
            const isActive = activeHash === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-200 lg:px-3 lg:py-2 lg:text-sm ${
                  isActive
                    ? "bg-white/[0.08] text-white"
                    : "text-[#a1a1aa] hover:bg-white/[0.04] hover:text-[#f4f4f5]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        {/* Right Actions (always visible at every screen width) */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            title="Open Command Palette (Ctrl/Cmd + K)"
            aria-label="Open Command Palette"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0f0c12] px-2.5 font-mono text-[11px] text-[#a1a1aa] transition-colors hover:border-[#f43f5e]/50 hover:text-white sm:h-9"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Ctrl+K</span>
          </button>

          <button
            type="button"
            onClick={onOpenCvPreview}
            title="Preview CV"
            aria-label="Preview CV in browser"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.1] bg-[#0f0c12] text-[#a1a1aa] transition-colors hover:border-[#f43f5e]/50 hover:text-white sm:h-9 sm:w-9"
          >
            <FileText className="h-4 w-4" />
          </button>

          <a
            href={downloadHref}
            download={profile.resumeFilename}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#e11d48] px-3 text-xs font-semibold text-white shadow-accent-sm transition-all duration-200 hover:bg-[#f43f5e] hover:shadow-accent-glow sm:h-9 sm:px-3.5"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="whitespace-nowrap">Download CV</span>
          </a>
        </div>
      </nav>

      {/* Narrow / Mobile / Split-Tab Always-Visible Navigation Strip */}
      <div className="border-t border-white/[0.06] bg-[#09070c]/90 md:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-3 py-2 no-scrollbar">
          {navItems.map((item) => {
            const isActive = activeHash === item.href;
            return (
              <a
                key={`mobile-${item.href}`}
                href={item.href}
                className={`shrink-0 rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-[#e11d48]/20 text-white border border-[#f43f5e]/40"
                    : "text-[#a1a1aa] hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </div>
    </header>
  );
}
