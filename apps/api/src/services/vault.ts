import { access, readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { constants as fsConstants } from "node:fs";
import { getSetting, setSetting } from "../db/settings.js";
import { DAY_FOLDER_RE, type VaultDay, type VaultStatus } from "../schemas/vault.js";

const VAULT_ROOT_KEY = "vault_root";

/** Path em runtime (PATCH), SQLite, ou ESTUDOS_ROOT no env. Nunca hardcodar path pessoal. */
let runtimeRoot: string | null = null;

export type VaultMarkdownFile = {
  name: string;
  relativePath: string;
  sizeBytes: number;
  modifiedAt: string | null;
  preview: string;
};

export type VaultNote = {
  name: string;
  relativePath: string;
  dayFolder: string | null;
  content: string;
  sizeBytes: number;
};

function expandHome(input: string): string {
  const trimmed = input.trim();
  if (trimmed.startsWith("~/")) {
    return path.join(process.env.HOME ?? "", trimmed.slice(2));
  }
  return trimmed;
}

export function getConfiguredRoot(): string | null {
  const fromRuntime = runtimeRoot?.trim();
  if (fromRuntime) return expandHome(fromRuntime);

  try {
    const fromDb = getSetting(VAULT_ROOT_KEY)?.trim();
    if (fromDb) return expandHome(fromDb);
  } catch {
    // DB ainda nao inicializado em imports cedo — ignora.
  }

  const fromEnv = process.env.ESTUDOS_ROOT?.trim();
  if (fromEnv) return expandHome(fromEnv);
  return null;
}

export function setVaultRoot(rootPath: string): string {
  const resolved = path.resolve(expandHome(rootPath));
  runtimeRoot = resolved;
  setSetting(VAULT_ROOT_KEY, resolved);
  return resolved;
}

async function assertReadableDir(root: string): Promise<void> {
  await access(root, fsConstants.R_OK);
  const info = await stat(root);
  if (!info.isDirectory()) {
    throw Object.assign(new Error("vault_root_not_directory"), { status: 400 });
  }
}

/** Garante que `candidate` está dentro do root (anti path traversal). */
function resolveInsideRoot(root: string, relativeOrName: string): string {
  const cleaned = relativeOrName.replaceAll("\\", "/");
  if (cleaned.includes("\0") || path.isAbsolute(cleaned)) {
    throw Object.assign(new Error("invalid_path"), { status: 400 });
  }
  const absolute = path.resolve(root, cleaned);
  const rootResolved = path.resolve(root);
  if (
    absolute !== rootResolved &&
    !absolute.startsWith(rootResolved + path.sep)
  ) {
    throw Object.assign(new Error("path_outside_vault"), { status: 400 });
  }
  return absolute;
}

const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"]);

async function previewMarkdown(filePath: string, max = 180): Promise<string> {
  try {
    const raw = await readFile(filePath, "utf8");
    const oneLine = raw.replace(/\s+/g, " ").trim();
    return oneLine.length > max ? `${oneLine.slice(0, max)}…` : oneLine;
  } catch {
    return "";
  }
}

function isImagePath(filePath: string): boolean {
  return IMAGE_EXT.has(path.extname(filePath).toLowerCase());
}

function contentTypeFor(filePath: string): string {
  switch (path.extname(filePath).toLowerCase()) {
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".gif":
      return "image/gif";
    case ".webp":
      return "image/webp";
    case ".svg":
      return "image/svg+xml";
    default:
      return "application/octet-stream";
  }
}

/** Busca imagem pelo nome (estilo Obsidian `![[file.png]]`) em até 3 níveis. */
async function findImageByBasename(
  root: string,
  basename: string,
): Promise<string | null> {
  const target = basename.toLowerCase();

  async function walk(dir: string, depth: number): Promise<string | null> {
    if (depth > 3) return null;
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const absolute = path.join(dir, entry.name);
      if (entry.isFile() && entry.name.toLowerCase() === target) {
        return absolute;
      }
      if (entry.isDirectory()) {
        const hit = await walk(absolute, depth + 1);
        if (hit) return hit;
      }
    }
    return null;
  }

  return walk(root, 0);
}

export type VaultAsset = {
  absolutePath: string;
  relativePath: string;
  contentType: string;
  bytes: Buffer;
};

/**
 * Resolve asset de imagem por path relativo ou só pelo nome do arquivo.
 * Usado para embeds Obsidian `![[print.png]]` e markdown `![](print.png)`.
 */
export async function readVaultAsset(input: {
  path?: string;
  name?: string;
}): Promise<VaultAsset> {
  const root = getConfiguredRoot();
  if (!root) {
    throw Object.assign(new Error("vault_not_configured"), { status: 400 });
  }
  await assertReadableDir(root);

  let absolute: string | null = null;

  if (input.path?.trim()) {
    absolute = resolveInsideRoot(root, input.path.trim());
  } else if (input.name?.trim()) {
    const bare = path.basename(input.name.trim());
    absolute = await findImageByBasename(root, bare);
  }

  if (!absolute) {
    throw Object.assign(new Error("asset_not_found"), { status: 404 });
  }

  if (!isImagePath(absolute)) {
    throw Object.assign(new Error("only_images_allowed"), { status: 400 });
  }

  const info = await stat(absolute);
  if (!info.isFile()) {
    throw Object.assign(new Error("asset_not_found"), { status: 404 });
  }

  const bytes = await readFile(absolute);
  return {
    absolutePath: absolute,
    relativePath: path.relative(root, absolute),
    contentType: contentTypeFor(absolute),
    bytes,
  };
}

