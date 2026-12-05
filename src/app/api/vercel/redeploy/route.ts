import { NextResponse } from "next/server";
import { hasStudioAccess, canMutateStudio } from "@/lib/studio-auth";
const validId = (id: unknown): id is string => typeof id === "string" && /^dpl_[A-Za-z0-9]{6,80}$/.test(id);
function respond(data: object, status=200) { return NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store"}}); }
function vercel(path: string, query: Record<string,string> = {}, data?: object) {
 const url=new URL("https://api.vercel.com"+path);
 for (const [key,value] of Object.entries(query)) url.searchParams.set(key,value);
 if (process.env.VERCEL_TEAM_ID) url.searchParams.set("teamId",process.env.VERCEL_TEAM_ID);
 return fetch(url,{method:data?"POST":"GET",headers:{Authorization:"Bearer "+process.env.VERCEL_TOKEN,"Content-Type":"application/json"},body:data?JSON.stringify(data):undefined,cache:"no-store", redirect:"error",signal:AbortSignal.timeout(15000)});
}
export async function GET(request: Request) {
 if (!await hasStudioAccess(request)) return respond({error:"Studio sign-in required."},401);
 if (process.env.STUDIO_ENABLE_VERCEL_LOGS !== "1" || !process.env.VERCEL_TOKEN) return respond({error:"Build logs are disabled on this server."},503);
 const id=new URL(request.url).searchParams.get("id");
 if (!validId(id)) return respond({error:"Invalid deployment ID."},400);
 try {
  const upstream=await vercel("/v3/deployments/"+id+"/events",{builds:"1",limit:"100",direction:"backward"});
  if (!upstream.ok) return respond({error:"Vercel could not load the build log ("+upstream.status+")."},502);
  const events: Array<{text?:unknown;payload?:{text?:unknown}}> = await upstream.json();
  if (!Array.isArray(events)) return respond({error:"Unexpected build log response."},502);
  const lines=events.slice(0,100).flatMap(event=>{
    const text=event.text ?? event.payload?.text;
    if(typeof text!=="string")return [];
    // Logs are opt-in because upstream text can contain private information.
    return [text.slice(0,1500).replace(/(?:Bearer\s+|(?:token|password|secret|api[_-]?key)\s*[=:]\s*)[^\s,;]+/gi,"[redacted]").replace(/\b(?:ghp_|github_pat_|vcp_|vercel_)[A-Za-z0-9_-]{12,}/g,"[redacted]")];
  }).reverse();
  return respond({lines});
 } catch { return respond({error:"Could not parse or reach Vercel build logs."},502); }
}
export async function POST(request: Request) {
 if (!await canMutateStudio(request)) return respond({error:"Studio sign-in required."},403);
 if (process.env.STUDIO_ENABLE_VERCEL_REDEPLOY!=="1" || !process.env.VERCEL_TOKEN) return respond({error:"Preview redeploys are disabled on this server."},503);
 const body=await request.json().catch(()=>null);
 if (!validId(body?.id) || body.confirm!=="redeploy-preview") return respond({error:"Invalid deployment ID or missing preview confirmation."},400);
 try {
  const original=await vercel("/v13/deployments/"+body.id);
  if (!original.ok) return respond({error:"Could not verify source deployment."},502);
  const deployment=await original.json();
  const allowed=(process.env.STUDIO_VERCEL_REDEPLOY_PROJECTS||"").split(",").map(s=>s.trim()).filter(Boolean);
  if ((deployment.target && deployment.target !== "preview") || deployment.customEnvironment || deployment.customEnvironmentId || typeof deployment.name!=="string" || !allowed.includes(deployment.name)) return respond({error:"Only approved standard preview projects can be redeployed."},403);
  const result=await vercel("/v13/deployments",{forceNew:"1"},{name:deployment.name,deploymentId:body.id});
  if (!result.ok) return respond({error:"Vercel rejected preview redeploy ("+result.status+")."},502);
  const fresh=await result.json();
  return respond({id:typeof fresh.id==="string"?fresh.id:undefined},202);
 } catch { return respond({error:"Vercel did not confirm redeploy. Check Vercel before retrying."},502); }
}
