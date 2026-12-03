import { readFile } from "fs/promises";
import path from "path";
import { getDocBySlug, type DocMeta } from "./catalog";

const CONTENT_DIR = path.join(process.cwd(), "content", "docs");

export type LoadedDoc = DocMeta & {
  markdown: string;
};

export async function loadDocMarkdown(file: string): Promise<string> {
  const fullPath = path.join(CONTENT_DIR, file);
  return readFile(fullPath, "utf8");
}

export async function loadDocBySlug(slug: string): Promise<LoadedDoc | null> {
  const meta = getDocBySlug(slug);
  if (!meta) return null;
  const markdown = await loadDocMarkdown(meta.file);
  return { ...meta, markdown };
}
