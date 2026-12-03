"use client";

import { DevDocsGate } from "@/components/docs/DevDocsGate";
import { DocsIndexContent } from "@/components/docs/DocsIndexContent";

export default function BusinessDocsPage() {
  return (
    <DevDocsGate>
      <DocsIndexContent />
    </DevDocsGate>
  );
}
