import { PageHeader } from "@/shared/components/page-header";
import { AddCompanyDialog } from "./add-company-dialog";
import { useAuth } from "@/providers/auth-provider";
import { Can } from "@/features/auth/rbac/can";
import { RESOURCES, ACTIONS } from "@/features/auth/rbac/constants";
import { useState } from "react";
import { DataTable } from "@/shared/data-table-server-side/data-table-server";
import { useCompanies } from "../hooks/use-companies";
import { columns } from "./companies-columns";

export default function CompaniesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sorting, setSorting] = useState<{ id: string; desc: boolean }[]>([]);

  const { data: response, isLoading } = useCompanies({
    page,
    pageSize: 10,
    search,
    sortBy: sorting[0]?.id,
    sortOrder: sorting[0]?.desc ? "desc" : "asc",
  });

  const companiesData = response?.data?.companies || [];
  const totalCount = response?.data?.totalCount || 0;

  function handlePageChange(page: number) {
    setPage(page);
  }

  function handleSearch(search: string) {
    setSearch(search);
    setPage(1);
  }

  function handleSortChange(col: string, order: "asc" | "desc") {
    setSorting([{ id: col, desc: order === "desc" }]);
    setPage(1);
  }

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
          columns={columns}
          data={companiesData}
          totalCount={totalCount}
          page={page}
          pageSize={10}
          isLoading={isLoading}
          searchValue={search}
          sorting={sorting}
          onPageChange={handlePageChange}
          onSearch={handleSearch}
          onSortChange={handleSortChange}
        />
      </div>
    </div>
  );
}
