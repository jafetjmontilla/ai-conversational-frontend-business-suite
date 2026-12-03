"use client";

import { DevDocsGate } from "@/components/docs/DevDocsGate";
import { DocsIndexContent } from "@/components/docs/DocsIndexContent";

export default function SystemDocsPage() {
  return (
    <DevDocsGate>
      <DocsIndexContent />
    </DevDocsGate>
  );
}
