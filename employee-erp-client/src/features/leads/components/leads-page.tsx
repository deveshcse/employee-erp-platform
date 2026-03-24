import { PageHeader } from "@/shared/components/page-header";

export default function LeadsPage() {
  return (
    <div className="flex flex-col gap-4 pb-4 md:gap-6 md:pb-6">
      <PageHeader 
        title="Sales Leads" 
        description="Track potential clients and manage your sales pipeline conversion status." 
      />
      <div className="px-4 lg:px-6">
        {/* Leads table here */}
      </div>
    </div>
  );
}
