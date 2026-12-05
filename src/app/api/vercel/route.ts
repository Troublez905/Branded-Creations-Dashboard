import { hasStudioAccess } from "@/lib/studio-auth";
import { NextResponse } from "next/server";
import type {
  VercelDeploymentSummary,
  VercelProjectSummary,
} from "@/lib/types";

interface RawVercelProject {
  id: string;
  name: string;
  framework: string | null;
  updatedAt: number;
  link?: {
    repo?: string;
    org?: string;
  };
  latestDeployments?: Array<{
    url?: string;
    readyState?: string;
  }>;
}

interface RawVercelDeployment {
  uid: string;
  name: string;
  url: string;
  state?: string;
  readyState?: string;
  target?: string;
  createdAt: number;
  meta?: {
    githubCommitMessage?: string;
    githubCommitRef?: string;
  };
}

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!await hasStudioAccess(request)) return NextResponse.json({ error: "Studio sign-in required." }, { status: 401, headers: {"Cache-Control":"private, no-store"} });
  const { searchParams } = new URL(request.url);
  const token =
    process.env.VERCEL_TOKEN || "";
  const teamId =
    searchParams.get("teamId") ||
    process.env.VERCEL_TEAM_ID ||
    "team_5GUqQSRO2AxC4jHzUF4mH7xQ";

  if (!token) {
    return NextResponse.json({
      connected: false,
      needsToken: true,
      teamId,
      message:
        "Add VERCEL_TOKEN to .env.local (or Vercel Project Environment Variables) to stream live projects and deployments.",
      projects: [],
      deployments: [],
    });
  }

  const headers = {
    Authorization: `Bearer ${token}`,
  };
  const teamQuery = teamId ? `&teamId=${encodeURIComponent(teamId)}` : "";

  try {
    const [projRes, depRes] = await Promise.all([
      fetch(`https://api.vercel.com/v9/projects?limit=20${teamQuery}`, {
        headers,
        cache: "no-store",
      }),
      fetch(`https://api.vercel.com/v6/deployments?limit=15${teamQuery}`, {
        headers,
        cache: "no-store",
      }),
    ]);

    if (!projRes.ok) {
      return NextResponse.json({
        connected: false,
        needsToken: false,
        teamId,
        error: `Vercel API returned ${projRes.status}: `,
        projects: [],
        deployments: [],
      });
    }

    const projData = (await projRes.json()) as { projects?: RawVercelProject[] };
    const depData = depRes.ok
      ? ((await depRes.json()) as { deployments?: RawVercelDeployment[] })
      : { deployments: [] };

    const projects: VercelProjectSummary[] = (projData.projects || []).map(
      (p) => ({
        id: p.id,
        name: p.name,
        framework: p.framework,
        updatedAt: new Date(p.updatedAt).toISOString(),
        repo:
          p.link?.org && p.link?.repo
            ? `${p.link.org}/${p.link.repo}`
            : p.link?.repo,
        latestUrl: p.latestDeployments?.[0]?.url
          ? `https://${p.latestDeployments[0].url}`
          : undefined,
        latestState: p.latestDeployments?.[0]?.readyState,
      })
    );

    const deployments: VercelDeploymentSummary[] = (
      depData.deployments || []
    ).map((d) => ({
      uid: d.uid,
      name: d.name,
      url: d.url.startsWith("http") ? d.url : `https://${d.url}`,
      state: d.readyState || d.state || "UNKNOWN",
      target: d.target || "preview",
      createdAt: new Date(d.createdAt).toISOString(),
      commitMessage: d.meta?.githubCommitMessage,
      branch: d.meta?.githubCommitRef,
    }));

    return NextResponse.json({
      connected: true,
      needsToken: false,
      teamId,
      fetchedAt: new Date().toISOString(),
      projects,
      deployments,
    });
  } catch (error) {
    return NextResponse.json({
      connected: false,
      needsToken: false,
      teamId,
      error:
        error instanceof Error ? error.message : "Failed to connect to Vercel API",
      projects: [],
      deployments: [],
    });
  }
}
