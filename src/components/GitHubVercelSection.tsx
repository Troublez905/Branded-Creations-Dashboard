"use client";

import React, { useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  GitBranch,
  GitCommitHorizontal,
  Globe,
  KeyRound,
  RefreshCw,
  Rocket,
  Terminal,
  XCircle,
} from "lucide-react";
import type {
  DashboardSettings,
  GitHubCommitSummary,
  GitHubRepoSummary,
  VercelDeploymentSummary,
  VercelProjectSummary,
} from "@/lib/types";

interface GitHubVercelSectionProps {
  settings: DashboardSettings;
  repos: GitHubRepoSummary[];
  recentCommits: GitHubCommitSummary[];
  githubConnected: boolean;
  githubAuthenticated: boolean;
  githubError?: string;
  vercelProjects: VercelProjectSummary[];
  vercelDeployments: VercelDeploymentSummary[];
  vercelConnected: boolean;
  vercelNeedsToken: boolean;
  vercelError?: string;
  loadingOps: boolean;
  onRefreshOps: (customTokens?: {
    githubToken?: string;
    vercelToken?: string;
  }) => void;
  onUpdateSettings: (settings: DashboardSettings) => void;
}

export function GitHubVercelSection({
  settings,
  repos,
  recentCommits,
  githubConnected,
  githubAuthenticated,
  githubError,
  vercelProjects,
  vercelDeployments,
  vercelConnected,
  vercelNeedsToken,
  vercelError,
  loadingOps,
  onRefreshOps,
  onUpdateSettings,
}: GitHubVercelSectionProps) {
  const [githubTokenInput, setGithubTokenInput] = useState("");
  const [vercelTokenInput, setVercelTokenInput] = useState("");
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(id);
      setTimeout(() => setCopiedCmd(null), 1800);
    } catch {
      // ignore
    }
  };

  const deployCommands = `git add .
git commit -m "Launch Branded Creations - Dashboard"
git push -u origin main
vercel --prod`;

  return (
    <div className="space-y-6">
      {/* Top Ops Header + Quick Deploy Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/95 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                GitHub &amp; Vercel Command Center
              </h2>
              <p className="text-xs text-zinc-400">
                Linked repo:{" "}
                <a
                  href={`https://github.com/${settings.dashboardRepo}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[#C6FF00] hover:underline"
                >
                  {settings.dashboardRepo}
                </a>{" "}
                • Team:{" "}
                <span className="font-mono text-[#00E5FF]">
                  {settings.vercelTeamSlug}
                </span>
              </p>
            </div>

            <button
              onClick={() =>
                onRefreshOps({
                  githubToken: githubTokenInput.trim() || undefined,
                  vercelToken: vercelTokenInput.trim() || undefined,
                })
              }
              disabled={loadingOps}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C6FF00] px-3.5 py-2 text-xs font-semibold text-black hover:bg-[#d8ff4d] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingOps ? "animate-spin" : ""}`}
              />
              Sync GitHub &amp; Vercel
            </button>
          </div>

          {/* Connection Status Pills */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-800 bg-[#0B0D14] p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-300">
                  GitHub ({settings.githubUsername})
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                    githubConnected
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-rose-500/15 text-rose-400"
                  }`}
                >
                  {githubConnected
                    ? githubAuthenticated
                      ? "AUTH CONNECTED"
                      : "PUBLIC API LIVE"
                    : "OFFLINE"}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-zinc-400">
                {githubError ||
                  `${repos.length} repositories & ${recentCommits.length} recent commits synced.`}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#0B0D14] p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-300">
                  Vercel ({settings.vercelTeamSlug})
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                    vercelConnected
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {vercelConnected
                    ? "LIVE"
                    : vercelNeedsToken
                    ? "NEEDS TOKEN"
                    : "CHECK CONFIG"}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-zinc-400">
                {vercelError ||
                  (vercelConnected
                    ? `${vercelProjects.length} projects & ${vercelDeployments.length} recent builds.`
                    : "Paste a Vercel token below or add VERCEL_TOKEN to .env.local.")}
              </p>
            </div>
          </div>

          {/* Session Token Tester (Optional, never written to repo) */}
          <div className="mt-4 rounded-xl border border-zinc-800/80 bg-[#0B0D14] p-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-zinc-200">
              <KeyRound className="h-3.5 w-3.5 text-[#00E5FF]" />
              Quick Session Tokens (for live testing — or set in Vercel Env Vars)
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="password"
                value={githubTokenInput}
                onChange={(e) => setGithubTokenInput(e.target.value)}
                placeholder="Optional GITHUB_TOKEN (unlocks private repos)"
                className="rounded-lg border border-zinc-800 bg-[#10121A] px-3 py-1.5 font-mono text-xs text-white placeholder-zinc-500 focus:border-[#C6FF00] focus:outline-none"
              />
              <input
                type="password"
                value={vercelTokenInput}
                onChange={(e) => setVercelTokenInput(e.target.value)}
                placeholder="VERCEL_TOKEN (from vercel.com/account/tokens)"
                className="rounded-lg border border-zinc-800 bg-[#10121A] px-3 py-1.5 font-mono text-xs text-white placeholder-zinc-500 focus:border-[#00E5FF] focus:outline-none"
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
              <span>GitHub User:</span>
              <input
                type="text"
                value={settings.githubUsername}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    githubUsername: e.target.value,
                  })
                }
                className="w-32 rounded border border-zinc-800 bg-[#10121A] px-2 py-0.5 font-mono text-[11px] text-zinc-200"
              />
              <span>Team ID:</span>
              <input
                type="text"
                value={settings.vercelTeamId}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    vercelTeamId: e.target.value,
                  })
                }
                className="w-56 rounded border border-zinc-800 bg-[#10121A] px-2 py-0.5 font-mono text-[11px] text-zinc-200"
              />
            </div>
          </div>
        </div>

        {/* Right: Ship to GitHub & Vercel Right Away */}
        <div className="rounded-2xl border border-[#C6FF00]/30 bg-[#10121A]/95 p-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Rocket className="h-4 w-4 text-[#C6FF00]" />
            <h3 className="text-sm font-semibold text-white">
              Ship Dashboard to GitHub &amp; Vercel
            </h3>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Your local repo is already pointed at{" "}
            <span className="font-mono text-zinc-200">
              {settings.dashboardRepo}
            </span>
            . Push and deploy in one step:
          </p>

          <div className="mt-3 rounded-xl border border-zinc-800 bg-[#07080C] p-3 font-mono text-[11px] text-[#C6FF00]">
            <div className="mb-2 flex items-center justify-between text-zinc-500">
              <span className="inline-flex items-center gap-1">
                <Terminal className="h-3 w-3" /> PowerShell / Terminal
              </span>
              <button
                onClick={() => handleCopy("deploy", deployCommands)}
                className="inline-flex items-center gap-1 text-zinc-300 hover:text-[#C6FF00]"
              >
                {copiedCmd === "deploy" ? (
                  <>
                    <Check className="h-3 w-3" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copy
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto whitespace-pre leading-relaxed">
              {deployCommands}
            </pre>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={`https://github.com/${settings.dashboardRepo}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200 hover:border-[#C6FF00] hover:text-[#C6FF00]"
            >
              Open GitHub Repo <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://vercel.com/new"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200 hover:border-[#00E5FF] hover:text-[#00E5FF]"
            >
              Import in Vercel <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://vercel.com/account/tokens"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200 hover:border-[#FF2A85] hover:text-[#FF2A85]"
            >
              Create Vercel Token <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Split: GitHub Repos + Vercel Deployments */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* GitHub Repositories */}
        <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/95 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-[#C6FF00]" />
              <h3 className="text-sm font-semibold text-white">
                GitHub Repositories ({repos.length})
              </h3>
            </div>
            <span className="font-mono text-[11px] text-zinc-500">
              Sorted by latest push
            </span>
          </div>

          <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
            {repos.map((repo) => (
              <a
                key={repo.id}
                href={repo.url}
                target="_blank"
                rel="noreferrer"
                className="block rounded-xl border border-zinc-800/80 bg-[#0B0D14] p-3.5 transition hover:border-[#C6FF00]/50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">
                        {repo.name}
                      </span>
                      {repo.language && (
                        <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-[#00E5FF]">
                          {repo.language}
                        </span>
                      )}
                    </div>
                    {repo.description && (
                      <p className="mt-1 line-clamp-2 text-[11px] text-zinc-400">
                        {repo.description}
                      </p>
                    )}
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-zinc-500">
                  <span>branch: {repo.defaultBranch}</span>
                  <span>
                    pushed {new Date(repo.pushedAt).toLocaleDateString()}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Vercel Projects & Deployments */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/95 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#00E5FF]" />
                <h3 className="text-sm font-semibold text-white">
                  Vercel Deployments ({vercelDeployments.length})
                </h3>
              </div>
              <span className="font-mono text-[11px] text-zinc-500">
                {settings.vercelTeamSlug}
              </span>
            </div>

            {vercelDeployments.length > 0 ? (
              <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {vercelDeployments.map((dep) => (
                  <a
                    key={dep.uid}
                    href={dep.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800/80 bg-[#0B0D14] p-3 text-xs transition hover:border-[#00E5FF]/50"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {dep.state === "READY" ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        ) : dep.state === "ERROR" ? (
                          <XCircle className="h-3.5 w-3.5 text-rose-400" />
                        ) : (
                          <Clock className="h-3.5 w-3.5 text-amber-400" />
                        )}
                        <span className="truncate font-semibold text-white">
                          {dep.name}
                        </span>
                        <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] uppercase text-zinc-300">
                          {dep.target}
                        </span>
                      </div>
                      {dep.commitMessage && (
                        <p className="mt-1 truncate text-[11px] text-zinc-400">
                          {dep.commitMessage}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                      {new Date(dep.createdAt).toLocaleDateString()}
                    </span>
                  </a>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-xs text-zinc-400">
                No Vercel deployments loaded yet. Add{" "}
                <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-[#00E5FF]">
                  VERCEL_TOKEN
                </code>{" "}
                in the box above or in <code className="text-zinc-200">.env.local</code>{" "}
                and click <strong>Sync GitHub &amp; Vercel</strong>.
              </div>
            )}
          </div>

          {/* Recent Commits Stream */}
          <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/95 p-5">
            <div className="mb-3 flex items-center gap-2">
              <GitCommitHorizontal className="h-4 w-4 text-[#FF2A85]" />
              <h3 className="text-sm font-semibold text-white">
                Recent Commit Stream
              </h3>
            </div>
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {recentCommits.map((c) => (
                <a
                  key={`${c.repo}-${c.sha}`}
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-lg border border-zinc-800/70 bg-[#0B0D14] px-3 py-2 text-xs hover:border-zinc-600"
                >
                  <div className="truncate font-medium text-zinc-100">
                    {c.message}
                  </div>
                  <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-zinc-500">
                    <span>
                      {c.repo} • {c.sha}
                    </span>
                    <span>{new Date(c.date).toLocaleDateString()}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
