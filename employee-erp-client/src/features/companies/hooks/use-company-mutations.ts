import { createApiMutation } from "@/shared/hooks/use-api-mutation";
import type { CreateCompanyApiResponse, CreateCompanyInput } from "../types";

export const useCreateCompanyMutation = createApiMutation<CreateCompanyApiResponse, CreateCompanyInput>({
  method: "POST",
  url: "/company",
  invalidate: [["companies"]], // Invalidate companies list on success
});
