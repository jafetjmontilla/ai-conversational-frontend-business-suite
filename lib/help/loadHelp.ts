import { readFile } from "fs/promises";
import path from "path";
import { getHelpBySlug, type HelpMeta } from "./catalog";

const CONTENT_DIR = path.join(process.cwd(), "content", "help");

export type LoadedHelp = HelpMeta & {
  markdown: string;
};

export async function loadHelpBySlug(slug: string): Promise<LoadedHelp | null> {
  const meta = getHelpBySlug(slug);
  if (!meta) return null;
  const markdown = await readFile(path.join(CONTENT_DIR, meta.file), "utf8");
  return { ...meta, markdown };
}
