import { lazy, Suspense, useMemo } from "react";
import { SectionCards } from "@/components/section-cards";
import { Loader2, AlertCircle } from "lucide-react";
import { PageHeader } from "@/shared/components/page-header";
import dashboardData from "@/app/dashboard/data.json";
import { useAuth } from "@/providers/auth-provider";
import { useDashboardStats } from "../api/dashboard.api";

const ChartAreaInteractive = lazy(() =>
  import("@/shared/components/chart-area-interactive").then((m) => ({
    default: m.ChartAreaInteractive,
  }))
);

const DataTable = lazy(() =>
  import("@/shared/components/data-table").then((m) => ({
    default: m.DataTable,
  }))
);

const RegistrationTrendChart = lazy(() =>
  import("./registration-trend-chart").then((m) => ({
    default: m.RegistrationTrendChart,
  }))
);

const LeadAndRevenueCharts = lazy(() =>
  import("./lead-revenue-charts").then((m) => ({
    default: m.LeadAndRevenueCharts,
  }))
);

const TaskAndAttendanceCharts = lazy(() =>
  import("./task-attendance-charts").then((m) => ({
    default: m.TaskAndAttendanceCharts,
  }))
);

const ComponentLoader = () => (
  <div className="flex h-48 w-full items-center justify-center rounded-lg border border-dashed">
    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
  </div>
);

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    data: response,
    isLoading: isStatsLoading,
    isError: isStatsError,
  } = useDashboardStats(undefined);

  const stats = response?.data;

  const roleSpecificComponent = useMemo(() => {
    if (isStatsLoading || isStatsError || !stats) return null;

    switch (user?.role) {
      case "SUPER_ADMIN":
        return stats.registrationTrend ? (
          <RegistrationTrendChart data={stats.registrationTrend} />
        ) : null;

      case "COMPANY_ADMIN":
        return stats.leadStats && stats.revenueTrend ? (
          <LeadAndRevenueCharts
            leadStats={stats.leadStats}
            revenueTrend={stats.revenueTrend}
          />
        ) : null;

      case "EMPLOYEE":
        return stats.taskStats && stats.attendanceStats ? (
          <TaskAndAttendanceCharts
            taskStats={stats.taskStats}
            attendanceStats={stats.attendanceStats}
          />
        ) : null;

      default:
        return null;
    }
  }, [user?.role, stats, isStatsLoading, isStatsError]);

  return (
    <div className="flex flex-col gap-4 pb-4 md:gap-6 md:pb-6">
      <PageHeader
        title={`${user?.role?.toLowerCase().replaceAll("_", " ") || ""} Dashboard Overview`}
        description="Monitor your business performance, recent activities, and key metrics at a glance."
      />

      <div className="px-4 lg:px-6">
        <SectionCards />
      </div>

      <div className="px-4 lg:px-6">
        <Suspense fallback={<ComponentLoader />}>
          <ChartAreaInteractive />
        </Suspense>
      </div>

      {/* Role-Based Charts Section */}
      <div className="px-4 lg:px-6">
        <div className="mb-4">
          <h2 className="text-lg font-semibold">Role-Specific Metrics</h2>
        </div>

        {isStatsLoading ? (
          <ComponentLoader />
        ) : (
          <Suspense fallback={<ComponentLoader />}>
            {roleSpecificComponent}
          </Suspense>
        )}
      </div>

      {isStatsError && (
        <div className="px-4 lg:px-6">
          <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-destructive">
            <AlertCircle className="size-4" />
            <span className="text-sm font-medium">
              Failed to load additional role-based metrics.
            </span>
          </div>
        </div>
      )}

      <div className="px-4 lg:px-6">
        <Suspense fallback={<ComponentLoader />}>
          <DataTable data={dashboardData} />
        </Suspense>
      </div>
    </div>
  );
}