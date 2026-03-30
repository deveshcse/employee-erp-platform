import type { ApiResponse } from "@/features/auth/types";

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

export interface CreateCompanyInput {
  company: {
    name: string;
    email: string;
    address: string;
    contactNumber: string;
    gstNumber?: string;
  };
  admin: {
    name: string;
    email: string;
    password: string;
  };
}

export type CreateCompanyApiResponse = ApiResponse<CreateCompanyResponse>;
