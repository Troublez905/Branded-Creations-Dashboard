import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const param = new URL(request.url).searchParams.get("symbols") ?? "BTC,ETH,SOL";
  if (param.length > 90) return NextResponse.json({ error: "Invalid watchlist." }, { status: 400 });
  const symbols = [...new Set(param.toUpperCase().split(","))];
  if (symbols.length > 8 || symbols.some(s => !/^[A-Z0-9]{2,10}$/.test(s))) {
    return NextResponse.json({ error: "Invalid watchlist." }, { status: 400 });
  }
  const query = new URLSearchParams({ symbols: [...symbols].sort().map(s => s.toLowerCase()).join(","),
    vs_currencies: "usd", include_24hr_change: "true", include_last_updated_at: "true", include_tokens: "top" });
  const key = process.env.COINGECKO_DEMO_API_KEY;
  try {
    const response = await fetch("https://api.coingecko.com/api/v3/simple/price?" + query, {
      headers: key ? { "x-cg-demo-api-key": key, Accept: "application/json" } : { Accept: "application/json" },
      next: { revalidate: 120 }, signal: AbortSignal.timeout(7_000),
    });
    if (!response.ok) throw Error("Provider unavailable");
    const rows = await response.json() as Record<string, { usd?: number; usd_24h_change?: number; last_updated_at?: number }>;
    const quotes = symbols.flatMap(symbol => {
      const row = rows[symbol.toLowerCase()];
      return typeof row?.usd === "number" && Number.isFinite(row.usd)
        ? [{ symbol, usd: row.usd, change: row.usd_24h_change, updatedAt: row.last_updated_at }]
        : [];
    });
    return NextResponse.json({ quotes }, { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=60" } });
  } catch {
    return NextResponse.json({ error: "Market data unavailable." }, { status: 503 });
  }
}
