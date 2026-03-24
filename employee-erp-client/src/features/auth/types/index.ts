export type UserRole = 'SUPER_ADMIN' | 'COMPANY_ADMIN' | 'EMPLOYEE';

export interface User {
  id: string; // Changed from _id to match backend service
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  companyId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthData {
  user: User;
  accessToken: string;
  refreshToken?: string;
}

export interface LoginResponse {
  statusCode: number;
  data: AuthData;
  message: string;
  success: boolean;
}

export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}

export interface AuthError {
  message: string;
  status?: number;
}
