import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
const root = process.cwd();
registerHooks({ resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) return next(pathToFileURL(join(root, "src", specifier.slice(2) + ".ts")).href, context);
  if (specifier === "next/server") return next("next/server.js", context);
  return next(specifier, context);
}});
const work = await mkdtemp(join(tmpdir(), "bc-state-test-"));
process.chdir(work);
try {
  for (const name of ["VERCEL","STUDIO_ORIGIN","SUPABASE_URL","SUPABASE_SERVICE_ROLE_KEY","STUDIO_LOCAL_TRUST"])
    delete process.env[name];
  const { GET, PUT } = await import("../src/app/api/state/route.ts");
  const url = "http://localhost:3000/api/state";
  const headers = { host:"localhost:3000", origin:"http://localhost:3000", "content-type":"application/json" };
  assert.equal((await GET(new Request(url, {headers}))).status, 401);
  process.env.STUDIO_LOCAL_TRUST = "1";
  let initial = await (await GET(new Request(url,{headers}))).json();
  assert.equal(initial.version, "0");
  const req = (revision, overrides = {}) => new Request(url, { method:"PUT", headers:{...headers,"if-match":revision,...overrides}, body:JSON.stringify(initial.state) });
  assert.equal((await PUT(req("0", {origin:"https://other.test"}))).status, 403);
  assert.equal((await PUT(req("0"))).status, 200);
  assert.equal((await PUT(req("0"))).status, 409);
  let saved = await (await GET(new Request(url,{headers}))).json();
  assert.match(saved.version, /^[a-f0-9]{64}$/);
  assert.equal((await PUT(req(saved.version))).status, 200);
  process.env.SUPABASE_URL = "https://supabase.test";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "synthetic-never-used";
  let call;
  globalThis.fetch = async (url, options) => {
    call = {url: String(url), options};
    return Response.json(options.method ? [{updated_at:"2026-12-05T01:30:00+00:00"}] : []);
  };
  const cloud = await (await GET(new Request(url,{headers}))).json();
  assert.equal(cloud.version,"0");
  assert.equal(cloud.persistence,"supabase");
  assert.equal((await PUT(req("0"))).status,200);
  assert.equal(call.options.method,"POST");
  assert.match(call.options.headers.Prefer,/ignore-duplicates/);
  assert.equal((await PUT(req("2026-12-05T01:30:00+00:00"))).status,200);
  assert.equal(call.options.method,"PATCH");
  assert.equal(new URL(call.url).searchParams.get("updated_at"),"eq.2026-12-05T01:30:00+00:00");
  globalThis.fetch = async () => Response.json([]);
  assert.equal((await PUT(req("2026-12-05T01:30:00+00:00"))).status,409);
  console.log("Dashboard state route checks passed (isolated disk and mocked Supabase).");
} finally {
  process.chdir(root);
  await rm(work,{recursive:true,force:true});
}

