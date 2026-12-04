import { z } from "zod";

/** Aceita `DD-MM-YY` (produto) e `DD-MM-YYYY` (vaults Obsidian comuns). */
export const DAY_FOLDER_RE = /^\d{2}-\d{2}-\d{2}(\d{2})?$/;

export const setVaultRootBodySchema = z.object({
  rootPath: z.string().min(1),
});

export const vaultStatusSchema = z.object({
  configured: z.boolean(),
  rootPath: z.string().nullable(),
  exists: z.boolean(),
  readable: z.boolean(),
  dayFolderCount: z.number().int().nonnegative(),
  rootMarkdownCount: z.number().int().nonnegative(),
  error: z.string().nullable(),
});

export const vaultDaySchema = z.object({
  folder: z.string(),
  markdownCount: z.number().int().nonnegative(),
});

export const vaultFileSchema = z.object({
  name: z.string(),
  relativePath: z.string(),
  sizeBytes: z.number().int().nonnegative(),
  modifiedAt: z.string().datetime().nullable(),
  preview: z.string(),
});

export type VaultStatus = z.infer<typeof vaultStatusSchema>;
export type VaultDay = z.infer<typeof vaultDaySchema>;
