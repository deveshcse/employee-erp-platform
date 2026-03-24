import { PageHeader } from "@/shared/components/page-header";

export default function EmployeesPage() {
  return (
    <div className="flex flex-col gap-4 pb-4 md:gap-6 md:pb-6">
      <PageHeader 
        title="Employee Directory" 
        description="View and manage employee profiles, departments, and organizational roles." 
      />
      <div className="px-4 lg:px-6">
        {/* Employees list here */}
      </div>
    </div>
  );
}
