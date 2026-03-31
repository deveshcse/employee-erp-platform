import { PageHeader } from "@/shared/components/page-header";
import { AddCompanyDialog } from "./add-company-dialog";
import { Can } from "@/features/auth/rbac/can";
import { RESOURCES, ACTIONS } from "@/features/auth/rbac/constants";
import { DataTable, useDataTable } from "@/shared/data-table-server-side/data-table-server";
import { useCompanies } from "../hooks/use-companies";
import { columns } from "./companies-columns";

export default function CompaniesPage() {
  
  const { tableProps, queryParams } = useDataTable({
    initialPageSize: 10,
  });

  const { data: response, isLoading } = useCompanies(queryParams);

  const companiesData = response?.data?.companies || [];
  const totalCount = response?.data?.totalCount || 0;

  return (
    <div className="flex flex-col gap-4 pb-4 md:gap-6 md:pb-6">
      <PageHeader
        title="Companies"
        description="Manage your partner companies, registration details, and organizational statistics."
        actions={
          <Can perform={ACTIONS.CREATE} on={RESOURCES.COMPANY}>
            <AddCompanyDialog />
          </Can>
        }
      />
      <div className="px-4 lg:px-6">
        <DataTable
          {...tableProps}
          columns={columns}
          data={companiesData}
          totalCount={totalCount}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
