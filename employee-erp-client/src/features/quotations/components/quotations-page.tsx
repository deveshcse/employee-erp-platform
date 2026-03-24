import { PageHeader } from "@/shared/components/page-header";

export default function QuotationsPage() {
  return (
    <div className="flex flex-col gap-4 pb-4 md:gap-6 md:pb-6">
      <PageHeader 
        title="Quotations" 
        description="Create and manage professional price quotes and proposals for your customers." 
      />
      <div className="px-4 lg:px-6">
        {/* Quotations list here */}
      </div>
    </div>
  );
}
