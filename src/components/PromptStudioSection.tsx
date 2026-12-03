"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRightCircle,
  Check,
  Copy,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  Priority,
  PromptKind,
  PromptStatus,
  StudioProject,
  StudioPrompt,
} from "@/lib/types";

interface PromptStudioSectionProps {
  prompts: StudioPrompt[];
  projects: StudioProject[];
  prefill: { projectId: string; title: string; body: string } | null;
  onClearPrefill: () => void;
  onAddPrompt: (prompt: StudioPrompt) => void;
  onUpdatePrompt: (prompt: StudioPrompt) => void;
  onDeletePrompt: (id: string) => void;
  onConvertPromptToTask: (prompt: StudioPrompt) => void;
}

const PROMPT_KINDS: PromptKind[] = [
  "Feature Prompt",
  "Bug Fix",
  "Visual / 3D Change",
  "Lore & Script",
  "Refactor / Optimize",
  "Ghost Agent Task",
];

const PROMPT_STATUSES: PromptStatus[] = [
  "draft",
  "queued",
  "sent",
  "completed",
];

export function PromptStudioSection({
  prompts,
  projects,
  prefill,
  onClearPrefill,
  onAddPrompt,
  onUpdatePrompt,
  onDeletePrompt,
  onConvertPromptToTask,
}: PromptStudioSectionProps) {
  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState("studio-wide");
  const [kind, setKind] = useState<PromptKind>("Feature Prompt");
  const [priority, setPriority] = useState<Priority>("high");
  const [targetFiles, setTargetFiles] = useState("");
  const [body, setBody] = useState("");

  const [filterProject, setFilterProject] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (prefill) {
      setProjectId(prefill.projectId || "studio-wide");
      setTitle(prefill.title);
      setBody(prefill.body);
      onClearPrefill();
    }
  }, [prefill, onClearPrefill]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const now = new Date().toISOString();
    const created: StudioPrompt = {
      id: `prompt-${Date.now().toString(36)}`,
      title: title.trim(),
      projectId,
      kind,
      priority,
      status: "queued",
      body: body.trim(),
      targetFiles: targetFiles.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };
    onAddPrompt(created);
    setTitle("");
    setBody("");
    setTargetFiles("");
  };

  const getProjectName = (id: string) => {
    if (id === "studio-wide") return "Branded Creations (Studio-Wide)";
    return projects.find((p) => p.id === id)?.name || id;
  };

  const handleCopyPrompt = async (prompt: StudioPrompt) => {
    const project = projects.find((p) => p.id === prompt.projectId);
    const formatted = [
      `# [${prompt.kind}] ${prompt.title}`,
      `**Project:** ${getProjectName(prompt.projectId)}`,
      project?.githubRepo ? `**Repo:** https://github.com/${project.githubRepo}` : null,
      prompt.targetFiles ? `**Target Files:** ${prompt.targetFiles}` : null,
      `**Priority:** ${prompt.priority.toUpperCase()}`,
      "",
      "## Instructions / Requested Changes",
      prompt.body,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedId(prompt.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const filtered = prompts.filter((p) => {
    if (filterProject !== "ALL" && p.projectId !== filterProject) return false;
    if (filterStatus !== "ALL" && p.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left: Prompt & Change Composer */}
      <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/95 p-5 xl:col-span-5">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#FF2A85]" />
          <div>
            <h2 className="text-base font-semibold text-white">
              Write Prompt / Change Request
            </h2>
            <p className="text-xs text-zinc-400">
              Draft exact changes, features, fixes, or Ghost agent briefs
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-zinc-400">
              Target Project
            </label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white focus:border-[#FF2A85] focus:outline-none"
            >
              <option value="studio-wide">Branded Creations (Studio-Wide)</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-400">
                Type
              </label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as PromptKind)}
                className="w-full rounded-xl border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white focus:border-[#FF2A85] focus:outline-none"
              >
                {PROMPT_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-400">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full rounded-xl border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white focus:border-[#FF2A85] focus:outline-none"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-zinc-400">
              Prompt Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Rebuild District 2 Lighting & Add Neon Billboards"
              className="w-full rounded-xl border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#FF2A85] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-zinc-400">
              Target Files / Paths (optional)
            </label>
            <input
              type="text"
              value={targetFiles}
              onChange={(e) => setTargetFiles(e.target.value)}
              placeholder="e.g. Assets/Scenes/District2.unity, src/app/page.tsx"
              className="w-full rounded-xl border border-zinc-800 bg-[#0B0D14] px-3 py-2 font-mono text-xs text-white placeholder-zinc-500 focus:border-[#FF2A85] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-zinc-400">
              Prompt &amp; Changes Needed
            </label>
            <textarea
              required
              rows={7}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write out everything you want built, changed, fixed, or improved..."
              className="w-full rounded-xl border border-zinc-800 bg-[#0B0D14] p-3 text-xs leading-relaxed text-white placeholder-zinc-500 focus:border-[#FF2A85] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF2A85] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#ff4997]"
          >
            <Send className="h-3.5 w-3.5" />
            Save to Prompt Queue
          </button>
        </form>
      </div>

      {/* Right: Saved Prompts Queue */}
      <div className="space-y-4 xl:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-800/80 bg-[#10121A]/90 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterProject}
              onChange={(e) => setFilterProject(e.target.value)}
              className="rounded-lg border border-zinc-800 bg-[#0B0D14] px-2.5 py-1.5 text-xs text-zinc-200"
            >
              <option value="ALL">All Projects</option>
              <option value="studio-wide">Studio-Wide</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-zinc-800 bg-[#0B0D14] px-2.5 py-1.5 text-xs text-zinc-200"
            >
              <option value="ALL">All Statuses</option>
              {PROMPT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          <span className="font-mono text-xs text-zinc-400">
            {filtered.length} prompt(s)
          </span>
        </div>

        <div className="space-y-3">
          {filtered.map((prompt) => (
            <div
              key={prompt.id}
              className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/95 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#FF2A85]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FF2A85]">
                      {prompt.kind}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {getProjectName(prompt.projectId)}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-white">
                    {prompt.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={prompt.status}
                    onChange={(e) =>
                      onUpdatePrompt({
                        ...prompt,
                        status: e.target.value as PromptStatus,
                        updatedAt: new Date().toISOString(),
                      })
                    }
                    className="rounded-lg border border-zinc-700 bg-[#0B0D14] px-2 py-1 font-mono text-[11px] uppercase text-zinc-200"
                  >
                    {PROMPT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => onDeletePrompt(prompt.id)}
                    className="rounded-lg p-1 text-zinc-500 hover:text-rose-400"
                    title="Delete prompt"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {prompt.targetFiles && (
                <div className="mt-2 font-mono text-[11px] text-[#00E5FF]">
                  Files: {prompt.targetFiles}
                </div>
              )}

              <p className="mt-2.5 whitespace-pre-wrap rounded-xl border border-zinc-800/70 bg-[#0B0D14] p-3 text-xs leading-relaxed text-zinc-200">
                {prompt.body}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] text-zinc-500">
                  Updated {new Date(prompt.updatedAt).toLocaleString()}
                </span>
                <div className="flex items-center gap-2">
                  {prompt.projectId !== "studio-wide" && (
                    <button
                      onClick={() => onConvertPromptToTask(prompt)}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-[11px] text-zinc-200 hover:border-[#C6FF00] hover:text-[#C6FF00]"
                    >
                      <ArrowRightCircle className="h-3.5 w-3.5" />
                      Add to Project To-Do
                    </button>
                  )}
                  <button
                    onClick={() => handleCopyPrompt(prompt)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#C6FF00] px-3 py-1 text-[11px] font-semibold text-black hover:bg-[#d8ff4d]"
                  >
                    {copiedId === prompt.id ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied Brief!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Ghost Brief
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="rounded-2xl border border-dashed border-zinc-800 p-10 text-center text-xs text-zinc-500">
              No prompts match this filter yet. Write one on the left!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