export async function getVaultStatus(): Promise<VaultStatus> {
  const rootPath = getConfiguredRoot();
  if (!rootPath) {
    return {
      configured: false,
      rootPath: null,
      exists: false,
      readable: false,
      dayFolderCount: 0,
      rootMarkdownCount: 0,
      error: "defina ESTUDOS_ROOT ou PATCH /api/vault/root",
    };
  }

  try {
    await assertReadableDir(rootPath);
    const entries = await readdir(rootPath, { withFileTypes: true });
    const dayFolderCount = entries.filter(
      (e) => e.isDirectory() && DAY_FOLDER_RE.test(e.name),
    ).length;
    const rootMarkdownCount = entries.filter(
      (e) => e.isFile() && e.name.toLowerCase().endsWith(".md"),
    ).length;
    return {
      configured: true,
      rootPath,
      exists: true,
      readable: true,
      dayFolderCount,
      rootMarkdownCount,
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "vault_unreadable";
    return {
      configured: true,
      rootPath,
      exists: false,
      readable: false,
      dayFolderCount: 0,
      rootMarkdownCount: 0,
      error: message,
    };
  }
}

export async function listVaultDays(): Promise<{
  rootPath: string;
  days: VaultDay[];
}> {
  const root = getConfiguredRoot();
  if (!root) {
    throw Object.assign(new Error("vault_not_configured"), { status: 400 });
  }
  await assertReadableDir(root);

  const entries = await readdir(root, { withFileTypes: true });
  const days: VaultDay[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory() || !DAY_FOLDER_RE.test(entry.name)) continue;
    const dayPath = path.join(root, entry.name);
    const files = await readdir(dayPath, { withFileTypes: true });
    const markdownCount = files.filter(
      (f) => f.isFile() && f.name.toLowerCase().endsWith(".md"),
    ).length;
    days.push({ folder: entry.name, markdownCount });
  }

  days.sort((a, b) => b.folder.localeCompare(a.folder));
  return { rootPath: root, days };
}

export async function listMarkdownInDay(
  dayFolder: string,
): Promise<{ dayFolder: string; files: VaultMarkdownFile[] }> {
  const root = getConfiguredRoot();
  if (!root) {
    throw Object.assign(new Error("vault_not_configured"), { status: 400 });
  }
  if (!DAY_FOLDER_RE.test(dayFolder)) {
    throw Object.assign(new Error("invalid_day_folder"), { status: 400 });
  }

  const dayPath = resolveInsideRoot(root, dayFolder);
  await assertReadableDir(dayPath);

  const entries = await readdir(dayPath, { withFileTypes: true });
  const files: VaultMarkdownFile[] = [];

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".md")) continue;
    const absolute = path.join(dayPath, entry.name);
    const info = await stat(absolute);
    files.push({
      name: entry.name,
      relativePath: path.join(dayFolder, entry.name),
      sizeBytes: info.size,
      modifiedAt: info.mtime.toISOString(),
      preview: await previewMarkdown(absolute),
    });
  }

  files.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  return { dayFolder, files };
}

export async function listRootMarkdown(): Promise<{
  files: VaultMarkdownFile[];
}> {
  const root = getConfiguredRoot();
  if (!root) {
    throw Object.assign(new Error("vault_not_configured"), { status: 400 });
  }
  await assertReadableDir(root);

  const entries = await readdir(root, { withFileTypes: true });
  const files: VaultMarkdownFile[] = [];

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".md")) continue;
    const absolute = path.join(root, entry.name);
    const info = await stat(absolute);
    files.push({
      name: entry.name,
      relativePath: entry.name,
      sizeBytes: info.size,
      modifiedAt: info.mtime.toISOString(),
      preview: await previewMarkdown(absolute),
    });
  }

  files.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  return { files };
}

export async function readVaultNote(relativePath: string): Promise<VaultNote> {
  const root = getConfiguredRoot();
  if (!root) {
    throw Object.assign(new Error("vault_not_configured"), { status: 400 });
  }

  const normalized = relativePath.replaceAll("\\", "/");
  if (!normalized.toLowerCase().endsWith(".md")) {
    throw Object.assign(new Error("only_markdown_allowed"), { status: 400 });
  }

  const absolute = resolveInsideRoot(root, normalized);
  const info = await stat(absolute);
  if (!info.isFile()) {
    throw Object.assign(new Error("not_a_file"), { status: 404 });
  }

  const content = await readFile(absolute, "utf8");
  const parts = normalized.split("/");
  const name = parts.at(-1) ?? normalized;
  const dayFolder =
    parts.length >= 2 && DAY_FOLDER_RE.test(parts[0] ?? "")
      ? (parts[0] ?? null)
      : null;

  return {
    name,
    relativePath: normalized,
    dayFolder,
    content,
    sizeBytes: info.size,
  };
}
