import { NextResponse } from "next/server";
import type { NewsArticle } from "@/lib/types";

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, "")
    .trim();
}

function parseRssItems(
  xml: string,
  sourceName: string,
  category: string,
  topicId?: string
): NewsArticle[] {
  const items: NewsArticle[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match: RegExpExecArray | null;

  while ((match = itemRegex.exec(xml)) !== null && items.length < 10) {
    const block = match[1];
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
    const pubMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
    const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/i);
    const descMatch = block.match(/<description>([\s\S]*?)<\/description>/i);

    const title = titleMatch ? decodeXmlEntities(titleMatch[1]) : "";
    const url = linkMatch ? decodeXmlEntities(linkMatch[1]) : "";
    if (!title || !url) continue;

    const parsedDate = pubMatch ? new Date(pubMatch[1]) : new Date();
    const isoDate = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    const summary = descMatch
      ? decodeXmlEntities(descMatch[1]).slice(0, 180)
      : undefined;

    items.push({
      id: `${category}-${Buffer.from(url).toString("base64").slice(0, 16)}`,
      title,
      url,
      source: sourceMatch ? decodeXmlEntities(sourceMatch[1]) : sourceName,
      category,
      publishedAt: isoDate,
      summary,
      topicId,
    });
  }
  return items;
}

async function fetchGoogleNews(
  query: string,
  category: string,
  topicId?: string
): Promise<NewsArticle[]> {
  try {
    const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(
      query
    )}&hl=en-US&gl=US&ceid=US:en`;
    const res = await fetch(rssUrl, {
      headers: { "User-Agent": "Branded-Creations-Dashboard/1.0" },
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssItems(xml, "Google News", category, topicId);
  } catch {
    return [];
  }
}

async function fetchHackerNews(query: string): Promise<NewsArticle[]> {
  try {
    const res = await fetch(
      `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(
        query
      )}&tags=story&hitsPerPage=8`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      hits?: Array<{
        objectID: string;
        title?: string;
        url?: string;
        created_at: string;
        points?: number;
      }>;
    };
    return (data.hits || [])
      .filter((h) => h.title && h.url)
      .map((h) => ({
        id: `hn-${h.objectID}`,
        title: h.title!,
        url: h.url!,
        source: `Hacker News (${h.points ?? 0} pts)`,
        category: "Tech",
        publishedAt: h.created_at,
      }));
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "technology AI crypto";
  const category = searchParams.get("category") || "Tech";
  const topicId = searchParams.get("topicId") || undefined;

  const [googleArticles, hnArticles] = await Promise.all([
    fetchGoogleNews(query, category, topicId),
    category === "Tech" || category === "AI" || category === "Custom"
      ? fetchHackerNews(query.split(" ")[0] || query)
      : Promise.resolve([]),
  ]);

  const seen = new Set<string>();
  const combined: NewsArticle[] = [];
  for (const item of [...googleArticles, ...hnArticles]) {
    const key = item.title.toLowerCase().slice(0, 60);
    if (seen.has(key)) continue;
    seen.add(key);
    combined.push(item);
  }

  combined.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  return NextResponse.json({
    query,
    category,
    fetchedAt: new Date().toISOString(),
    articles: combined.slice(0, 18),
  });
}
