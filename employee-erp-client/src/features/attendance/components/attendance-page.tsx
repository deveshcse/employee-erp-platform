import { PageHeader } from "@/shared/components/page-header";

export default function AttendancePage() {
  return (
    <div className="flex flex-col gap-4 pb-4 md:gap-6 md:pb-6">
      <PageHeader 
        title="Attendance Tracking" 
        description="Monitor employee presence, mark attendance, and generate detailed reports." 
      />
      <div className="px-4 lg:px-6">
        {/* Attendance content here */}
      </div>
    </div>
  );
}
