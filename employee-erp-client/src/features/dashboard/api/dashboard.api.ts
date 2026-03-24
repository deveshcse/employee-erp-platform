import { createApiQuery } from "@/shared/hooks/use-api-query";
import type { DashboardResponse } from "../types/dashboard.types";

export const useDashboardStats = createApiQuery<DashboardResponse, void>({
  url: "/dashboard/stats",
  queryKey: () => ["dashboard-stats"],
});
