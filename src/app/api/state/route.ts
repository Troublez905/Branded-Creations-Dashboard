import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { INITIAL_DASHBOARD_STATE } from "@/lib/seed-data";
import type { DashboardState } from "@/lib/types";
import { hasStudioAccess, studioSameOrigin } from "@/lib/studio-auth";

export const runtime = "nodejs";
const dir = path.join(process.cwd(), "data");
const stateFile = path.join(dir, "dashboard-state.json");
const headers = { "Cache-Control": "private, no-store" };
const json = (value: object, status = 200) => NextResponse.json(value, { status, headers });
let diskSaveQueue: Promise<unknown> = Promise.resolve();
const localVersion = (s: string) => createHash("sha256").update(s).digest("hex");
const maxBytes = 2_000_000;
function validState(state: unknown): state is DashboardState {
  if (!state || typeof state !== "object") return false;
  const s = state as DashboardState;
  return Array.isArray(s.projects) && Array.isArray(s.prompts)
    && Array.isArray(s.newsTopics) && !!s.settings && typeof s.settings === "object"
    && !Array.isArray(s.settings);
}
function cloud() {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL && !SUPABASE_SERVICE_ROLE_KEY) return null;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error("Incomplete cloud setup");
  const base = new URL(SUPABASE_URL);
  if (base.protocol !== "https:" || base.username || base.password) throw new Error("Cloud requires HTTPS");
  return {
    url: new URL("/rest/v1/branded_dashboard_state", base),
    headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: "Bearer " + SUPABASE_SERVICE_ROLE_KEY },
  };
}
export async function GET(request: Request) {
  if (!await hasStudioAccess(request)) return json({ error: "Studio access required" }, 401);
  try {
    const adapter = cloud();
    if (adapter) {
      adapter.url.search = "?id=eq.studio&select=state,updated_at";
      const response = await fetch(adapter.url, { headers: adapter.headers, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error("Cloud read failed");
      const result = await response.json();
      if (!Array.isArray(result) || (result.length > 0 && !validState(result[0]?.state))) throw new Error("Invalid cloud response");
      return json({ state: result.length ? result[0].state : INITIAL_DASHBOARD_STATE, persistence: "supabase", version: result[0]?.updated_at ?? "0" });
    }
    if (process.env.VERCEL) return json({ state: INITIAL_DASHBOARD_STATE, persistence: "browser", version: "0" });
    try {
      const saved = await fs.readFile(stateFile, "utf-8");
      const state = JSON.parse(saved);
      if (!validState(state)) throw new Error("Invalid saved state");
      return json({ state, persistence: "disk", version: localVersion(saved) });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      return json({ state: INITIAL_DASHBOARD_STATE, persistence: "disk-init", version: "0" });
    }
  } catch {
    return json({ error: "Dashboard storage unavailable. No saved state was replaced." }, 502);
  }
}
export async function PUT(request: Request) {
  if (!studioSameOrigin(request)) return json({ error: "Origin rejected" }, 403);
  if (!await hasStudioAccess(request)) return json({ error: "Studio access required" }, 401);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return json({ error: "JSON required" }, 415);
  if (Number(request.headers.get("content-length")) > maxBytes) return json({ error: "State too large" }, 413);
  const raw = await request.text().catch(() => "");
  if (Buffer.byteLength(raw) > maxBytes) return json({ error: "State too large" }, 413);
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return json({ error: "Invalid JSON" }, 400); }
  if (!validState(body)) return json({ error: "Invalid dashboard state" }, 400);
  const updated = { ...body, lastSavedAt: new Date().toISOString() };
  try {
    const expected = request.headers.get("if-match")?.replace(/^"|"$/g, "");
    if (expected !== undefined && expected !== "0" && !/^[a-f0-9]{64}$/.test(expected) &&
        !/^\d{4}-\d{2}-\d{2}T[0-9:.]+(?:Z|[+-]\d{2}:\d{2})$/.test(expected)) {
      return json({ error: "Invalid stored revision" }, 400);
    }
    const conflict = () => json({ error: "This dashboard changed elsewhere. Reload before saving again." }, 409);
    const adapter = cloud();
    if (adapter) {
      const method = expected && expected !== "0" ? "PATCH" : "POST";
      if (method === "POST") adapter.url.searchParams.set("on_conflict", "id");
      else {
        adapter.url.searchParams.set("id", "eq.studio");
        adapter.url.searchParams.set("updated_at", "eq." + expected);
      }
      const resolution = method === "PATCH" ? "" : expected === "0" ? "resolution=ignore-duplicates," : "resolution=merge-duplicates,";
      const response = await fetch(adapter.url, { method, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000), headers: {
        ...adapter.headers, "Content-Type": "application/json", Prefer: resolution + "return=representation",
      }, body: JSON.stringify({ id: "studio", state: updated, updated_at: updated.lastSavedAt }) });
      if (!response.ok) throw new Error("Cloud write failed");
      const written = await response.json();
      if (Array.isArray(written) && !written.length && expected !== undefined) return conflict();
      if (!written?.[0]?.updated_at) throw new Error("Missing cloud revision");
      return json({ ok: true, persistence: "supabase", lastSavedAt: updated.lastSavedAt, version: written[0].updated_at });
    }
    if (process.env.VERCEL) return json({ ok: false, persistence: "browser", error: "No shared storage configured" }, 503);
    const next = diskSaveQueue.then(async () => {
      let current = "0";
      try { current = localVersion(await fs.readFile(stateFile, "utf-8")); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
      if (expected !== undefined && current !== expected) return conflict();
      await fs.mkdir(dir, { recursive: true });
      const pending = path.join(dir, ".dashboard-" + randomUUID() + ".tmp");
      const serialized = JSON.stringify(updated, null, 2);
      try {
        await fs.writeFile(pending, serialized, { encoding: "utf-8", flag: "wx" });
        await fs.rename(pending, stateFile);
      } finally { await fs.rm(pending, { force: true }).catch(() => undefined); }
      return json({ ok: true, persistence: "disk", lastSavedAt: updated.lastSavedAt, version: localVersion(serialized) });
    });
    diskSaveQueue = next.catch(() => undefined);
    return await next;
  } catch {
    return json({ error: "Dashboard save failed. Storage is unavailable." }, 502);
  }
}
