import { Suspense } from "react";
import { StudentModule } from "@/modules/student/StudentModule";

export default function StudentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F7FC]" />}>
      <StudentModule />
    </Suspense>
  );
}
