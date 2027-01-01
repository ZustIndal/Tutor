import { PageHeader } from "@/components/ui/PageHeader";
import { GlobalNoticeboardView } from "@/modules/notifications/GlobalNoticeboardView";

export default function TeacherNoticeboardPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        section="Announcements & Updates"
        title="Noticeboard"
        subtitle="Official notices, holiday schedules, and urgent updates posted by Academic Admin."
      />
      <GlobalNoticeboardView role="tutor" />
    </div>
  );
}
