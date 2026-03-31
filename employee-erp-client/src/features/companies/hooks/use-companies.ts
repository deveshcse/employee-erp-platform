import { createApiQuery } from "@/shared/hooks/use-api-query";
import type { CompanyListApiResponse, CompanyListQueryVariables } from "../types";

export const useCompanies = createApiQuery<CompanyListApiResponse, CompanyListQueryVariables>({
  url: "/companies",
  queryKey: (v) => [
    "companies",
    String(v.page),
    v.search ?? "",
    v.sortBy ?? "",
    v.sortOrder ?? "",
  ],
  params: (v) => ({
    page: v.page,
    pageSize: v.pageSize,
    search: v.search,
    sortBy: v.sortBy,
    sortOrder: v.sortOrder,
  }),
});
