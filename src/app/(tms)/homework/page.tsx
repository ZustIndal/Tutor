import React, { Suspense } from "react";
import { HomeworkModule } from "@/modules/homework/HomeworkModule";

export default function HomeworkPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading homework...</div>}>
      <HomeworkModule />
    </Suspense>
  );
}
