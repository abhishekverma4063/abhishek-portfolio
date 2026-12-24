"use client";

import Link from "next/link";
import { Lock, Mail, Phone, UploadCloud } from "lucide-react";
import { SiGithub, SiWhatsapp } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa6";
import type { LiveProfile } from "@/lib/portfolio-types";

interface FooterProps {
  profile: LiveProfile;
  onOpenUpdateCv: () => void;
}

export function Footer({ profile, onOpenUpdateCv }: FooterProps) {
  const year = new Date().getFullYear();

  const socialItems = [
    {
      label: "GitHub",
      href: profile.social.github,
      icon: SiGithub,
      external: true,
    },
    {
      label: "LinkedIn",
      href: profile.social.linkedin,
      icon: FaLinkedinIn,
      external: true,
    },
    {
      label: "Email",
      href: profile.social.email,
      icon: Mail,
      external: false,
    },
    {
      label: "WhatsApp",
      href: profile.social.whatsapp,
      icon: SiWhatsapp,
      external: true,
    },
    {
      label: "Phone",
      href: profile.social.phone,
      icon: Phone,
      external: false,
    },
  ];

  return (
    <footer className="border-t border-[#241b28] bg-[#070609]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 py-10 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-1.5 sm:items-start">
          <p className="font-mono text-xs text-[#a1a1aa]">
            &copy; {year}{" "}
            <span className="font-semibold text-[#f4f4f5]">
              {profile.fullName}
            </span>
            . Engineered with Next.js, TypeScript &amp; Tailwind CSS.
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenUpdateCv}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#71717a] transition-colors hover:text-[#fb7185]"
            >
              <UploadCloud className="h-3 w-3" />
              Update CV
            </button>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#71717a] transition-colors hover:text-[#fb7185]"
            >
              <Lock className="h-3 w-3" />
              Admin CMS
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {socialItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                aria-label={item.label}
                title={item.label}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#241b28] bg-[#0f0c12] text-[#a1a1aa] transition-all duration-200 hover:border-[#fb7185]/60 hover:text-[#fb7185] hover:shadow-accent-sm"
              >
                <Icon className="h-4 w-4" />
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
