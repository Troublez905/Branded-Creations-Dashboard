import { NextResponse } from "next/server";
import { hasStudioAccess, issueStudioSession, isLocalStudio, SESSION_SECONDS, STUDIO_COOKIE, studioAuthConfigured, studioSameOrigin } from "@/lib/studio-auth";

const headers = { "Cache-Control": "private, no-store" };
export async function GET(request: Request) {
  return NextResponse.json({ authorized: await hasStudioAccess(request), local: isLocalStudio(request), configured: studioAuthConfigured() }, { headers });
}
export async function POST(request: Request) {
  if (!studioSameOrigin(request)) return NextResponse.json({ error: "Origin rejected" }, { status: 403, headers });
  if (!studioAuthConfigured()) return NextResponse.json({ error: "Studio sign-in is not configured." }, { status: 503, headers });
  if (!request.headers.get("content-type")?.startsWith("application/json")) return NextResponse.json({ error: "JSON required" }, { status: 415, headers });
  if (Number(request.headers.get("content-length") ?? 0) > 2048) return NextResponse.json({ error: "Request too large" }, { status: 413, headers });
  const body = await request.json().catch(() => null);
  const token = issueStudioSession(body?.passcode);
  if (!token) return NextResponse.json({ error: "Invalid passcode" }, { status: 401, headers });
  return setCookie(request, token, SESSION_SECONDS);
}
export async function DELETE(request: Request) {
  if (!studioSameOrigin(request)) return NextResponse.json({ error: "Origin rejected" }, { status: 403, headers });
  return setCookie(request, "", 0);
}
function setCookie(request: Request, value: string, maxAge: number) {
  const response = NextResponse.json({ ok: true }, { headers });
  response.cookies.set(STUDIO_COOKIE, value, { httpOnly: true, sameSite: "strict", secure: !!process.env.VERCEL || new URL(request.url).protocol === "https:", path: "/", maxAge });
  return response;
}

