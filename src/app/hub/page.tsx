import React, { Suspense } from "react";
import { ResourceHubModule } from "@/modules/hub/ResourceHubModule";

export default function ResourceHubPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading Resource Hub...</div>}>
      <ResourceHubModule />
    </Suspense>
  );
}
