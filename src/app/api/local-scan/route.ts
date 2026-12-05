import { hasStudioAccess } from "@/lib/studio-auth";
import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import type { LocalFileEntry } from "@/lib/types";

const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  ".vercel",
  "Library",
  "Temp",
  "Obj",
  "Logs",
  "UserSettings",
  "Build",
  "Builds",
  "dist",
  "out",
  ".vs",
  ".idea",
  "__pycache__",
  ".godot",
]);

const MAX_DEPTH = 3;
const MAX_FILES_PER_FOLDER = 250;

async function scanDirectory(
  dirPath: string,
  projectFolder: string,
  rootPath: string,
  depth: number,
  results: LocalFileEntry[],
  counter: { count: number }
) {
  if (depth > MAX_DEPTH || counter.count >= MAX_FILES_PER_FOLDER) return;

  let entries;
  try {
    entries = await fs.readdir(dirPath, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (counter.count >= MAX_FILES_PER_FOLDER) break;
    if (entry.name.startsWith(".") || /(^|[-_.])(secret|credentials?|token|password|wallet|keystore)([-_.]|$)|\.(pem|key|pfx|p12|kdbx)$/i.test(entry.name)) continue;
    if (entry.isSymbolicLink()) continue;

    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      try { if ((await fs.lstat(fullPath)).isSymbolicLink()) continue; } catch { continue; }
      await scanDirectory(
        fullPath,
        projectFolder,
        rootPath,
        depth + 1,
        results,
        counter
      );
    } else if (entry.isFile()) {
      try {
        const stat = await fs.stat(fullPath);
        counter.count += 1;
        results.push({
          projectFolder,
          relativePath: path.relative(rootPath, fullPath).replaceAll("\\", "/"),
          fileName: entry.name,
          extension: path.extname(entry.name).toLowerCase() || "file",
          sizeBytes: stat.size,
          modifiedAt: stat.mtime.toISOString(),
        });
      } catch {
        // skip unreadable files
      }
    }
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const loopback = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i;
  const forwarded = request.headers.get("x-forwarded-host");
  const disabled = process.env.VERCEL || process.platform !== "win32" ||
    !process.env.LOCAL_WORKSPACE_ROOT || !loopback.test(url.host) ||
    !loopback.test(request.headers.get("host") ?? "") ||
    (forwarded && !loopback.test(forwarded)) || !await hasStudioAccess(request);
  const unavailable = () => NextResponse.json(
    { available: false, folders: [], files: [] },
    { headers: { "Cache-Control": "private, no-store" } }
  );
  if (disabled) return unavailable();
  const resolvedRoot = path.resolve(process.cwd(), process.env.LOCAL_WORKSPACE_ROOT!);
  const requestedFolder = url.searchParams.get("folder");
  if (requestedFolder !== null && (!requestedFolder || /[\/\\\u0000-\u001f:]/.test(requestedFolder) || /^\./.test(requestedFolder))) {
    return unavailable();
  }

  try {
    const topEntries = await fs.readdir(resolvedRoot, { withFileTypes: true });
    const directories = topEntries.filter(
      (e) => e.isDirectory() && !e.name.startsWith(".") && !IGNORED_DIRS.has(e.name) && !e.isSymbolicLink() && (requestedFolder === null || e.name.toLowerCase() === requestedFolder.toLowerCase())
    );

    const allFiles: LocalFileEntry[] = [];
    const folders: { name: string; modifiedAt: string }[] = [];

    for (const dir of directories) {
      const folderPath = path.join(resolvedRoot, dir.name);
      try {
        const stat = await fs.lstat(folderPath);
        if (stat.isSymbolicLink()) continue;
        const relative = path.relative(await fs.realpath(resolvedRoot), await fs.realpath(folderPath));
        if (relative.startsWith("..") || path.isAbsolute(relative)) continue;
        folders.push({
          name: dir.name,
          modifiedAt: stat.mtime.toISOString(),
        });
      } catch {
        continue;
      }
      await scanDirectory(
        folderPath,
        dir.name,
        folderPath,
        0,
        allFiles,
        { count: 0 }
      );
    }

    allFiles.sort(
      (a, b) =>
        new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
    );

    return NextResponse.json({
      available: true,
      scannedAt: new Date().toISOString(),
      folders: folders.sort(
        (a, b) =>
          new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
      ),
      files: allFiles.slice(0, 45),
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return unavailable();
  }
}
