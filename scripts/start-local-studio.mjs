import { spawn } from "node:child_process";
const port = process.argv[2] ?? "3000";
if (!/^\d{1,5}$/.test(port) || Number(port) < 1 || Number(port) > 65535) throw new Error("Supply a valid local HTTP port.");
const proc = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1", "--port", port], {
  stdio: "inherit",
  env: { ...process.env, STUDIO_LOCAL_TRUST: "1" }
});
proc.on("exit", (code) => { process.exitCode = code ?? 0; });

