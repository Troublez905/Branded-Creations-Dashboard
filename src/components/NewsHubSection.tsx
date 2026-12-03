"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ExternalLink,
  Newspaper,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { NewsArticle, NewsTopic } from "@/lib/types";

interface NewsHubSectionProps {
  topics: NewsTopic[];
  onUpdateTopics: (topics: NewsTopic[]) => void;
  onSendArticleToPrompt: (article: NewsArticle) => void;
}

export function NewsHubSection({
  topics,
  onUpdateTopics,
  onSendArticleToPrompt,
}: NewsHubSectionProps) {
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    topics[0]?.id || ""
  );
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");

  // Add custom topic state
  const [newLabel, setNewLabel] = useState("");
  const [newQuery, setNewQuery] = useState("");
  const [newCategory, setNewCategory] =
    useState<NewsTopic["category"]>("Custom");

  const activeTopic =
    topics.find((t) => t.id === selectedTopicId) || topics[0] || null;

  const fetchNews = useCallback(async (topic: NewsTopic | null) => {
    if (!topic) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/news?q=${encodeURIComponent(topic.query)}&category=${encodeURIComponent(
          topic.category
        )}&topicId=${encodeURIComponent(topic.id)}`
      );
      if (res.ok) {
        const data = (await res.json()) as { articles?: NewsArticle[] };
        setArticles(data.articles || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews(activeTopic);
  }, [activeTopic, fetchNews]);

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    const created: NewsTopic = {
      id: `topic-${Date.now().toString(36)}`,
      label: newLabel.trim(),
      query: newQuery.trim() || newLabel.trim(),
      category: newCategory,
      enabled: true,
    };
    const next = [...topics, created];
    onUpdateTopics(next);
    setSelectedTopicId(created.id);
    setNewLabel("");
    setNewQuery("");
  };

  const handleDeleteTopic = (id: string) => {
    const next = topics.filter((t) => t.id !== id);
    onUpdateTopics(next);
    if (selectedTopicId === id && next[0]) {
      setSelectedTopicId(next[0].id);
    }
  };

  const visibleArticles = searchFilter.trim()
    ? articles.filter(
        (a) =>
          a.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
          a.source.toLowerCase().includes(searchFilter.toLowerCase())
      )
    : articles;

  return (
    <div className="space-y-6">
      {/* Topic Selector + Add Any Custom Topic */}
      <div className="rounded-2xl border border-zinc-800/80 bg-[#10121A]/95 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Newspaper className="h-4 w-4 text-[#00E5FF]" />
            <div>
              <h2 className="text-base font-semibold text-white">
                Live News &amp; Intel Hub
              </h2>
              <p className="text-xs text-zinc-400">
                Track Tech, Crypto, AI, Game Dev, or add any custom topic you
                want to follow
              </p>
            </div>
          </div>

          <button
            onClick={() => fetchNews(activeTopic)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-[#0B0D14] px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-[#00E5FF] hover:text-[#00E5FF] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh Feed
          </button>
        </div>

        {/* Topic Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {topics.map((topic) => {
            const active = activeTopic?.id === topic.id;
            return (
              <div
                key={topic.id}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF]"
                    : "border-zinc-800 bg-[#0B0D14] text-zinc-300 hover:border-zinc-600"
                }`}
              >
                <button onClick={() => setSelectedTopicId(topic.id)}>
                  {topic.label}
                </button>
                {topics.length > 1 && (
                  <button
                    onClick={() => handleDeleteTopic(topic.id)}
                    className="text-zinc-500 hover:text-rose-400"
                    title="Remove topic"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Custom Topic Form */}
        <form
          onSubmit={handleAddTopic}
          className="mt-4 grid grid-cols-1 gap-2 border-t border-zinc-800/80 pt-4 sm:grid-cols-12"
        >
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Add custom news tab (e.g. Solana, Unity 6, Blender)"
            className="rounded-xl border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#00E5FF] focus:outline-none sm:col-span-4"
          />
          <input
            type="text"
            value={newQuery}
            onChange={(e) => setNewQuery(e.target.value)}
            placeholder="Search keywords (optional — defaults to tab name)"
            className="rounded-xl border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-[#00E5FF] focus:outline-none sm:col-span-4"
          />
          <select
            value={newCategory}
            onChange={(e) =>
              setNewCategory(e.target.value as NewsTopic["category"])
            }
            className="rounded-xl border border-zinc-800 bg-[#0B0D14] px-3 py-2 text-xs text-zinc-200 sm:col-span-2"
          >
            <option value="Custom">Custom</option>
            <option value="Crypto">Crypto</option>
            <option value="Tech">Tech</option>
            <option value="AI">AI</option>
            <option value="Game Dev">Game Dev</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#00E5FF] px-3 py-2 text-xs font-semibold text-black hover:bg-[#5ef0ff] sm:col-span-2"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Topic
          </button>
        </form>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-2 rounded-xl border border-zinc-800/80 bg-[#10121A]/90 px-3 py-2">
        <Search className="h-4 w-4 text-zinc-500" />
        <input
          type="text"
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          placeholder={`Filter ${activeTopic?.label || "news"} headlines...`}
          className="w-full bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none"
        />
        <span className="shrink-0 font-mono text-[11px] text-zinc-500">
          {visibleArticles.length} stories
        </span>
      </div>

      {/* News Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl border border-zinc-800/60 bg-[#10121A]/70 p-4"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleArticles.map((article) => (
            <div
              key={article.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-[#10121A]/95 p-4 transition hover:border-zinc-600"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate font-mono text-[#00E5FF]">
                    {article.source}
                  </span>
                  <span className="shrink-0 text-zinc-500">
                    {new Date(article.publishedAt).toLocaleDateString()}
                  </span>
                </div>
                <a
                  href={article.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 block text-sm font-semibold leading-snug text-zinc-100 hover:text-[#C6FF00]"
                >
                  {article.title}
                </a>
                {article.summary && (
                  <p className="mt-2 line-clamp-2 text-xs text-zinc-400">
                    {article.summary}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-800/70 pt-3">
                <a
                  href={article.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
                >
                  Read Story <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  onClick={() => onSendArticleToPrompt(article)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#FF2A85]/15 px-2.5 py-1 text-[11px] font-medium text-[#FF2A85] transition hover:bg-[#FF2A85]/25"
                >
                  <Sparkles className="h-3 w-3" />
                  Turn into Prompt
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
