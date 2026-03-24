import { PageHeader } from "@/shared/components/page-header";

export default function CompaniesPage() {
  return (
    <div className="flex flex-col gap-4 pb-4 md:gap-6 md:pb-6">
      <PageHeader 
        title="Companies" 
        description="Manage your partner companies, registration details, and organizational statistics." 
      />
      <div className="px-4 lg:px-6">
        {/* Feature implementation will come here */}
      </div>
    </div>
  );
}
