import { Suspense } from "react";
import { ParentModule } from "@/modules/parent/ParentModule";

export default function ParentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F7FC]" />}>
      <ParentModule />
    </Suspense>
  );
}
