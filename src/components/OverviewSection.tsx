"use client";

import React, { useState } from "react";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileCode2,
  Flame,
  FolderGit2,
  GitCommitHorizontal,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  Trash2,
} from "lucide-react";
import { cardArt, LiveSiteLink } from "./ProjectCardVisuals";
import { computeProjectProgress } from "@/lib/seed-data";
import type {
  DashboardState,
  GitHubCommitSummary,
  LocalFileEntry,
  StudioProject,
} from "@/lib/types";

interface OverviewSectionProps {
  state: DashboardState;
  localFiles: LocalFileEntry[];
  localScanAvailable: boolean;
  recentCommits: GitHubCommitSummary[];
  onSelectProject: (projectId: string) => void;
  onNavigate: (tab: "projects" | "prompts" | "news" | "ops") => void;
  onUpdatePriorities: (priorities: string[]) => void;
}

function formatRelative(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function OverviewSection({
  state,
  localFiles,
  localScanAvailable,
  recentCommits,
  onSelectProject,
  onNavigate,
  onUpdatePriorities,
}: OverviewSectionProps) {
  const [newPriority, setNewPriority] = useState("");

  const projects = state.projects;
  const avgProgress = projects.length
    ? Math.round(
        projects.reduce((sum, p) => sum + computeProjectProgress(p), 0) /
          projects.length
      )
    : 0;

  const allTasks = projects.flatMap((p) => p.tasks);
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const now = Date.now();
  const velocity = [3, 2, 1, 0].map(offset => {
    const start = now - (offset + 1) * weekMs, end = now - offset * weekMs;
    return { label: offset === 0 ? "Last 7 days" : (offset * 7) + "–" + ((offset + 1) * 7) + " days ago",
      count: allTasks.filter(t => t.status === "done" && t.completedAt && Date.parse(t.completedAt) > start && Date.parse(t.completedAt) <= end).length };
  });
  const oldestBlockers = projects.flatMap(p => p.tasks.filter(t => t.status === "blocked")
    .map(t => ({ ...t, projectName: p.name, projectId: p.id })))
    .sort((a,b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)).slice(0, 4);

  const doneTasks = allTasks.filter((t) => t.status === "done").length;
  const remainingTasks = allTasks.filter((t) => t.status !== "done").length;
  const blockedTasks = allTasks.filter((t) => t.status === "blocked").length;

  const totalImprovements = projects.reduce(
    (sum, p) => sum + p.improvements.filter((i) => i.status !== "applied").length,
    0
  );
  const queuedPrompts = state.prompts.filter(
    (p) => p.status === "queued" || p.status === "draft"
  ).length;

  // Group average progress by category
  const categoryMap = new Map<string, { count: number; totalPct: number }>();
  for (const p of projects) {
    const entry = categoryMap.get(p.category) || { count: 0, totalPct: 0 };
    entry.count += 1;
    entry.totalPct += computeProjectProgress(p);
    categoryMap.set(p.category, entry);
  }
  const categoryStats = Array.from(categoryMap.entries()).map(([cat, val]) => ({
    category: cat,
    count: val.count,
    avg: Math.round(val.totalPct / val.count),
  }));

  // Combine newest additions from studio projects
  const newestProjectAdditions = projects
    .flatMap((p) =>
      p.recentAdditions.map((a) => ({
        ...a,
        projectName: p.name,
        projectId: p.id,
        accent: p.accent,
      }))
    )
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
    .slice(0, 6);

  const handleAddPriority = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPriority.trim()) return;
    onUpdatePriorities([...state.settings.focusPriorities, newPriority.trim()]);
    setNewPriority("");
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-zinc-800 bg-[#08090D] bg-cover bg-center px-6 py-10 sm:py-16"
        style={{ backgroundImage: 'linear-gradient(90deg,rgba(8,9,13,.94),rgba(8,9,13,.35)), url("/graphics/hero-banner.png")' }}>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#C6FF00]">Branded Creations</p>
        <h2 className="mt-2 text-2xl font-bold text-white sm:text-4xl">Studio Command Center</h2>
        <p className="mt-2 max-w-md text-sm text-zinc-200">Projects, production progress, and the work that needs your attention.</p>
      </header>
      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative overflow-hidden rounded-2xl border border-zinc-800/80 bg-[#10121A]/90 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Studio Completion
            </span>
            <TrendingUp className="h-4 w-4 text-[#C6FF00]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-white">
              {avgProgress}%
            </span>
            <span className="text-xs text-[#C6FF00]">
              across {projects.length} projects
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#C6FF00] to-[#00E5FF] transition-all duration-500"
              style={{ width: `${avgProgress}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/90 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Done vs To-Do
            </span>
            <CheckCircle2 className="h-4 w-4 text-[#00E5FF]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-white">
              {doneTasks}
            </span>
            <span className="text-sm text-zinc-400">done</span>
            <span className="text-zinc-600">/</span>
            <span className="font-mono text-xl font-semibold text-amber-400">
              {remainingTasks}
            </span>
            <span className="text-sm text-zinc-400">open</span>
          </div>
          <p className="mt-2 text-xs text-zinc-400">
            {blockedTasks > 0
              ? `${blockedTasks} blocked item(s) need attention`
              : "Zero blockers — pipeline clear"}
          </p>
        </div>

        <button
          onClick={() => onNavigate("prompts")}
          className="group rounded-2xl border border-zinc-800/80 bg-[#10121A]/90 p-5 text-left transition hover:border-[#FF2A85]/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Prompt & Change Queue
            </span>
            <Sparkles className="h-4 w-4 text-[#FF2A85]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-white">
              {queuedPrompts}
            </span>
            <span className="text-xs text-zinc-400">
              active prompts ready
            </span>
          </div>
          <p className="mt-2 flex items-center gap-1 text-xs text-[#FF2A85] group-hover:underline">
            Open Prompt Studio <ArrowUpRight className="h-3.5 w-3.5" />
          </p>
        </button>

        <button
          onClick={() => onNavigate("projects")}
          className="group rounded-2xl border border-zinc-800/80 bg-[#10121A]/90 p-5 text-left transition hover:border-amber-400/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Upgrade Radar
            </span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-white">
              {totalImprovements}
            </span>
            <span className="text-xs text-zinc-400">
              improvements queued
            </span>
          </div>
          <p className="mt-2 flex items-center gap-1 text-xs text-amber-400 group-hover:underline">
            Review project upgrades <ArrowUpRight className="h-3.5 w-3.5" />
          </p>
        </button>
      </div>

      <section className="rounded-2xl border border-zinc-800 bg-[#10121A] p-5">
        <h2 className="mb-3 font-semibold text-white">Studio Velocity</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          <div><h3 className="mb-2 text-xs font-semibold text-[#C6FF00]">Tasks completed per week</h3>
            {velocity.map(week => <div key={week.label} className="mb-2 text-xs text-zinc-300"><div className="flex justify-between gap-2"><span>{week.label}</span><span>{week.count}</span></div><progress aria-label={week.label + " completed tasks"} max={Math.max(1, ...velocity.map(w => w.count))} value={week.count} className="h-2 w-full accent-lime-300" /></div>)}
          </div>
          <div><h3 className="mb-2 text-xs font-semibold text-[#00E5FF]">Project progress</h3>
            {projects.map(p => { const pct = Math.max(0, Math.min(100, computeProjectProgress(p))); return <div key={p.id} className="mb-2">
              <div className="flex justify-between gap-1 text-xs text-zinc-300"><span>{p.name}</span><span>{pct}%</span></div>
              <progress aria-label={p.name + " progress"} max={100} value={pct} className="h-2 w-full accent-cyan-300" />
            </div>; })}
          </div>
          <div><h3 className="mb-2 text-xs font-semibold text-amber-400">Oldest blocked tasks</h3>
            {oldestBlockers.length === 0 && <p className="text-xs text-zinc-400">Nothing blocked.</p>}
            {oldestBlockers.map(task => <button key={task.projectId + ":" + task.id} onClick={() => onSelectProject(task.projectId)}
              className="mb-2 block text-left text-xs text-zinc-300 hover:text-white">{task.title} <span className="block text-zinc-400">{task.projectName} · Created {formatRelative(task.createdAt)}</span></button>)}
          </div>
        </div>
      </section>
      {/* Middle Row: Project % Matrix + Today's Focus */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Project % Progress Matrix */}
        <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/90 p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">
                Active Projects &amp; % Variables
              </h2>
              <p className="text-xs text-zinc-400">
                Click any project to manage Done/To-Do tasks, % sliders, and
                improvements
              </p>
            </div>
            <button
              onClick={() => onNavigate("projects")}
              className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-[#C6FF00] hover:text-[#C6FF00]"
            >
              Manage All
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {projects.map((project: StudioProject) => {
              const pct = computeProjectProgress(project);
              const done = project.tasks.filter((t) => t.status === "done").length;
              const open = project.tasks.length - done;

              return (
                <div key={project.id}>
                <button
                  style={cardArt(project.id)}
                  onClick={() => onSelectProject(project.id)}
                  className="group flex w-full flex-col justify-between rounded-xl border border-zinc-800/90 bg-[#0B0D14] p-4 text-left transition hover:border-zinc-600 hover:bg-[#131622]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: project.accent }}
                        />
                        <h3 className="text-sm font-semibold text-white group-hover:text-[#C6FF00]">
                          {project.name}
                        </h3>
                      </div>
                      <span className="mt-1 inline-block text-[11px] text-zinc-400">
                        {project.category} • {project.status}
                      </span>
                    </div>
                    <span className="font-mono text-lg font-bold text-white">
                      {pct}%
                    </span>
                  </div>

                  <div className="mt-3 space-y-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: project.accent,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                      <span>
                        <strong className="text-emerald-400">{done}</strong> done
                        • <strong className="text-amber-300">{open}</strong>{" "}
                        to-do
                      </span>
                      <span className="font-mono text-zinc-500">
                        Art {project.metrics.artProgress}% | Code{" "}
                        {project.metrics.codeProgress}%
                      </span>
                    </div>
                  </div>
                </button>
                  <LiveSiteLink project={project} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Studio Focus + Category Breakdown */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/90 p-5">
            <div className="mb-3 flex items-center gap-2">
              <Target className="h-4 w-4 text-[#C6FF00]" />
              <h2 className="text-base font-semibold text-white">
                Studio Focus Priorities
              </h2>
            </div>
            <ul className="space-y-2">
              {state.settings.focusPriorities.map((item, idx) => (
                <li
                  key={`${item}-${idx}`}
                  className="group flex items-start justify-between gap-2 rounded-lg border border-zinc-800/80 bg-[#0B0D14] px-3 py-2 text-xs text-zinc-200"
                >
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 font-mono text-[10px] font-bold text-[#C6FF00]">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </div>
                  <button
                    onClick={() =>
                      onUpdatePriorities(
                        state.settings.focusPriorities.filter(
                          (_, i) => i !== idx
                        )
                      )
                    }
                    className="opacity-0 text-zinc-500 transition hover:text-rose-400 group-hover:opacity-100"
                    title="Remove priority"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <form onSubmit={handleAddPriority} className="mt-3 flex gap-2">
              <input
                type="text"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                placeholder="Add next studio priority..."
                className="w-full rounded-lg border border-zinc-800 bg-[#0B0D14] px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:border-[#C6FF00] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#C6FF00] px-2.5 py-1.5 text-xs font-semibold text-black transition hover:bg-[#d8ff4d]"
                title="Add priority"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/90 p-5">
            <h2 className="mb-3 text-sm font-semibold text-white">
              Category Health
            </h2>
            <div className="space-y-3">
              {categoryStats.map((c) => (
                <div key={c.category}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-zinc-300">
                      {c.category}{" "}
                      <span className="text-zinc-500">({c.count})</span>
                    </span>
                    <span className="font-mono text-zinc-200">{c.avg}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-[#00E5FF]"
                      style={{ width: `${c.avg}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Newest Added Stuff (Local Files + GitHub Commits + Studio Additions) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/90 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCode2 className="h-4 w-4 text-[#00E5FF]" />
              <h2 className="text-base font-semibold text-white">
                Newest Added Stuff (Local Workspace)
              </h2>
            </div>
            <span className="rounded-full border border-zinc-700 px-2.5 py-0.5 font-mono text-[10px] text-zinc-300">
              {localScanAvailable ? "LIVE LOCAL SCAN" : "CLOUD MODE"}
            </span>
          </div>

          {localScanAvailable && localFiles.length > 0 ? (
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {localFiles.slice(0, 14).map((f) => (
                <div
                  key={`${f.projectFolder}/${f.relativePath}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800/70 bg-[#0B0D14] px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-zinc-100">
                      {f.fileName}
                    </div>
                    <div className="truncate font-mono text-[11px] text-zinc-500">
                      {f.projectFolder} / {f.relativePath}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono text-[10px] text-[#00E5FF]">
                      {formatRelative(f.modifiedAt)}
                    </div>
                    <div className="text-[10px] text-zinc-500">
                      {(f.sizeBytes / 1024).toFixed(1)} KB
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {newestProjectAdditions.map((a) => (
                <button
                  key={a.id}
                  onClick={() => onSelectProject(a.projectId)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-zinc-800/70 bg-[#0B0D14] px-3 py-2.5 text-left text-xs transition hover:border-zinc-600"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-zinc-100">
                      {a.title}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {a.projectName}
                      {a.note ? ` • ${a.note}` : ""}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                    {formatRelative(a.timestamp)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/90 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GitCommitHorizontal className="h-4 w-4 text-[#C6FF00]" />
              <h2 className="text-base font-semibold text-white">
                Latest GitHub Activity
              </h2>
            </div>
            <button
              onClick={() => onNavigate("ops")}
              className="flex items-center gap-1 text-xs text-[#C6FF00] hover:underline"
            >
              GitHub &amp; Vercel Ops <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentCommits.length > 0 ? (
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {recentCommits.slice(0, 10).map((c) => (
                <a
                  key={`${c.repo}-${c.sha}`}
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start justify-between gap-3 rounded-lg border border-zinc-800/70 bg-[#0B0D14] px-3 py-2 text-xs transition hover:border-[#C6FF00]/50"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-zinc-100">
                      {c.message}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-zinc-400">
                      <FolderGit2 className="h-3 w-3 text-[#C6FF00]" />
                      <span>{c.repo}</span>
                      <span className="text-zinc-600">•</span>
                      <span>{c.sha}</span>
                    </div>
                  </div>
                  <span className="flex shrink-0 items-center gap-1 font-mono text-[10px] text-zinc-500">
                    <Clock className="h-3 w-3" />
                    {formatRelative(c.date)}
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 text-center">
              <Activity className="mb-2 h-6 w-6 text-zinc-600" />
              <p className="text-xs text-zinc-400">
                Loading recent commits for {state.settings.githubUsername}...
              </p>
              <button
                onClick={() => onNavigate("ops")}
                className="mt-2 text-xs font-medium text-[#C6FF00] hover:underline"
              >
                Configure GitHub &amp; Vercel connection
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
