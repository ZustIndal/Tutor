import { Suspense } from "react";
import { TutorNotesModule } from "@/modules/notes/TutorNotesModule";

export default function TutorNotesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F7FC]" />}>
      <TutorNotesModule />
    </Suspense>
  );
}
