import { hasStudioAccess } from "@/lib/studio-auth";
import { NextResponse } from "next/server";
import type { GitHubCommitSummary, GitHubRepoSummary } from "@/lib/types";

interface RawGitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  private: boolean;
  stargazers_count: number;
  open_issues_count: number;
  default_branch: string;
  updated_at: string;
  pushed_at: string;
}

interface RawGitHubCommit {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
}

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!await hasStudioAccess(request)) return NextResponse.json({ error: "Studio sign-in required." }, { status: 401, headers: {"Cache-Control":"private, no-store"} });
  const { searchParams } = new URL(request.url);
  const username =
    searchParams.get("username") ||
    process.env.GITHUB_USERNAME ||
    "Troublez905";
  const token =
    process.env.GITHUB_TOKEN || "";

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "Branded-Creations-Dashboard",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const repoEndpoint = token
      ? `https://api.github.com/user/repos?sort=pushed&per_page=30&affiliation=owner,collaborator`
      : `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=30`;

    const repoRes = await fetch(repoEndpoint, {
      headers,
      cache: "no-store",
    });

    if (!repoRes.ok) {
      return NextResponse.json(
        {
          connected: false,
          authenticated: Boolean(token),
          username,
          error: `GitHub API returned ${repoRes.status}: `,
          repos: [],
          recentCommits: [],
        },
        { status: 200 }
      );
    }

    const rawRepos = (await repoRes.json()) as RawGitHubRepo[];
    const repos: GitHubRepoSummary[] = rawRepos.map((r) => ({
      id: r.id,
      name: r.name,
      fullName: r.full_name,
      description: r.description || "",
      url: r.html_url,
      language: r.language,
      isPrivate: r.private,
      stars: r.stargazers_count,
      openIssues: r.open_issues_count,
      defaultBranch: r.default_branch,
      updatedAt: r.updated_at,
      pushedAt: r.pushed_at,
    }));

    // Fetch latest commits from the 5 most recently pushed repos
    const topRepos = repos.slice(0, 5);
    const commitLists = await Promise.all(
      topRepos.map(async (repo): Promise<GitHubCommitSummary[]> => {
        try {
          const cRes = await fetch(
            `https://api.github.com/repos/${repo.fullName}/commits?per_page=3`,
            { headers, cache: "no-store" }
          );
          if (!cRes.ok) return [];
          const commits = (await cRes.json()) as RawGitHubCommit[];
          if (!Array.isArray(commits)) return [];
          return commits.map((c) => ({
            sha: c.sha.slice(0, 7),
            repo: repo.name,
            message: c.commit.message.split("\n")[0],
            author: c.commit.author.name,
            date: c.commit.author.date,
            url: c.html_url,
          }));
        } catch {
          return [];
        }
      })
    );

    const recentCommits = commitLists
      .flat()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 15);

    return NextResponse.json({
      connected: true,
      authenticated: Boolean(token),
      username,
      fetchedAt: new Date().toISOString(),
      repos,
      recentCommits,
    });
  } catch (error) {
    return NextResponse.json({
      connected: false,
      authenticated: Boolean(token),
      username,
      error: error instanceof Error ? error.message : "Failed to reach GitHub API",
      repos: [],
      recentCommits: [],
    });
  }
}
