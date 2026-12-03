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
    if (entry.name.startsWith(".") && entry.name !== ".env.example") continue;

    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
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

export async function GET() {
  if (process.env.VERCEL) {
    return NextResponse.json({
      available: false,
      reason: "Local filesystem scanning is only active when running locally.",
      folders: [],
      files: [],
    });
  }

  const rootSetting = process.env.LOCAL_WORKSPACE_ROOT || "..";
  const resolvedRoot = path.resolve(process.cwd(), rootSetting);

  try {
    const topEntries = await fs.readdir(resolvedRoot, { withFileTypes: true });
    const directories = topEntries.filter(
      (e) => e.isDirectory() && !e.name.startsWith(".") && !IGNORED_DIRS.has(e.name)
    );

    const allFiles: LocalFileEntry[] = [];
    const folders: { name: string; modifiedAt: string }[] = [];

    for (const dir of directories) {
      const folderPath = path.join(resolvedRoot, dir.name);
      try {
        const stat = await fs.stat(folderPath);
        folders.push({
          name: dir.name,
          modifiedAt: stat.mtime.toISOString(),
        });
      } catch {
        // ignore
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
      workspaceRoot: resolvedRoot,
      scannedAt: new Date().toISOString(),
      folders: folders.sort(
        (a, b) =>
          new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
      ),
      files: allFiles.slice(0, 45),
    });
  } catch (error) {
    return NextResponse.json({
      available: false,
      reason:
        error instanceof Error ? error.message : "Could not scan local workspace",
      folders: [],
      files: [],
    });
  }
}
