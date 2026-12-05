"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Newspaper,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { STUDIO_NEWS_UPDATES, type StudioUpdateChannel } from "@/lib/studio-updates";
import type { NewsArticle, NewsTopic } from "@/lib/types";

const DEFAULT_SYMBOLS = ["BTC", "ETH", "SOL"];
const SAVED_KEY = "bc-studio-saved-intel-v1";
const MARKET_KEY = "bc-studio-market-symbols-v1";
type Quote = { symbol: string; usd: number; change?: number; updatedAt?: number };

function readStorage<T,>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; } catch { return fallback; }
}
function writeStorage(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* current tab remains usable */ }
}
function safeStory(url: string) {
  try { const parsed = new URL(url); return ["https:", "http:"].includes(parsed.protocol) && !parsed.username && !parsed.password; } catch { return false; }
}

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
  const [studioFilter, setStudioFilter] = useState<"all" | StudioUpdateChannel>("all");

  const [view, setView] = useState<"feed" | "saved">("feed");
  const [saved, setSaved] = useState<NewsArticle[]>([]);
  const [symbols, setSymbols] = useState(DEFAULT_SYMBOLS);
  const [symbolInput, setSymbolInput] = useState(DEFAULT_SYMBOLS.join(", "));
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [marketState, setMarketState] = useState("Loading market data…");
  useEffect(() => {
    const stored = readStorage(MARKET_KEY, DEFAULT_SYMBOLS);
    if (Array.isArray(stored) && stored.length > 0 && stored.every(s => typeof s === "string" && /^[A-Z0-9]{2,10}$/.test(s))) {
      setSymbols(stored.slice(0, 8)); setSymbolInput(stored.slice(0, 8).join(", "));
    }
    const pinned = readStorage<NewsArticle[]>(SAVED_KEY, []);
    if (Array.isArray(pinned)) setSaved(pinned.filter(a => a && typeof a.title === "string" && typeof a.source === "string" && typeof a.url === "string" && safeStory(a.url)));
  }, []);
  useEffect(() => {
    const abort = new AbortController();
    async function refresh() {
      try {
        const response = await fetch("/api/news/market?symbols=" + encodeURIComponent(symbols.join(",")), { signal: abort.signal, cache: "no-store" });
        if (!response.ok) throw Error("Market data unavailable");
        const data = await response.json() as { quotes: Quote[] };
        if (abort.signal.aborted) return;
        setQuotes(data.quotes);
        setMarketState(data.quotes.length ? "USD · CoinGecko" : "No matching prices returned.");
      } catch {
        if (!abort.signal.aborted) setMarketState("Market feed unavailable. Showing last retrieved values, if any.");
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 120_000);
    return () => { abort.abort(); window.clearInterval(timer); };
  }, [symbols]);
  function saveWatchlist(event: React.FormEvent) {
    event.preventDefault();
    const next = [...new Set(symbolInput.toUpperCase().split(/[ ,]+/).filter(s => /^[A-Z0-9]{2,10}$/.test(s)))].slice(0, 8);
    if (next.length === 0) return;
    setQuotes([]); setMarketState("Loading market data…"); setSymbols(next); setSymbolInput(next.join(", "));
    writeStorage(MARKET_KEY, next);
  }
  function toggleBookmark(article: NewsArticle) {
    const next = saved.some(a => a.url === article.url) ? saved.filter(a => a.url !== article.url) : [article, ...saved].slice(0, 100);
    setSaved(next); writeStorage(SAVED_KEY, next);
  }

  // Add custom topic state
  const [newLabel, setNewLabel] = useState("");
  const [newQuery, setNewQuery] = useState("");
  const [newCategory, setNewCategory] =
    useState<NewsTopic["category"]>("Custom");

  const activeTopic =
    topics.find((t) => t.id === selectedTopicId) || topics[0] || null;

  const currentNewsRequest = useRef<AbortController | null>(null);
  const fetchNews = useCallback(async (topic: NewsTopic | null) => {
    currentNewsRequest.current?.abort();
    if (!topic) return;
    const abort = new AbortController();
    currentNewsRequest.current = abort;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/news?q=${encodeURIComponent(topic.query)}&category=${encodeURIComponent(
          topic.category
        )}&topicId=${encodeURIComponent(topic.id)}`, { signal: abort.signal }
      );
      if (res.ok) {
        const data = (await res.json()) as { articles?: NewsArticle[] };
        if (!abort.signal.aborted) setArticles(data.articles || []);
      }
    } catch {
      // ignore
    } finally {
      if (!abort.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews(activeTopic);
    return () => currentNewsRequest.current?.abort();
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

  const storyList = (view === "saved" ? saved : articles).filter(a => safeStory(a.url));
  const visibleArticles = searchFilter.trim()
    ? storyList.filter(
        (a) =>
          a.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
          a.source.toLowerCase().includes(searchFilter.toLowerCase())
      )
    : storyList;

  const visibleStudioUpdates =
    studioFilter === "all"
      ? STUDIO_NEWS_UPDATES
      : STUDIO_NEWS_UPDATES.filter((u) => u.channel === studioFilter);

  return (
    <div className="space-y-6">
      {/* Branded Creations Internal Project News & Changelogs */}
      <section className="rounded-2xl border border-[#C6FF00]/30 bg-[#10121A]/95 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#C6FF00]">
              Studio Dispatch
            </p>
            <h2 className="text-base font-semibold text-white">
              Branded Creations Project Updates
            </h2>
            <p className="text-xs text-zinc-400">
              Latest shipped work across Street Pulse and Crown Capz / Street Art Battlegrounds
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["all", "All Updates"],
                ["street-pulse", "Street Pulse Updates"],
                ["battlegrounds", "Street Art Battlegrounds Updates"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStudioFilter(key)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  studioFilter === key
                    ? "border-[#C6FF00] bg-[#C6FF00]/15 text-[#C6FF00]"
                    : "border-zinc-800 bg-[#0B0D14] text-zinc-300 hover:border-zinc-600"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleStudioUpdates.map((update) => {
            const isStreetPulse = update.channel === "street-pulse";
            return (
              <article
                key={update.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-[#0B0D14] p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono font-semibold ${
                        isStreetPulse
                          ? "bg-[#FFB800]/15 text-[#FFB800]"
                          : "bg-[#00E5FF]/15 text-[#00E5FF]"
                      }`}
                    >
                      {update.projectLabel}
                    </span>
                    <span className="font-mono text-zinc-400">
                      {update.versionOrTag} • {update.date}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-semibold text-white">{update.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{update.summary}</p>
                  <ul className="mt-3 space-y-1.5 border-t border-zinc-800/80 pt-3 text-xs text-zinc-300">
                    {update.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6FF00]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/70 pt-3 text-[11px]">
                  <div className="flex items-center gap-3">
                    {update.linkUrl && (
                      <a
                        href={update.linkUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#00E5FF] hover:underline"
                      >
                        Open Live <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {update.docRef && (
                      <span className="font-mono text-zinc-500">{update.docRef}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onSendArticleToPrompt({
                        id: update.id,
                        title: `[${update.projectLabel}] ${update.title}`,
                        url: update.linkUrl || "https://streetpulse-sooty.vercel.app/",
                        source: update.projectLabel,
                        category: isStreetPulse ? "Tech" : "Game Dev",
                        publishedAt: update.date,
                        summary: update.summary,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#FF2A85]/15 px-2.5 py-1 font-medium text-[#FF2A85] transition hover:bg-[#FF2A85]/25"
                  >
                    <Sparkles className="h-3 w-3" />
                    Turn into Prompt
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-zinc-800 bg-[#10121A] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><h2 className="font-semibold text-white">Market Pulse</h2><p aria-live="polite" className="text-xs text-zinc-400">{marketState}</p></div>
          <form onSubmit={saveWatchlist} className="flex gap-2">
            <input aria-label="Market symbols (comma-separated)" value={symbolInput} maxLength={90} onChange={e => setSymbolInput(e.target.value)} className="min-w-0 rounded border border-zinc-700 bg-[#08090D] px-2 text-xs text-white" />
            <button className="rounded bg-[#00E5FF] px-2 py-1 text-xs font-semibold text-black">Set symbols</button>
          </form>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">{symbols.map(symbol => {
          const quote = quotes.find(q => q.symbol === symbol);
          return <li key={symbol} className="rounded border border-zinc-800 bg-[#08090D] px-2 py-1 text-xs text-zinc-300">
            <strong className="text-white">{symbol}</strong> {quote ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: quote.usd < 1 ? 6 : 2 }).format(quote.usd) : "—"}
            {quote && typeof quote.change === "number" && <span className={quote.change < 0 ? "ml-1 text-rose-300" : "ml-1 text-emerald-300"}>{quote.change > 0 ? "+" : ""}{quote.change.toFixed(2)}%</span>}
            {quote?.updatedAt && <span className="ml-1 text-zinc-500" title="Provider price timestamp">{new Date(quote.updatedAt * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>}
          </li>;
        })}</ul>
      </section>
      <div className="flex gap-2" aria-label="News views">
        <button type="button" aria-pressed={view === "feed"} className={view === "feed" ? "text-[#00E5FF]" : "text-zinc-300"} onClick={() => setView("feed")}>Feed</button>
        <button type="button" aria-pressed={view === "saved"} className={view === "saved" ? "text-[#00E5FF]" : "text-zinc-300"} onClick={() => setView("saved")}>Saved Intel ({saved.length})</button>
      </div>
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
      {view === "feed" && loading ? (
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
          {view === "saved" && visibleArticles.length === 0 && <p className="text-xs text-zinc-400">No saved stories match. Bookmarks stay in this browser.</p>}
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
                <button type="button" aria-pressed={saved.some(a => a.url === article.url)} onClick={() => toggleBookmark(article)}
                  className="rounded border border-zinc-700 px-2 py-1 text-[11px] text-[#00E5FF]">{saved.some(a => a.url === article.url) ? "Unsave" : "Save"}</button>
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
