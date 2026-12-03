import { notFound } from "next/navigation";
import { DevDocsGate } from "@/components/docs/DevDocsGate";
import { DocsArticleContent } from "@/components/docs/DocsArticleContent";
import { loadDocBySlug } from "@/lib/docs";

type PageProps = {
  params: Promise<{ businessId: string; slug: string[] }>;
};

export default async function BusinessDocsArticlePage({ params }: PageProps) {
  const { slug: parts } = await params;
  const slug = parts?.[0];
  if (!slug || parts.length !== 1) notFound();

  const loaded = await loadDocBySlug(slug);
  if (!loaded) notFound();

  const { markdown, ...doc } = loaded;
  return (
    <DevDocsGate>
      <DocsArticleContent doc={doc} markdown={markdown} />
    </DevDocsGate>
  );
}
