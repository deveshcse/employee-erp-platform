import { PageHeader } from "@/shared/components/page-header";

export default function PayrollPage() {
  return (
    <div className="flex flex-col gap-4 pb-4 md:gap-6 md:pb-6">
      <PageHeader 
        title="Payroll Management" 
        description="Process salaries, manage deductions, and view payslip history for all employees." 
      />
      <div className="px-4 lg:px-6">
        {/* Payroll processing content here */}
      </div>
    </div>
  );
}
