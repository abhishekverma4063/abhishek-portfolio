"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ExternalLink,
  GitFork,
  GitPullRequest,
  Star,
  Users,
} from "lucide-react";
import { SiGithub } from "react-icons/si";
import type { GitHubStatsPayload } from "@/app/api/github/route";
import { SectionHeading } from "./SectionHeading";

export function GitHubStats({ username }: { username: string }) {
  const [stats, setStats] = useState<GitHubStatsPayload | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/github?username=${encodeURIComponent(username)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GitHubStatsPayload | null) => {
        if (active && data) setStats(data);
      })
      .catch(() => {
        if (active) setStats(null);
      });
    return () => {
      active = false;
    };
  }, [username]);

  return (
    <section
      id="github"
      className="border-b border-white/[0.06] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Open Source Activity"
            title={`GitHub Pulse — @${username}`}
            description="Live public repository activity fetched and cached server-side."
          />
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="cyber-btn-outline shrink-0 text-xs"
          >
            <SiGithub className="h-4 w-4" />
            Open GitHub Profile
          </a>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* KPIs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="cyber-card flex flex-col justify-between p-6 lg:col-span-5"
          >
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/[0.08] bg-[#09070c] p-3.5 text-center">
                <GitPullRequest className="mx-auto mb-1.5 h-4 w-4 text-[#fb7185]" />
                <p className="font-display text-xl font-bold text-[#f4f4f5]">
                  {stats?.available ? stats.publicRepos : "—"}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#71717a]">
                  Repos
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#09070c] p-3.5 text-center">
                <Star className="mx-auto mb-1.5 h-4 w-4 text-[#fb7185]" />
                <p className="font-display text-xl font-bold text-[#f4f4f5]">
                  {stats?.available ? stats.totalStars : "—"}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#71717a]">
                  Stars
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#09070c] p-3.5 text-center">
                <Users className="mx-auto mb-1.5 h-4 w-4 text-[#fb7185]" />
                <p className="font-display text-xl font-bold text-[#f4f4f5]">
                  {stats?.available ? stats.followers : "—"}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#71717a]">
                  Followers
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#09070c] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#f97316]">
                Repository Focus
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#a1a1aa]">
                Active public source code covering full-stack platforms,
                Spring Boot APIs, real-time WebSocket workflows, and responsive
                web showcases.
              </p>
            </div>
          </motion.div>

          {/* Recently Updated Repos — labelled "Code" instead of TypeScript/JavaScript */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {stats?.available && stats.recentRepos.length > 0 ? (
              stats.recentRepos.map((repo) => (
                <a
                  key={repo.name}
                  href={repo.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cyber-card cyber-card-hover group flex flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate font-display text-sm font-bold text-[#f4f4f5] transition-colors group-hover:text-white">
                        {repo.name}
                      </p>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#71717a] group-hover:text-[#fb7185]" />
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#a1a1aa]">
                      {repo.description || "Public repository on GitHub."}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3 font-mono text-[11px] text-[#71717a]">
                    <span className="inline-flex items-center gap-1.5 text-[#fb7185]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#f43f5e]" />
                      Code
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3" /> {repo.stars}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="h-3 w-3" /> {repo.forks}
                      </span>
                    </div>
                  </div>
                </a>
              ))
            ) : (
              <div className="cyber-card flex flex-col items-center justify-center p-8 text-center sm:col-span-2">
                <SiGithub className="h-8 w-8 text-[#fb7185]/80" />
                <p className="mt-3 font-display text-sm font-bold text-[#f4f4f5]">
                  Explore @{username} on GitHub
                </p>
                <p className="mt-1 max-w-sm text-xs text-[#a1a1aa]">
                  Source repositories including{" "}
                  <span className="font-mono text-[#f4f4f5]">
                    velocity-motors
                  </span>{" "}
                  and distributed backend systems.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
