export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  COMPANY_ADMIN: "COMPANY_ADMIN",
  EMPLOYEE: "EMPLOYEE",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const RESOURCES = {
  COMPANY: "company",
  EMPLOYEE: "employee",
  ATTENDANCE: "attendance",
  PAYROLL: "payroll",
  PAYSLIP: "payslip",
  TASK: "task",
  LEAD: "lead",
  QUOTATION: "quotation",
  INVOICE: "invoice",
  USER: "user",
  SESSION: "session",
  REPORT: "report",
} as const;

export type Resource = (typeof RESOURCES)[keyof typeof RESOURCES];

export const ACTIONS = {
  CREATE: "create",
  READ: "read",
  UPDATE: "update",
  DELETE: "delete",
  MANAGE: "manage",
} as const;

export type Action = (typeof ACTIONS)[keyof typeof ACTIONS];
