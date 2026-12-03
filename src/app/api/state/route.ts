import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { INITIAL_DASHBOARD_STATE } from "@/lib/seed-data";
import type { DashboardState } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), "data");
const STATE_FILE = path.join(DATA_DIR, "dashboard-state.json");

export async function GET() {
  try {
    const raw = await fs.readFile(STATE_FILE, "utf-8");
    const parsed = JSON.parse(raw) as DashboardState;
    return NextResponse.json({
      state: parsed,
      persistence: "disk",
    });
  } catch {
    return NextResponse.json({
      state: INITIAL_DASHBOARD_STATE,
      persistence: process.env.VERCEL ? "browser" : "disk-init",
    });
  }
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as DashboardState;
    if (!body || !Array.isArray(body.projects)) {
      return NextResponse.json(
        { error: "Invalid dashboard state payload" },
        { status: 400 }
      );
    }

    const updated: DashboardState = {
      ...body,
      lastSavedAt: new Date().toISOString(),
    };

    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(STATE_FILE, JSON.stringify(updated, null, 2), "utf-8");
      return NextResponse.json({
        ok: true,
        persistence: "disk",
        lastSavedAt: updated.lastSavedAt,
      });
    } catch {
      // Read-only filesystem on Vercel serverless — client keeps localStorage copy
      return NextResponse.json({
        ok: true,
        persistence: "browser",
        lastSavedAt: updated.lastSavedAt,
      });
    }
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to save dashboard state",
      },
      { status: 500 }
    );
  }
}
