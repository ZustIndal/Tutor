import { Suspense } from "react";
import { SecureClassroomModule } from "@/modules/classroom/SecureClassroomModule";

export default function ClassroomPage() {
  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-[#F7F7FC]" />}>
      <SecureClassroomModule />
    </Suspense>
  );
}
