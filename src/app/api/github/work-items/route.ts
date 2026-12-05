import { NextResponse } from "next/server";
import { hasStudioAccess, canMutateStudio } from "@/lib/studio-auth";

const safe = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9_.-]{1,100}$/.test(value) && !value.endsWith("/.") && !value.endsWith("/..");
const respond = (body: object, status = 200) => NextResponse.json(body, { status, headers: {"Cache-Control":"private, no-store"} });
const headers = (token = process.env.GITHUB_TOKEN) => ({
  Accept: "application/vnd.github+json",
  "User-Agent": "Branded-Creations-Dashboard",
  ...(token ? { Authorization: "Bearer " + token } : {}),
});
type Ticket = { number: number; title: string; pull_request?: unknown };
export async function GET(request: Request) {
  if (!await hasStudioAccess(request)) return respond({ error: "Studio sign-in required." }, 401);
  const repo = new URL(request.url).searchParams.get("repo");
  if (!safe(repo)) return respond({ error: "Invalid repository." }, 400);
  try {
    const [issues, pulls] = await Promise.all(["issues", "pulls"].map(kind => fetch("https://api.github.com/repos/" + repo + "/" + kind + "?state=open&per_page=30", { headers:headers(), cache:"no-store", redirect:"error", signal:AbortSignal.timeout(10000) })));
    if (!issues.ok || !pulls.ok) return respond({error:"GitHub could not list this repository's issues and pull requests."},502);
    const issueData: Ticket[] = await issues.json();
    const pullData: Ticket[] = await pulls.json();
    const normalize = (rows: Ticket[], kind: string) => rows.filter(x => Number.isSafeInteger(x.number) && typeof x.title === "string").map(x => ({number:x.number,title:x.title,url:"https://github.com/" + repo + "/" + kind + "/" + x.number}));
    return respond({issues:normalize(issueData.filter(x => !x.pull_request),"issues"),pulls:normalize(pullData,"pull")});
  } catch { return respond({error:"GitHub is unreachable."},502); }
}

export async function POST(request: Request) {
  if (!await canMutateStudio(request)) return respond({ error: "Studio sign-in required." }, 403);
  if (process.env.STUDIO_ENABLE_GITHUB_WRITES !== "1" || !process.env.GITHUB_TOKEN) return respond({error:"GitHub issue creation is disabled on this server."},503);
  const raw = await request.text();
  if (raw.length > 50000) return respond({error:"Issue draft too long."},413);
  let data;
  try { data = JSON.parse(raw); } catch { return respond({error:"Invalid issue draft."},400); }
  const {repo,title,body,confirm} = data || {};
  if (!safe(repo) || confirm !== "create-issue" || typeof title !== "string" || !title.trim() || title.length > 256 || typeof body !== "string" || !body.trim() || body.length > 12000)
    return respond({error:"Invalid issue draft or missing confirmation."},400);
  const allowed = (process.env.STUDIO_GITHUB_WRITE_REPOS || "").split(",").map(s=>s.trim().toLowerCase()).filter(Boolean);
  if (!allowed.includes(repo.toLowerCase())) return respond({error:"Repository is not enabled for issue creation."},403);
  try {
    const upstream = await fetch("https://api.github.com/repos/" + repo + "/issues", {method:"POST",headers:{...headers(),"Content-Type":"application/json"},body:JSON.stringify({title,body}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});
    if (!upstream.ok) return respond({error:"GitHub rejected the issue ("+upstream.status+")."},502);
    const row: Ticket = await upstream.json();
    return respond({url:"https://github.com/"+repo+"/issues/"+row.number},201);
  } catch {return respond({error:"GitHub did not confirm creation. Check the repo before retrying."},502);}
}
