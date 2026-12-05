import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const STUDIO_COOKIE = "bc_studio_session";
export const SESSION_SECONDS = 8 * 60 * 60;
const loopback = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i;
const hash = (s: string) => createHash("sha256").update(s).digest();
const equal = (a: string, b: string) => timingSafeEqual(hash(a), hash(b));

export function isLocalStudio(request: Request) {
  const host = request.headers.get("host");
  const forwarded = request.headers.get("x-forwarded-host");
  return !process.env.VERCEL && process.env.STUDIO_LOCAL_TRUST === "1"
    && !!host && loopback.test(host)
    && (!forwarded || loopback.test(forwarded))
    && loopback.test(new URL(request.url).host);
}

export function studioSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const expected = process.env.STUDIO_ORIGIN;
  if (!origin || request.headers.get("sec-fetch-site") === "cross-site") return false;
  if (expected) return expected === origin;
  return !process.env.VERCEL && origin === new URL(request.url).origin
    && loopback.test(new URL(request.url).host);
}

export function studioAuthConfigured() {
  return (process.env.STUDIO_PASSCODE?.length ?? 0) >= 24
    && (process.env.STUDIO_SESSION_SECRET?.length ?? 0) >= 32
    && (!process.env.VERCEL || !!process.env.STUDIO_ORIGIN?.startsWith("https://"));
}
function signature(exp: string) {
  return createHmac("sha256", process.env.STUDIO_SESSION_SECRET!)
    .update("bc-studio:v1:" + exp + ":" + hash(process.env.STUDIO_PASSCODE!).toString("hex"))
    .digest("base64url");
}
export function issueStudioSession(passcode: unknown) {
  if (!studioAuthConfigured() || typeof passcode !== "string" ||
      passcode.length > 512 || !equal(passcode, process.env.STUDIO_PASSCODE!)) return null;
  const exp = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return exp + "." + signature(exp);
}
export async function hasStudioAccess(request: Request): Promise<boolean> {
  if (isLocalStudio(request)) return true;
  if (!studioAuthConfigured()) return false;
  const token = request.headers.get("cookie")?.split(";").map(s => s.trim())
    .find(s => s.startsWith(STUDIO_COOKIE + "="))?.slice(STUDIO_COOKIE.length + 1);
  if (!token || !/^\d{10}\.[\w-]{43}$/.test(token)) return false;
  const [exp, sig] = token.split(".");
  return Number(exp) > Math.floor(Date.now() / 1000) && equal(sig, signature(exp));
}
export async function canMutateStudio(request: Request): Promise<boolean> {
  return studioSameOrigin(request) && await hasStudioAccess(request);
}



