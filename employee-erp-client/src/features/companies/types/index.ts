import { z } from "zod";
import type { ApiResponse } from "@/features/auth/types";
import { companySchema } from "../schemas/company.schema";

// ---------------------------------------------------------------------------
// Inferred types based on Zod schema
// ---------------------------------------------------------------------------
export type CreateCompanyInput = z.infer<typeof companySchema>;

// ---------------------------------------------------------------------------
// API Interaction types
// ---------------------------------------------------------------------------
export interface CompanyAdminCredentials {
  email: string;
  password: string;
}

export interface CreateCompanyResponse {
  company: {
    id: string;
    name: string;
    email: string;
    address: string;
    contactNumber: string;
    gstNumber?: string;
  };
  admin: CompanyAdminCredentials;
}

export type CreateCompanyApiResponse = ApiResponse<CreateCompanyResponse>;
