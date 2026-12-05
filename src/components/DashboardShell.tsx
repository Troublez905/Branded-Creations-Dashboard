"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  FileText,
  FolderKanban,
  GitBranch,
  LayoutDashboard,
  Newspaper,
  Plus,
  Save,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { INITIAL_DASHBOARD_STATE, computeProjectProgress, withSeedProjectLinks } from "@/lib/seed-data";
import type {
  DashboardState,
  GitHubCommitSummary,
  GitHubRepoSummary,
  LocalFileEntry,
  NewsArticle,
  StudioProject,
  StudioPrompt,
  VercelDeploymentSummary,
  VercelProjectSummary,
} from "@/lib/types";
import StudioAccess from "@/components/StudioAccess";
import { OverviewSection } from "./OverviewSection";
import { ProjectsSection } from "./ProjectsSection";
import { PromptStudioSection } from "./PromptStudioSection";
import { NewsHubSection } from "./NewsHubSection";
import { GitHubVercelSection } from "./GitHubVercelSection";

type NavTab = "overview" | "projects" | "prompts" | "news" | "ops";

const LOCAL_STORAGE_KEY = "branded_creations_dashboard_v1";

export function DashboardShell() {
  const [state, setState] = useState<DashboardState>(INITIAL_DASHBOARD_STATE);
  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    INITIAL_DASHBOARD_STATE.projects[0]?.id || null
  );
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );
  const [persistenceMode, setPersistenceMode] = useState<string>("loading");
  const [copiedReport, setCopiedReport] = useState(false);

  // Prompt prefill when jumping from Projects or News Hub
  const [promptPrefill, setPromptPrefill] = useState<{
    projectId: string;
    title: string;
    body: string;
  } | null>(null);

  // Quick capture modal (Ctrl+K)
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickText, setQuickText] = useState("");
  const [quickProjectId, setQuickProjectId] = useState(
    INITIAL_DASHBOARD_STATE.projects[0]?.id || "branded-dashboard"
  );
  const [quickMode, setQuickMode] = useState<"task" | "prompt" | "improvement">(
    "task"
  );

  // Live integrations state
  const [localFiles, setLocalFiles] = useState<LocalFileEntry[]>([]);
  const [localScanAvailable, setLocalScanAvailable] = useState(false);

  const [repos, setRepos] = useState<GitHubRepoSummary[]>([]);
  const [recentCommits, setRecentCommits] = useState<GitHubCommitSummary[]>([]);
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubAuthenticated, setGithubAuthenticated] = useState(false);
  const [githubError, setGithubError] = useState<string | undefined>();

  const [vercelProjects, setVercelProjects] = useState<VercelProjectSummary[]>(
    []
  );
  const [vercelDeployments, setVercelDeployments] = useState<
    VercelDeploymentSummary[]
  >([]);
  const [vercelConnected, setVercelConnected] = useState(false);
  const [vercelNeedsToken, setVercelNeedsToken] = useState(true);
  const [vercelError, setVercelError] = useState<string | undefined>();
  const [loadingOps, setLoadingOps] = useState(false);

  const changed = useRef(false);
  const currentSave = useRef(Promise.resolve());
  const revision = useRef<string | null>(null);
  const dirtyAfterConflict = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    async function loadState() {
      try {
        const response = await fetch("/api/state", { cache: "no-store", signal: controller.signal });
        if (!response.ok) {
          if (!controller.signal.aborted) setPersistenceMode(response.status === 401 ? "locked" : "unavailable");
          return;
        }
        const data = await response.json() as { state: DashboardState; persistence: string; version?: string };
        if (controller.signal.aborted) return;
        revision.current = response.headers.get("etag") ?? data.version ?? null;
        let initial = data.state;
        if (data.persistence === "browser") {
          try {
            const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (raw) {
              const cached: DashboardState = JSON.parse(raw);
              if (Array.isArray(cached.projects) && Array.isArray(cached.prompts) && cached.settings) initial = cached;
            }
          } catch { /* Ignore malformed or unavailable browser storage. */ }
        }
        setState(withSeedProjectLinks(initial));
        setPersistenceMode(data.persistence);
      } catch {
        if (!controller.signal.aborted) setPersistenceMode("unavailable");
      }
    }
    void loadState();
    return () => controller.abort();
  }, []);

  const commitState = useCallback((updater: (prev: DashboardState) => DashboardState) => {
    if (["loading", "locked", "unavailable"].includes(persistenceMode)) {
      setSaveStatus("error");
      return;
    }
    changed.current = true;
    const updatedAt = new Date().toISOString();
    setState((prev) => ({ ...updater(prev), lastSavedAt: updatedAt }));
  }, [persistenceMode]);

  useEffect(() => {
    if (!changed.current) return;
    changed.current = false;
    setSaveStatus("saving");
    currentSave.current = currentSave.current.then(async () => {
      try {
        if (persistenceMode === "browser") {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
        } else {
          if (dirtyAfterConflict.current) throw new Error("Conflicting edits on another device");
          const headers: Record<string, string> = { "Content-Type": "application/json" };
          if (revision.current) headers["If-Match"] = revision.current;
          const response = await fetch("/api/state", {
            method: "PUT", headers, body: JSON.stringify(state),
          });
          if (response.status === 409 || response.status === 412) dirtyAfterConflict.current = true;
          if (!response.ok) throw new Error("State was not saved");
          const data = await response.json() as { version?: string };
          revision.current = response.headers.get("etag") ?? data.version ?? revision.current;
        }
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    });
  }, [state, persistenceMode]);

  // Scan local workspace files once on load
  useEffect(() => {
    fetch("/api/local-scan")
      .then((r) => r.json())
      .then(
        (data: { available?: boolean; files?: LocalFileEntry[] }) => {
          setLocalScanAvailable(Boolean(data.available));
          setLocalFiles(data.files || []);
        }
      )
      .catch(() => {
        setLocalScanAvailable(false);
      });
  }, []);

  // Fetch GitHub + Vercel ops
  const refreshOps = useCallback(
    async () => {
      setLoadingOps(true);
      try {
        const [ghRes, vcRes] = await Promise.all([
          fetch("/api/github", { cache: "no-store" }),
          fetch("/api/vercel", { cache: "no-store" }),
        ]);

        if (ghRes.ok) {
          const gh = (await ghRes.json()) as {
            connected: boolean;
            authenticated: boolean;
            error?: string;
            repos: GitHubRepoSummary[];
            recentCommits: GitHubCommitSummary[];
          };
          setGithubConnected(gh.connected);
          setGithubAuthenticated(gh.authenticated);
          setGithubError(gh.error);
          setRepos(gh.repos || []);
          setRecentCommits(gh.recentCommits || []);
        } else {
          setGithubConnected(false);
          setGithubAuthenticated(false);
          setGithubError(ghRes.status === 401 ? "Studio access required." : "GitHub is unavailable.");
          setRepos([]);
          setRecentCommits([]);
        }

        if (vcRes.ok) {
          const vc = (await vcRes.json()) as {
            connected: boolean;
            needsToken: boolean;
            error?: string;
            projects: VercelProjectSummary[];
            deployments: VercelDeploymentSummary[];
          };
          setVercelConnected(vc.connected);
          setVercelNeedsToken(vc.needsToken);
          setVercelError(vc.error);
          setVercelProjects(vc.projects || []);
          setVercelDeployments(vc.deployments || []);
        } else {
          setVercelConnected(false);
          setVercelError(vcRes.status === 401 ? "Studio access required." : "Vercel is unavailable.");
          setVercelProjects([]);
          setVercelDeployments([]);
        }
      } catch {
        setGithubError("Could not load GitHub.");
        setVercelError("Could not load Vercel.");
      } finally {
        setLoadingOps(false);
      }
    },
    []
  );

  useEffect(() => {
    if (activeTab === "ops" && !["loading", "locked", "unavailable"].includes(persistenceMode)) {
      void refreshOps();
    }
  }, [activeTab, persistenceMode, refreshOps]);

  // Ctrl+K Quick Capture shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!["loading", "locked", "unavailable"].includes(persistenceMode) && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuickOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [persistenceMode]);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickText.trim()) return;
    const now = new Date().toISOString();

    if (quickMode === "prompt") {
      const prompt: StudioPrompt = {
        id: `prompt-${Date.now().toString(36)}`,
        title: quickText.trim().slice(0, 72),
        projectId: quickProjectId,
        kind: "Feature Prompt",
        priority: "high",
        status: "queued",
        body: quickText.trim(),
        createdAt: now,
        updatedAt: now,
      };
      commitState((prev) => ({ ...prev, prompts: [prompt, ...prev.prompts] }));
      setActiveTab("prompts");
    } else if (quickMode === "improvement") {
      commitState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === quickProjectId
            ? {
                ...p,
                updatedAt: now,
                improvements: [
                  {
                    id: `imp-${Date.now().toString(36)}`,
                    title: quickText.trim(),
                    detail: "Captured via Quick Bar",
                    impact: "high",
                    effort: "low",
                    status: "idea",
                    createdAt: now,
                  },
                  ...p.improvements,
                ],
              }
            : p
        ),
      }));
      setSelectedProjectId(quickProjectId);
      setActiveTab("projects");
    } else {
      commitState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === quickProjectId
            ? {
                ...p,
                updatedAt: now,
                tasks: [
                  {
                    id: `task-${Date.now().toString(36)}`,
                    title: quickText.trim(),
                    status: "todo",
                    priority: "high",
                    createdAt: now,
                  },
                  ...p.tasks,
                ],
              }
            : p
        ),
      }));
      setSelectedProjectId(quickProjectId);
      setActiveTab("projects");
    }

    setQuickText("");
    setQuickOpen(false);
  };

  const handleCopyMarkdownReport = async () => {
    const lines = [
      `# Branded Creations - Studio Status Report`,
      `Generated: ${new Date().toLocaleString()}`,
      "",
      "## Projects Overview",
      ...state.projects.map((p) => {
        const pct = computeProjectProgress(p);
        const done = p.tasks.filter((t) => t.status === "done").length;
        const open = p.tasks.length - done;
        return `- **${p.name}** (${p.status}) — **${pct}%** | ${done} done, ${open} open | Art ${p.metrics.artProgress}%, Code ${p.metrics.codeProgress}%`;
      }),
      "",
      "## Queued Prompts",
      ...state.prompts
        .filter((p) => p.status !== "completed")
        .map((p) => `- [${p.kind}] **${p.title}** (${p.priority})`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `branded-creations-dashboard-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as DashboardState;
        if (parsed && Array.isArray(parsed.projects)) {
          commitState(() => parsed);
        }
      } catch {
        // invalid json
      }
    };
    reader.readAsText(file);
  };

  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: "overview",
      label: "Command Center",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "projects",
      label: "Projects & %",
      icon: <FolderKanban className="h-4 w-4" />,
      badge: state.projects.length,
    },
    {
      id: "prompts",
      label: "Prompt Studio",
      icon: <Sparkles className="h-4 w-4" />,
      badge: state.prompts.filter((p) => p.status !== "completed").length,
    },
    {
      id: "news",
      label: "News & Intel",
      icon: <Newspaper className="h-4 w-4" />,
      badge: state.newsTopics.length,
    },
    {
      id: "ops",
      label: "GitHub & Vercel",
      icon: <GitBranch className="h-4 w-4" />,
      badge: repos.length || undefined,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Left Navigation Sidebar */}
      <aside className="flex w-full shrink-0 flex-col justify-between border-b border-zinc-800/80 bg-[#0B0D14]/95 p-4 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:border-b-0 lg:border-r">
        <div>
          {/* Brand Header */}
          <div className="mb-6 flex items-center gap-3 px-1">
            {/* Static square art: keep the source logo crisp at badge size. */}
            <img src="/graphics/bc-logo.png" width={44} height={44} alt="" className="h-11 w-11 shrink-0 rounded-xl border border-[#C6FF00]/25 bg-[#08090D] object-contain" />
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white">
                Branded Creations
              </h1>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#C6FF00]">
                Studio Dashboard
              </p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex flex-row gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:pb-0">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
                    active
                      ? "bg-[#C6FF00] text-black shadow-[0_0_18px_rgba(198,255,0,0.2)]"
                      : "text-zinc-300 hover:bg-zinc-800/70 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        active
                          ? "bg-black/20 text-black"
                          : "bg-zinc-800 text-zinc-400"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Actions */}
        <div className="mt-4 hidden space-y-2 border-t border-zinc-800/80 pt-4 lg:block">
          <button
            onClick={() => setQuickOpen(true)}
            className="flex w-full items-center justify-between rounded-xl border border-zinc-700/80 bg-[#10121A] px-3 py-2 text-xs text-zinc-200 transition hover:border-[#C6FF00] hover:text-[#C6FF00]"
          >
            <span className="flex items-center gap-2">
              <Plus className="h-3.5 w-3.5" /> Quick Capture
            </span>
            <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
              Ctrl+K
            </kbd>
          </button>

          <button
            onClick={handleCopyMarkdownReport}
            className="flex w-full items-center gap-2 rounded-xl border border-zinc-800 bg-[#10121A] px-3 py-2 text-xs text-zinc-300 hover:border-zinc-600 hover:text-white"
          >
            {copiedReport ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied Status Report!
              </>
            ) : (
              <>
                <FileText className="h-3.5 w-3.5 text-[#00E5FF]" />
                Copy MD Status Report
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleExportJson}
              className="flex items-center justify-center gap-1 rounded-lg border border-zinc-800 bg-[#10121A] py-1.5 text-[11px] text-zinc-400 hover:text-white"
            >
              <Download className="h-3 w-3" /> Export
            </button>
            <label className="flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-zinc-800 bg-[#10121A] py-1.5 text-[11px] text-zinc-400 hover:text-white">
              <Upload className="h-3 w-3" /> Import
              <input
                type="file"
                accept="application/json"
                onChange={handleImportJson}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-center justify-between px-1 pt-1 font-mono text-[10px] text-zinc-500">
            <span className="flex items-center gap-1">
              <Save className="h-3 w-3" />
              {saveStatus === "saving"
                ? "Saving..."
                : saveStatus === "saved"
                ? "Saved!"
                : `Sync: ${persistenceMode}`}
            </span>
            <span>v1.0</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Top Contextual Header */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/70 pb-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">
                {activeTab === "overview" && "Branded Creations — Command Center"}
                {activeTab === "projects" && "Projects, % Variables & Upgrades"}
                {activeTab === "prompts" && "Prompt & Change Request Studio"}
                {activeTab === "news" && "Live News & Intel Hub"}
                {activeTab === "ops" && "GitHub & Vercel Operations"}
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Casper &amp; Trouble • Live studio tracking, improvements,
                prompts, news, and deployment ops
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <StudioAccess />
              <button
                disabled={["loading", "locked", "unavailable"].includes(persistenceMode)}
                onClick={() => setQuickOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C6FF00] px-3.5 py-2 text-xs font-semibold text-black transition hover:bg-[#d8ff4d]"
              >
                <Plus className="h-4 w-4" />
                Quick Add
              </button>
            </div>
          </header>

          {persistenceMode === "locked" && (
            <p role="status" className="rounded-xl border border-zinc-700 px-4 py-3 text-sm text-zinc-300">Preview only. Sign in to open and edit the studio workspace.</p>
          )}
          {persistenceMode === "unavailable" && (
            <p role="status" className="rounded-xl border border-amber-500/40 px-4 py-3 text-sm text-amber-200">Workspace storage is unavailable. No changes will be saved until it reconnects.</p>
          )}
          {saveStatus === "error" && (
            <p role="status" className="rounded-xl border border-amber-500/40 px-4 py-3 text-sm text-amber-200">
              {dirtyAfterConflict.current ? "This workspace changed on another device. Export a copy of your local edits before reloading." : "Changes were not saved. Check studio access and storage, then retry."}
            </p>
          )}

          {/* Active View */}
          {activeTab === "overview" && (
            <OverviewSection
              state={state}
              localFiles={localFiles}
              localScanAvailable={localScanAvailable}
              recentCommits={recentCommits}
              onSelectProject={(id) => {
                setSelectedProjectId(id);
                setActiveTab("projects");
              }}
              onNavigate={(tab) => setActiveTab(tab)}
              onUpdatePriorities={(focusPriorities) =>
                commitState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, focusPriorities },
                }))
              }
            />
          )}

          {activeTab === "projects" && (
            <ProjectsSection
              projects={state.projects}
              selectedProjectId={selectedProjectId}
              onSelectProject={setSelectedProjectId}
              onUpdateProject={(updated: StudioProject) =>
                commitState((prev) => ({
                  ...prev,
                  projects: prev.projects.map((p) =>
                    p.id === updated.id ? updated : p
                  ),
                }))
              }
              onAddProject={(project: StudioProject) =>
                commitState((prev) => ({
                  ...prev,
                  projects: [project, ...prev.projects],
                }))
              }
              onDeleteProject={(id: string) =>
                commitState((prev) => ({
                  ...prev,
                  projects: prev.projects.filter((p) => p.id !== id),
                }))
              }
              onSendToPromptStudio={(prefill) => {
                setPromptPrefill(prefill);
                setActiveTab("prompts");
              }}
            />
          )}

          {activeTab === "prompts" && (
            <PromptStudioSection
              prompts={state.prompts}
              projects={state.projects}
              prefill={promptPrefill}
              onClearPrefill={() => setPromptPrefill(null)}
              onAddPrompt={(prompt) =>
                commitState((prev) => ({
                  ...prev,
                  prompts: [prompt, ...prev.prompts],
                }))
              }
              onUpdatePrompt={(prompt) =>
                commitState((prev) => ({
                  ...prev,
                  prompts: prev.prompts.map((p) =>
                    p.id === prompt.id ? prompt : p
                  ),
                }))
              }
              onDeletePrompt={(id) =>
                commitState((prev) => ({
                  ...prev,
                  prompts: prev.prompts.filter((p) => p.id !== id),
                }))
              }
              onConvertPromptToTask={(prompt) => {
                const now = new Date().toISOString();
                commitState((prev) => ({
                  ...prev,
                  projects: prev.projects.map((p) =>
                    p.id === prompt.projectId
                      ? {
                          ...p,
                          updatedAt: now,
                          tasks: [
                            {
                              id: `task-${Date.now().toString(36)}`,
                              title: `[Prompt] ${prompt.title}`,
                              status: "todo",
                              priority: prompt.priority,
                              createdAt: now,
                            },
                            ...p.tasks,
                          ],
                        }
                      : p
                  ),
                }));
                setSelectedProjectId(prompt.projectId);
                setActiveTab("projects");
              }}
            />
          )}

          {activeTab === "news" && (
            <NewsHubSection
              topics={state.newsTopics}
              onUpdateTopics={(newsTopics) =>
                commitState((prev) => ({ ...prev, newsTopics }))
              }
              onSendArticleToPrompt={(article: NewsArticle) => {
                setPromptPrefill({
                  projectId: "studio-wide",
                  title: `Action on News: ${article.title.slice(0, 65)}`,
                  body: `Source: ${article.source}\nLink: ${article.url}\n\nWhat we should investigate, build, or adapt for Branded Creations:\n- `,
                });
                setActiveTab("prompts");
              }}
            />
          )}

          {activeTab === "ops" && (
            <GitHubVercelSection
              settings={state.settings}
              repos={repos}
              recentCommits={recentCommits}
              githubConnected={githubConnected}
              githubAuthenticated={githubAuthenticated}
              githubError={githubError}
              vercelProjects={vercelProjects}
              vercelDeployments={vercelDeployments}
              vercelConnected={vercelConnected}
              vercelNeedsToken={vercelNeedsToken}
              vercelError={vercelError}
              loadingOps={loadingOps}
              onRefreshOps={refreshOps}
              onUpdateSettings={(settings) =>
                commitState((prev) => ({ ...prev, settings }))
              }
            />
          )}
        </div>
      </main>

      {/* Quick Capture Modal (Ctrl+K) */}
      {quickOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-zinc-700 bg-[#10121A] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Quick Capture — Branded Creations
              </h3>
              <button
                onClick={() => setQuickOpen(false)}
                className="text-zinc-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleQuickSubmit} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["task", "To-Do Task"],
                    ["prompt", "Prompt / Change"],
                    ["improvement", "Improvement"],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setQuickMode(mode)}
                    className={`rounded-xl py-2 text-xs font-medium transition ${
                      quickMode === mode
                        ? "bg-[#C6FF00] text-black"
                        : "border border-zinc-800 bg-[#0B0D14] text-zinc-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <select
                value={quickProjectId}
                onChange={(e) => setQuickProjectId(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white"
              >
                {quickMode === "prompt" && (
                  <option value="studio-wide">Studio-Wide</option>
                )}
                {state.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <textarea
                autoFocus
                rows={4}
                value={quickText}
                onChange={(e) => setQuickText(e.target.value)}
                placeholder="Type your task, prompt, or improvement idea..."
                className="w-full rounded-xl border border-zinc-800 bg-[#0B0D14] p-3 text-xs text-white placeholder-zinc-500 focus:border-[#C6FF00] focus:outline-none"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setQuickOpen(false)}
                  className="rounded-xl border border-zinc-700 px-3.5 py-2 text-xs text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#C6FF00] px-4 py-2 text-xs font-semibold text-black hover:bg-[#d8ff4d]"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
