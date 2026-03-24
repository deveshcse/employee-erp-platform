
export interface DashboardStats {
  // SUPER_ADMIN
  registrationTrend?: { _id: { year: number; month: number }; count: number }[];
  totalCompanies?: number;

  // COMPANY_ADMIN
  leadStats?: { _id: string; count: number }[];
  revenueTrend?: { _id: { year: number; month: number }; revenue: number }[];

  // EMPLOYEE
  taskStats?: { _id: string; count: number }[];
  attendanceStats?: { _id: string; count: number }[];
}

export interface DashboardResponse {
  statusCode: number;
  data: DashboardStats;
  message: string;
  success: boolean;
}
