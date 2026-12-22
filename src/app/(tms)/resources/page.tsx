import React, { Suspense } from "react";
import { ResourcesModule } from "@/modules/resources/ResourcesModule";

export default function ResourcesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading resources...</div>}>
      <ResourcesModule />
    </Suspense>
  );
}
