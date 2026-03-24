import { PageHeader } from "@/shared/components/page-header";

export default function InvoicesPage() {
  return (
    <div className="flex flex-col gap-4 pb-4 md:gap-6 md:pb-6">
      <PageHeader 
        title="Invoices" 
        description="Generate invoices, monitor payment statuses, and manage customer billing." 
      />
      <div className="px-4 lg:px-6">
        {/* Invoices management here */}
      </div>
    </div>
  );
}
