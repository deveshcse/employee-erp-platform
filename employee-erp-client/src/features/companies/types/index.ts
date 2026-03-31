import { z } from "zod";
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

// ---------------------------------------------------------------------------
// Base API types
// ---------------------------------------------------------------------------
export interface BaseApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}

export type CreateCompanyApiResponse = BaseApiResponse<CreateCompanyResponse>;

// ---------------------------------------------------------------------------
// Listing types
// ---------------------------------------------------------------------------
export interface Company {
  id: string;
  name: string;
  email: string;
  address: string;
  contactNumber: string;
  gstNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyListResponse {
  companies: Company[];
  totalCount: number;
}

export type CompanyListApiResponse = BaseApiResponse<CompanyListResponse>;

// ---------------------------------------------------------------------------
// Query variables
// ---------------------------------------------------------------------------
export interface CompanyListQueryVariables {
  page: number;
  pageSize: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
