import React, { Suspense } from "react";
import { LecturesModule } from "@/modules/lectures/LecturesModule";

export default function LecturesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading lectures...</div>}>
      <LecturesModule />
    </Suspense>
  );
}
