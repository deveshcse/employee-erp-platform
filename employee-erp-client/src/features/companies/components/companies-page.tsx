import { PageHeader } from "@/shared/components/page-header";
import { AddCompanyDialog } from "./add-company-dialog";
import { useAuth } from "@/providers/auth-provider";
import { Can } from "@/features/auth/rbac/can";
import { RESOURCES, ACTIONS } from "@/features/auth/rbac/constants";

export default function CompaniesPage() {
  const { user } = useAuth();

  // Debugging user state
  console.log("[CompaniesPage] Current User:", {
    email: user?.email,
    role: user?.role,
    isAuthenticated: !!user
  });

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
        {/* Feature implementation will come here */}
      </div>
    </div>
  );
}
