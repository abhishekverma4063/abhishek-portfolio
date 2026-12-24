"use client";

import { useState } from "react";
import { profile as defaultProfile } from "@/data/portfolio";

interface ProfileAvatarProps {
  src?: string;
  alt?: string;
  initials?: string;
  label?: string;
}

/**
 * Circular portrait with a multi-tone crimson-burgundy + deep violet studio glow
 * inspired by editorial FAANG/director dark aesthetics. Fits the uploaded headshot
 * cleanly inside the circle with graceful initials fallback.
 */
export function ProfileAvatar({
  src = defaultProfile.avatarUrl,
  alt = `${defaultProfile.fullName} — ${defaultProfile.headline}`,
  initials = defaultProfile.initials,
  label = defaultProfile.fullName,
}: ProfileAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="relative mx-auto flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80 lg:h-[372px] lg:w-[372px]">
      {/* Multi-layered Crimson Red + Deep Violet Studio Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-14 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 65% 40%, rgba(225, 29, 72, 0.42) 0%, rgba(127, 29, 29, 0.25) 40%, transparent 72%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-12 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 25% 70%, rgba(107, 33, 168, 0.34) 0%, transparent 65%)",
        }}
      />

      {/* Restrained Hairline Orbit Ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-full border border-white/[0.09]"
      />

      {/* Outer Circular Frame */}
      <div
        className="relative h-full w-full overflow-hidden rounded-full p-[3px] shadow-[0_0_55px_-12px_rgba(225,29,72,0.55)]"
        style={{
          background:
            "linear-gradient(145deg, rgba(244, 63, 94, 0.85) 0%, rgba(255, 255, 255, 0.16) 48%, rgba(126, 34, 206, 0.65) 100%)",
        }}
      >
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#0e0b11]">
          {!imageFailed && src ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt}
                onError={() => setImageFailed(true)}
                className="h-full w-full scale-[1.03] rounded-full object-cover object-[50%_18%] brightness-[0.95] contrast-[1.04]"
              />
              {/* Subtle inner vignette blends bright studio backdrop cleanly into dark theme */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  boxShadow:
                    "inset 0 0 38px 6px rgba(10, 7, 13, 0.34), inset 0 -22px 32px -12px rgba(127, 29, 29, 0.25)",
                }}
              />
            </>
          ) : (
            <div className="flex select-none flex-col items-center justify-center">
              <span className="font-display text-6xl font-bold tracking-tight text-[#f4f4f5] sm:text-7xl">
                {initials}
              </span>
              <span className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#a1a1aa]">
                {label}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
