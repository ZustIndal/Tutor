import { Suspense } from "react";
import { AdminModule } from "@/modules/admin/AdminModule";

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F7FC]" />}>
      <AdminModule />
    </Suspense>
  );
}
