"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRightCircle,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Flame,
  FolderOpen,
  GitBranch,
  Plus,
  Sliders,
  Sparkles,
  Trash2,
} from "lucide-react";
import { cardArt, LiveSiteLink } from "./ProjectCardVisuals";
import { computeProjectProgress } from "@/lib/seed-data";
import type {
  LocalFileEntry,
  Priority,
  ProjectCategory,
  ProjectImprovement,
  ProjectStatus,
  ProjectTask,
  RecentAddition,
  StudioProject,
  TaskStatus,
} from "@/lib/types";

interface ProjectsSectionProps {
  projects: StudioProject[];
  selectedProjectId: string | null;
  onSelectProject: (id: string) => void;
  onUpdateProject: (updated: StudioProject) => void;
  onAddProject: (project: StudioProject) => void;
  onDeleteProject: (id: string) => void;
  onSendToPromptStudio: (prefill: {
    projectId: string;
    title: string;
    body: string;
  }) => void;
}

const CATEGORIES: ProjectCategory[] = [
  "Game Dev",
  "NFT & Art",
  "Web Platform",
  "Crypto & Trading",
  "Media & Brand",
  "AI & Tools",
];

const STATUSES: ProjectStatus[] = [
  "Active",
  "In Polish",
  "Planning",
  "Live",
  "Paused",
];

const ACCENT_PALETTE = [
  "#C6FF00",
  "#00E5FF",
  "#FF2A85",
  "#FFB800",
  "#A855F7",
  "#10B981",
  "#F97316",
  "#38BDF8",
];

const TASK_COLUMNS: readonly [TaskStatus, string][] = [
  ["todo", "To-Do"], ["in_progress", "In Progress"], ["blocked", "Blocked"], ["done", "Done"],
];

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  todo: "in_progress",
  in_progress: "done",
  done: "todo",
  blocked: "in_progress",
};

