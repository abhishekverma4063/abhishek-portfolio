import { NextResponse } from "next/server";

export const runtime = "nodejs";

export interface GitHubRepoSummary {
  name: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
}

export interface GitHubStatsPayload {
  available: boolean;
  username: string;
  profileUrl: string;
  publicRepos: number;
  followers: number;
  totalStars: number;
  topLanguages: Array<{ name: string; count: number }>;
  recentRepos: GitHubRepoSummary[];
  fetchedAt: string;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const username = (url.searchParams.get("username") || "abhishekverma4063")
    .trim()
    .replace(/[^a-zA-Z0-9-]/g, "");

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "Abhishek Verma-Portfolio",
  };
  if (process.env.GITHUB_TOKEN?.trim()) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN.trim()}`;
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`, {
        headers,
        next: { revalidate: 3600 },
      }),
      fetch(
        `https://api.github.com/users/${username}/repos?sort=updated&per_page=30`,
        {
          headers,
          next: { revalidate: 3600 },
        }
      ),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      throw new Error(`GitHub API responded ${userRes.status}/${reposRes.status}`);
    }

    const user = (await userRes.json()) as {
      login: string;
      html_url: string;
      public_repos: number;
      followers: number;
    };

    const repos = (await reposRes.json()) as Array<{
      name: string;
      description: string | null;
      html_url: string;
      homepage: string | null;
      language: string | null;
      stargazers_count: number;
      forks_count: number;
      updated_at: string;
      fork: boolean;
    }>;

    const ownRepos = repos.filter((r) => !r.fork);
    const totalStars = ownRepos.reduce(
      (sum, r) => sum + (r.stargazers_count || 0),
      0
    );

    const langCounts = new Map<string, number>();
    for (const r of ownRepos) {
      if (!r.language) continue;
      langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
    }

    const topLanguages = Array.from(langCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const recentRepos: GitHubRepoSummary[] = ownRepos.slice(0, 4).map((r) => ({
      name: r.name,
      description: r.description,
      htmlUrl: r.html_url,
      homepage: r.homepage && r.homepage.trim() ? r.homepage : null,
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
      updatedAt: r.updated_at,
    }));

    const payload: GitHubStatsPayload = {
      available: true,
      username: user.login,
      profileUrl: user.html_url,
      publicRepos: user.public_repos,
      followers: user.followers,
      totalStars,
      topLanguages,
      recentRepos,
      fetchedAt: new Date().toISOString(),
    };

    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
      },
    });
  } catch (err) {
    console.warn("[/api/github] Unavailable:", err);
    const fallback: GitHubStatsPayload = {
      available: false,
      username,
      profileUrl: `https://github.com/${username}`,
      publicRepos: 0,
      followers: 0,
      totalStars: 0,
      topLanguages: [],
      recentRepos: [],
      fetchedAt: new Date().toISOString(),
    };
    return NextResponse.json(fallback, { status: 200 });
  }
}
