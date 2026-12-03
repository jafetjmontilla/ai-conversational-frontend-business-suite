import { notFound } from "next/navigation";
import { HelpArticleContent } from "@/components/help/HelpArticleContent";
import { loadHelpBySlug } from "@/lib/help";

type PageProps = {
  params: Promise<{ businessId: string; slug: string[] }>;
};

export default async function BusinessHelpArticlePage({ params }: PageProps) {
  const { slug: parts } = await params;
  const slug = parts?.[0];
  if (!slug || parts.length !== 1) notFound();

  const loaded = await loadHelpBySlug(slug);
  if (!loaded) notFound();

  const { markdown, ...doc } = loaded;
  return <HelpArticleContent doc={doc} markdown={markdown} />;
}