export function ProjectsSection({
  projects,
  selectedProjectId,
  onSelectProject,
  onUpdateProject,
  onAddProject,
  onDeleteProject,
  onSendToPromptStudio,
}: ProjectsSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [showNewProjectForm, setShowNewProjectForm] = useState(false);

  // New project form state
  const [newName, setNewName] = useState("");
  const [newTagline, setNewTagline] = useState("");
  const [newCategory, setNewCategory] = useState<ProjectCategory>("Game Dev");
  const [newRepo, setNewRepo] = useState("");
  const [newFolder, setNewFolder] = useState("");

  // Task form state
  const [taskView, setTaskView] = useState<"list" | "board">("list");
  const [localResult, setLocalResult] = useState<{ folder: string; files: LocalFileEntry[]; available: boolean } | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskPriority, setTaskPriority] = useState<Priority>("high");

  // Improvement form state
  const [impTitle, setImpTitle] = useState("");
  const [impDetail, setImpDetail] = useState("");
  const [impImpact, setImpImpact] = useState<"high" | "medium" | "low">("high");
  const [impEffort, setImpEffort] = useState<"low" | "medium" | "high">("low");

  // Recent addition form state
  const [addTitle, setAddTitle] = useState("");
  const [addType, setAddType] = useState<RecentAddition["type"]>("code");
  const [addNote, setAddNote] = useState("");

  const filteredProjects =
    categoryFilter === "ALL"
      ? projects
      : projects.filter((p) => p.category === categoryFilter);

  const activeProject =
    projects.find((p) => p.id === selectedProjectId) ||
    filteredProjects[0] ||
    projects[0] ||
    null;

  const folder = activeProject?.localFolder;
  useEffect(() => {
    if (!folder) return;
    const abort = new AbortController();
    const url = "/api/local-scan?folder=" + encodeURIComponent(folder);
    fetch(url, { signal: abort.signal, cache: "no-store" })
      .then(async (response) => response.ok ? response.json() : { available: false, files: [] })
      .then((data) => setLocalResult({ folder, available: !!data.available, files: data.files || [] }))
      .catch(() => { if (!abort.signal.aborted) setLocalResult({ folder, available: false, files: [] }); });
    return () => abort.abort();
  }, [folder]);

  const moveTask = (id: string, status: TaskStatus) => {
    if (!activeProject || !activeProject.tasks.some(t => t.id === id && t.status !== status)) return;
    const now = new Date().toISOString();
    onUpdateProject({ ...activeProject, updatedAt: now, tasks: activeProject.tasks.map(t =>
      t.id === id ? { ...t, status, completedAt: status === "done" ? now : undefined } : t
    ) });
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const id = `${newName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;
    const created: StudioProject = {
      id,
      name: newName.trim(),
      tagline: newTagline.trim() || "New Branded Creations project.",
      category: newCategory,
      status: "Active",
      accent: ACCENT_PALETTE[projects.length % ACCENT_PALETTE.length],
      progressMode: "auto",
      manualProgress: 0,
      metrics: {
        artProgress: 10,
        codeProgress: 10,
        qaProgress: 0,
        deployReadiness: 0,
      },
      githubRepo: newRepo.trim() || undefined,
      localFolder: newFolder.trim() || undefined,
      owner: "Casper & Trouble",
      updatedAt: new Date().toISOString(),
      tasks: [
        {
          id: `${id}-t1`,
          title: "Define initial scope, assets, and milestone checklist",
          status: "todo",
          priority: "high",
          createdAt: new Date().toISOString(),
        },
      ],
      improvements: [],
      recentAdditions: [
        {
          id: `${id}-a1`,
          title: "Project initialized in Branded Creations Dashboard",
          type: "milestone",
          timestamp: new Date().toISOString(),
        },
      ],
    };
    onAddProject(created);
    onSelectProject(created.id);
    setNewName("");
    setNewTagline("");
    setNewRepo("");
    setNewFolder("");
    setShowNewProjectForm(false);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !taskTitle.trim()) return;
    const task: ProjectTask = {
      id: `task-${Date.now().toString(36)}`,
      title: taskTitle.trim(),
      status: "todo",
      priority: taskPriority,
      createdAt: new Date().toISOString(),
    };
    onUpdateProject({
      ...activeProject,
      updatedAt: new Date().toISOString(),
      tasks: [task, ...activeProject.tasks],
    });
    setTaskTitle("");
  };

  const handleCycleTaskStatus = (taskId: string) => {
    if (!activeProject) return;
    const now = new Date().toISOString();
    onUpdateProject({
      ...activeProject,
      updatedAt: now,
      tasks: activeProject.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const next = NEXT_STATUS[t.status];
        return {
          ...t,
          status: next,
          completedAt: next === "done" ? now : undefined,
        };
      }),
    });
  };

  const handleSetTaskBlocked = (taskId: string) => {
    if (!activeProject) return;
    onUpdateProject({
      ...activeProject,
      updatedAt: new Date().toISOString(),
      tasks: activeProject.tasks.map((t) =>
        t.id === taskId
          ? { ...t, status: t.status === "blocked" ? "todo" : "blocked" }
          : t
      ),
    });
  };

  const handleDeleteTask = (taskId: string) => {
    if (!activeProject) return;
    onUpdateProject({
      ...activeProject,
      updatedAt: new Date().toISOString(),
      tasks: activeProject.tasks.filter((t) => t.id !== taskId),
    });
  };

  const handleAddImprovement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !impTitle.trim()) return;
    const imp: ProjectImprovement = {
      id: `imp-${Date.now().toString(36)}`,
      title: impTitle.trim(),
      detail: impDetail.trim() || "Optimization / polish upgrade.",
      impact: impImpact,
      effort: impEffort,
      status: "idea",
      createdAt: new Date().toISOString(),
    };
    onUpdateProject({
      ...activeProject,
      updatedAt: new Date().toISOString(),
      improvements: [imp, ...activeProject.improvements],
    });
    setImpTitle("");
    setImpDetail("");
  };

  const handlePromoteImprovementToTask = (imp: ProjectImprovement) => {
    if (!activeProject) return;
    const now = new Date().toISOString();
    const task: ProjectTask = {
      id: `task-${Date.now().toString(36)}`,
      title: `[Upgrade] ${imp.title}`,
      status: "todo",
      priority: imp.impact === "high" ? "high" : "medium",
      createdAt: now,
    };
    onUpdateProject({
      ...activeProject,
      updatedAt: now,
      tasks: [task, ...activeProject.tasks],
      improvements: activeProject.improvements.map((i) =>
        i.id === imp.id ? { ...i, status: "planned" } : i
      ),
    });
  };

  const handleToggleImprovementApplied = (impId: string) => {
    if (!activeProject) return;
    onUpdateProject({
      ...activeProject,
      updatedAt: new Date().toISOString(),
      improvements: activeProject.improvements.map((i) =>
        i.id === impId
          ? { ...i, status: i.status === "applied" ? "idea" : "applied" }
          : i
      ),
    });
  };

  const handleAddRecentAddition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !addTitle.trim()) return;
    const entry: RecentAddition = {
      id: `add-${Date.now().toString(36)}`,
      title: addTitle.trim(),
      type: addType,
      timestamp: new Date().toISOString(),
      note: addNote.trim() || undefined,
    };
    onUpdateProject({
      ...activeProject,
      updatedAt: entry.timestamp,
      recentAdditions: [entry, ...activeProject.recentAdditions],
    });
    setAddTitle("");
    setAddNote("");
  };

  const activePct = activeProject ? computeProjectProgress(activeProject) : 0;

  return (
    <div className="space-y-6">
      {/* Top Filter & Create Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setCategoryFilter("ALL")}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              categoryFilter === "ALL"
                ? "bg-[#C6FF00] text-black"
                : "border border-zinc-800 bg-[#10121A] text-zinc-300 hover:border-zinc-600"
            }`}
          >
            All ({projects.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = projects.filter((p) => p.category === cat).length;
            if (count === 0) return null;
            return (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  categoryFilter === cat
                    ? "bg-[#C6FF00] text-black"
                    : "border border-zinc-800 bg-[#10121A] text-zinc-300 hover:border-zinc-600"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setShowNewProjectForm((v) => !v)}
          className="flex items-center gap-1.5 rounded-xl bg-[#C6FF00] px-3.5 py-2 text-xs font-semibold text-black transition hover:bg-[#d8ff4d]"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </div>

      {showNewProjectForm && (
        <form
          onSubmit={handleCreateProject}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-[#C6FF00]/40 bg-[#10121A] p-4 md:grid-cols-3"
        >
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Project Name (e.g. 404 KiDZ Apparel Drop)"
            className="rounded-lg border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#C6FF00] focus:outline-none"
          />
          <input
            type="text"
            value={newTagline}
            onChange={(e) => setNewTagline(e.target.value)}
            placeholder="Short summary / goal"
            className="rounded-lg border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#C6FF00] focus:outline-none"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as ProjectCategory)}
            className="rounded-lg border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white focus:border-[#C6FF00] focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newRepo}
            onChange={(e) => setNewRepo(e.target.value)}
            placeholder="GitHub repo (e.g. Troublez905/my-repo)"
            className="rounded-lg border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#C6FF00] focus:outline-none"
          />
          <input
            type="text"
            value={newFolder}
            onChange={(e) => setNewFolder(e.target.value)}
            placeholder="Local folder name (optional)"
            className="rounded-lg border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#C6FF00] focus:outline-none"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewProjectForm(false)}
              className="rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#C6FF00] px-4 py-2 text-xs font-semibold text-black hover:bg-[#d8ff4d]"
            >
              Create Project
            </button>
          </div>
        </form>
      )}

      {/* Main Split: Project Selector + Active Project Command Deck */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Sidebar List */}
        <div className="space-y-2.5 xl:col-span-4">
          {filteredProjects.map((project) => {
            const pct = computeProjectProgress(project);
            const selected = activeProject?.id === project.id;
            const done = project.tasks.filter((t) => t.status === "done").length;

            return (
              <div key={project.id} className="relative">
              <button
                style={cardArt(project.id)}
                onClick={() => onSelectProject(project.id)}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  selected
                    ? "border-[#C6FF00]/70 bg-[#141724] shadow-[0_0_24px_rgba(198,255,0,0.08)]"
                    : "border-zinc-800/80 bg-[#10121A]/90 hover:border-zinc-700"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: project.accent }}
                      />
                      <span className="truncate text-sm font-semibold text-white">
                        {project.name}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-zinc-400">
                      {project.tagline}
                    </p>
                  </div>
                  <span className="font-mono text-base font-bold text-white">
                    {pct}%
                  </span>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: project.accent }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-400">
                  <span>
                    {done}/{project.tasks.length} tasks done
                  </span>
                  <span className="rounded bg-zinc-800/90 px-1.5 py-0.5 text-[10px] text-zinc-300">
                    {project.status}
                  </span>
                </div>
              </button>
              <LiveSiteLink project={project} />
              </div>
            );
          })}
        </div>

        {/* Right Detail Panel */}
        {activeProject && (
          <div className="space-y-6 xl:col-span-8">
            {/* Project Header + Status + % Variables */}
            <div style={cardArt(activeProject.id)} className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/95 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: activeProject.accent }}
                    />
                    <h2 className="text-xl font-bold text-white">
                      {activeProject.name}
                    </h2>
                  </div>
                  <p className="mt-1 text-sm text-zinc-400">
                    {activeProject.tagline}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    {activeProject.githubRepo && (
                      <a
                        href={`https://github.com/${activeProject.githubRepo}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#0B0D14] px-2.5 py-1 text-zinc-200 hover:border-[#C6FF00]"
                      >
                        <GitBranch className="h-3.5 w-3.5 text-[#C6FF00]" />
                        {activeProject.githubRepo}
                        <ExternalLink className="h-3 w-3 text-zinc-500" />
                      </a>
                    )}
                    <LiveSiteLink project={activeProject} />
                    {activeProject.vercelProject && <span>Vercel: {activeProject.vercelProject}</span>}
                    {activeProject.localFolder && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#0B0D14] px-2.5 py-1 font-mono text-[11px] text-zinc-300">
                        <FolderOpen className="h-3.5 w-3.5 text-[#00E5FF]" />
                        {activeProject.localFolder}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={activeProject.status}
                    onChange={(e) =>
                      onUpdateProject({
                        ...activeProject,
                        status: e.target.value as ProjectStatus,
                        updatedAt: new Date().toISOString(),
                      })
                    }
                    className="rounded-lg border border-zinc-700 bg-[#0B0D14] px-2.5 py-1.5 text-xs font-medium text-white focus:border-[#C6FF00] focus:outline-none"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() =>
                      onSendToPromptStudio({
                        projectId: activeProject.id,
                        title: `Update for ${activeProject.name}`,
                        body: `Project: ${activeProject.name}\nCurrent Progress: ${activePct}%\nRequested changes:\n- `,
                      })
                    }
                    className="flex items-center gap-1.5 rounded-lg border border-[#FF2A85]/50 bg-[#FF2A85]/10 px-3 py-1.5 text-xs font-medium text-[#FF2A85] transition hover:bg-[#FF2A85]/20"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Write Prompt
                  </button>
                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          `Remove "${activeProject.name}" from dashboard?`
                        )
                      ) {
                        onDeleteProject(activeProject.id);
                      }
                    }}
                    className="rounded-lg border border-zinc-800 p-1.5 text-zinc-500 hover:border-rose-500/40 hover:text-rose-400"
                    title="Delete project"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* % Variables Control Panel */}
              <div className="mt-5 rounded-xl border border-zinc-800/90 bg-[#0B0D14] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sliders className="h-4 w-4 text-[#C6FF00]" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
                      Project % Variables
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      onClick={() =>
                        onUpdateProject({
                          ...activeProject,
                          progressMode:
                            activeProject.progressMode === "auto"
                              ? "manual"
                              : "auto",
                        })
                      }
                      className="rounded-lg border border-zinc-700 px-2.5 py-1 font-mono text-[11px] text-zinc-300 hover:border-[#C6FF00]"
                    >
                      Mode:{" "}
                      <span className="text-[#C6FF00]">
                        {activeProject.progressMode === "auto"
                          ? "AUTO (from Tasks)"
                          : "MANUAL SLIDER"}
                      </span>
                    </button>
                    <span className="font-mono text-lg font-bold text-[#C6FF00]">
                      {activePct}%
                    </span>
                  </div>
                </div>

                {activeProject.progressMode === "manual" && (
                  <div className="mb-4">
                    <div className="mb-1 flex justify-between text-xs text-zinc-400">
                      <span>Overall Manual Override</span>
                      <span className="font-mono text-white">
                        {activeProject.manualProgress}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={activeProject.manualProgress}
                      onChange={(e) =>
                        onUpdateProject({
                          ...activeProject,
                          manualProgress: Number(e.target.value),
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      className="w-full accent-[#C6FF00]"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(
                    [
                      ["artProgress", "Art / 3D / Visuals %"],
                      ["codeProgress", "Code / Systems %"],
                      ["qaProgress", "QA / Playtesting %"],
                      ["deployReadiness", "Launch / Deploy Readiness %"],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-zinc-400">{label}</span>
                        <span className="font-mono text-zinc-200">
                          {activeProject.metrics[key]}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={activeProject.metrics[key]}
                        onChange={(e) =>
                          onUpdateProject({
                            ...activeProject,
                            metrics: {
                              ...activeProject.metrics,
                              [key]: Number(e.target.value),
                            },
                            updatedAt: new Date().toISOString(),
                          })
                        }
                        className="w-full accent-[#00E5FF]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {folder && <section className="rounded-2xl border border-zinc-800 bg-[#10121A] p-5">
              <h3 className="font-semibold text-white">Latest project files</h3>
              {localResult?.folder !== folder ? <p className="mt-2 text-xs text-zinc-400">Checking local workspace...</p>
                : !localResult.available ? <p className="mt-2 text-xs text-zinc-400">Available only on the configured Windows host.</p>
                : localResult.files.length === 0 ? <p className="mt-2 text-xs text-zinc-400">No scannable files in this project.</p>
                : <ul className="mt-2 space-y-2">{localResult.files.slice(0, 8).map(file =>
                  <li key={file.relativePath} className="flex flex-wrap justify-between gap-2 text-xs">
                    <span className="break-all text-zinc-200">{file.relativePath}</span>
                    <time dateTime={file.modifiedAt} className="text-zinc-400">{new Date(file.modifiedAt).toLocaleDateString()}</time>
                  </li>)}</ul>}
            </section>}
            {/* Done vs To-Do Tasks */}
            <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/95 p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    Done &amp; Needs To Be Done
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Click status icon to cycle To-Do → In Progress → Done
                  </p>
                </div>
                <span className="font-mono text-xs text-zinc-400">
                  {activeProject.tasks.filter((t) => t.status === "done").length}{" "}
                  done /{" "}
                  {activeProject.tasks.filter((t) => t.status !== "done").length}{" "}
                  open
                </span>
              </div>

              <form onSubmit={handleAddTask} className="mb-4 flex flex-wrap gap-2">
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Add something that needs to be done..."
                  className="min-w-[220px] flex-1 rounded-xl border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#C6FF00] focus:outline-none"
                />
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as Priority)}
                  className="rounded-xl border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-zinc-200 focus:border-[#C6FF00] focus:outline-none"
                >
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <button
                  type="submit"
                  className="rounded-xl bg-[#C6FF00] px-4 py-2 text-xs font-semibold text-black hover:bg-[#d8ff4d]"
                >
                  Add Task
                </button>
              </form>

              <div className="mb-3 flex gap-2" aria-label="Task view">
                {(["list", "board"] as const).map(view => <button type="button" key={view}
                  aria-pressed={taskView === view} onClick={() => setTaskView(view)}
                  className={"rounded-lg border border-zinc-700 px-3 py-1.5 text-xs " + (taskView === view ? "text-[#C6FF00]" : "text-zinc-300")}>{view === "list" ? "Checklist" : "Kanban"}</button>)}
              </div>
              {taskView === "board" ? <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 2xl:grid-cols-4">
                {TASK_COLUMNS.map(([status, label]) => <section key={status}
                  onDragOver={event => { if (event.dataTransfer.types.includes("application/x-bc-task")) event.preventDefault(); }}
                  onDrop={event => { event.preventDefault(); moveTask(event.dataTransfer.getData("application/x-bc-task"), status); }}
                  className="min-h-32 rounded-lg border border-zinc-800 bg-[#0B0D14] p-2">
                  <h4 className="mb-2 px-1 text-xs font-semibold text-[#C6FF00]">{label}</h4>
                  {activeProject.tasks.filter(task => task.status === status).map(task => <article key={task.id}
                    draggable onDragStart={event => { event.dataTransfer.setData("application/x-bc-task", task.id); event.dataTransfer.effectAllowed = "move"; }}
                    className="mb-2 rounded-lg border border-zinc-700 bg-[#141724] p-2 text-xs text-white">
                    <p className="mb-2 break-words">{task.title}</p>
                    <select aria-label={"Move task: " + task.title} value={task.status}
                      onChange={event => moveTask(task.id, event.target.value as TaskStatus)}
                      className="w-full rounded bg-[#08090D] p-1 text-zinc-200">
                      {TASK_COLUMNS.map(([value, title]) => <option key={value} value={value}>{title}</option>)}
                    </select>
                  </article>)}
                </section>)}
              </div> : <div className="space-y-2">
                {activeProject.tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs transition ${
                      task.status === "done"
                        ? "border-emerald-500/20 bg-emerald-950/10 text-zinc-400"
                        : task.status === "blocked"
                        ? "border-rose-500/40 bg-rose-950/15 text-rose-100"
                        : "border-zinc-800/80 bg-[#0B0D14] text-zinc-100"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <button
                        onClick={() => handleCycleTaskStatus(task.id)}
                        className="shrink-0"
                        title="Cycle task status"
                      >
                        {task.status === "done" ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : task.status === "in_progress" ? (
                          <Clock className="h-4 w-4 text-[#00E5FF]" />
                        ) : task.status === "blocked" ? (
                          <AlertTriangle className="h-4 w-4 text-rose-400" />
                        ) : (
                          <Circle className="h-4 w-4 text-zinc-500 hover:text-[#C6FF00]" />
                        )}
                      </button>
                      <span
                        className={
                          task.status === "done" ? "line-through opacity-75" : ""
                        }
                      >
                        {task.title}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                          task.priority === "critical"
                            ? "bg-rose-500/20 text-rose-300"
                            : task.priority === "high"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-zinc-800 text-zinc-400"
                        }`}
                      >
                        {task.priority}
                      </span>
                      <button
                        onClick={() => handleSetTaskBlocked(task.id)}
                        className="text-[10px] text-zinc-500 hover:text-rose-400"
                        title="Toggle blocked"
                      >
                        {task.status === "blocked" ? "Unblock" : "Block"}
                      </button>
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="text-zinc-600 hover:text-rose-400"
                        title="Delete task"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>}
            </div>

            {/* Improvements & Upgrade Radar + Newest Added Stuff */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/95 p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Flame className="h-4 w-4 text-amber-400" />
                  <h3 className="text-sm font-semibold text-white">
                    Show &amp; Improve Things Being Done
                  </h3>
                </div>

                <form onSubmit={handleAddImprovement} className="mb-4 space-y-2">
                  <input
                    type="text"
                    value={impTitle}
                    onChange={(e) => setImpTitle(e.target.value)}
                    placeholder="What can be improved or upgraded?"
                    className="w-full rounded-lg border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={impDetail}
                    onChange={(e) => setImpDetail(e.target.value)}
                    placeholder="Why / how to level it up..."
                    className="w-full rounded-lg border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-amber-400 focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-2">
                      <select
                        value={impImpact}
                        onChange={(e) =>
                          setImpImpact(
                            e.target.value as "high" | "medium" | "low"
                          )
                        }
                        className="rounded-lg border border-zinc-800 bg-[#0B0D14] px-2 py-1 text-[11px] text-zinc-300"
                      >
                        <option value="high">High Impact</option>
                        <option value="medium">Med Impact</option>
                        <option value="low">Low Impact</option>
                      </select>
                      <select
                        value={impEffort}
                        onChange={(e) =>
                          setImpEffort(
                            e.target.value as "low" | "medium" | "high"
                          )
                        }
                        className="rounded-lg border border-zinc-800 bg-[#0B0D14] px-2 py-1 text-[11px] text-zinc-300"
                      >
                        <option value="low">Low Effort</option>
                        <option value="medium">Med Effort</option>
                        <option value="high">High Effort</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-black hover:bg-amber-300"
                    >
                      Add Upgrade
                    </button>
                  </div>
                </form>

                <div className="space-y-2.5">
                  {activeProject.improvements.map((imp) => (
                    <div
                      key={imp.id}
                      className={`rounded-xl border p-3 text-xs ${
                        imp.status === "applied"
                          ? "border-emerald-500/20 bg-emerald-950/10 opacity-70"
                          : "border-zinc-800 bg-[#0B0D14]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-zinc-100">
                          {imp.title}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] uppercase text-amber-300">
                          {imp.impact} impact
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-400">
                        {imp.detail}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => handlePromoteImprovementToTask(imp)}
                          className="inline-flex items-center gap-1 rounded bg-zinc-800 px-2 py-1 text-[10px] text-zinc-200 hover:bg-[#C6FF00] hover:text-black"
                        >
                          <ArrowRightCircle className="h-3 w-3" />
                          Promote to To-Do
                        </button>
                        <button
                          onClick={() =>
                            onSendToPromptStudio({
                              projectId: activeProject.id,
                              title: `Improve: ${imp.title}`,
                              body: `Upgrade request for ${activeProject.name}:\n${imp.title}\n\nDetails: ${imp.detail}`,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded bg-zinc-800 px-2 py-1 text-[10px] text-[#FF2A85] hover:bg-[#FF2A85]/20"
                        >
                          <Sparkles className="h-3 w-3" />
                          To Prompt
                        </button>
                        <button
                          onClick={() => handleToggleImprovementApplied(imp.id)}
                          className="ml-auto text-[10px] text-emerald-400 hover:underline"
                        >
                          {imp.status === "applied" ? "Reopen" : "Mark Applied"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Per-Project Newest Added Stuff */}
              <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/95 p-5">
                <h3 className="mb-3 text-sm font-semibold text-white">
                  Newest Added Stuff ({activeProject.name})
                </h3>
                <form
                  onSubmit={handleAddRecentAddition}
                  className="mb-4 space-y-2"
                >
                  <input
                    type="text"
                    value={addTitle}
                    onChange={(e) => setAddTitle(e.target.value)}
                    placeholder="Log new asset, script, build, or milestone..."
                    className="w-full rounded-lg border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#00E5FF] focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <select
                      value={addType}
                      onChange={(e) =>
                        setAddType(e.target.value as RecentAddition["type"])
                      }
                      className="rounded-lg border border-zinc-800 bg-[#0B0D14] px-2.5 py-1.5 text-xs text-zinc-300"
                    >
                      <option value="code">Code</option>
                      <option value="asset">3D / Art Asset</option>
                      <option value="doc">Doc / Lore</option>
                      <option value="deploy">Deploy / Build</option>
                      <option value="milestone">Milestone</option>
                    </select>
                    <input
                      type="text"
                      value={addNote}
                      onChange={(e) => setAddNote(e.target.value)}
                      placeholder="Optional note..."
                      className="flex-1 rounded-lg border border-zinc-800 bg-[#0B0D14] px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:border-[#00E5FF] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[#00E5FF] px-3 py-1.5 text-xs font-semibold text-black hover:bg-[#5ef0ff]"
                    >
                      Log
                    </button>
                  </div>
                </form>

                <div className="space-y-2">
                  {activeProject.recentAdditions.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-zinc-800/80 bg-[#0B0D14] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-zinc-100">
                          {item.title}
                        </span>
                        <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#00E5FF]">
                          {item.type}
                        </span>
                      </div>
                      {item.note && (
                        <p className="mt-1 text-[11px] text-zinc-400">
                          {item.note}
                        </p>
                      )}
                      <div className="mt-1.5 font-mono text-[10px] text-zinc-500">
                        {new Date(item.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
