"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, FileText, Menu, Search, X } from "lucide-react";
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
  const [mobileOpen, setMobileOpen] = useState(false);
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
          ? "border-b border-white/[0.08] bg-[#070609]/85 backdrop-blur-xl"
          : "border-b border-transparent bg-[#070609]/40 backdrop-blur-sm"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        {/* Brand Name: Abhishek Verma */}
        <a
          href="#home"
          className="group inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-[#f4f4f5] transition-colors hover:text-white sm:text-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] bg-[#0f0c12] font-display text-xs font-bold text-[#fb7185] transition-colors group-hover:border-[#f43f5e]/60">
            {profile.initials}
          </span>
          <span>{profile.fullName}</span>
        </a>

        <div className="hidden items-center gap-0.5 lg:flex">
          {navItems.map((item) => {
            const isActive = activeHash === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? "bg-white/[0.06] text-white"
                    : "text-[#a1a1aa] hover:bg-white/[0.04] hover:text-[#f4f4f5]"
                }`}
              >
                {item.label}
              </a>
            );
          })}

          <div className="ml-2 flex items-center gap-2 border-l border-white/[0.08] pl-3">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              title="Open Command Palette (Ctrl/Cmd + K)"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0f0c12] px-2.5 font-mono text-[11px] text-[#a1a1aa] transition-colors hover:border-[#f43f5e]/50 hover:text-white"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Ctrl+K</span>
            </button>

            <button
              type="button"
              onClick={onOpenCvPreview}
              title="Preview CV"
              aria-label="Preview CV in browser"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] bg-[#0f0c12] text-[#a1a1aa] transition-colors hover:border-[#f43f5e]/50 hover:text-white"
            >
              <FileText className="h-4 w-4" />
            </button>

            <a
              href={downloadHref}
              download={profile.resumeFilename}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#e11d48] px-3.5 text-xs font-semibold text-white shadow-accent-sm transition-all duration-200 hover:bg-[#f43f5e] hover:shadow-accent-glow"
            >
              <Download className="h-3.5 w-3.5" />
              Download CV
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.12] bg-[#0f0c12] text-[#f4f4f5] transition-colors hover:border-[#f43f5e]/50 lg:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </nav>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-white/[0.08] bg-[#0f0c12]/95 backdrop-blur-xl lg:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    activeHash === item.href
                      ? "bg-[#e11d48]/15 text-[#fb7185]"
                      : "text-[#a1a1aa] hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              ))}
              <div className="flex flex-col gap-2 pt-3">
                <a
                  href={downloadHref}
                  download={profile.resumeFilename}
                  onClick={() => setMobileOpen(false)}
                  className="cyber-btn-primary w-full"
                >
                  <Download className="h-4 w-4" />
                  Download CV
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenCvPreview();
                  }}
                  className="cyber-btn-outline w-full"
                >
                  <FileText className="h-4 w-4" />
                  Preview CV
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
