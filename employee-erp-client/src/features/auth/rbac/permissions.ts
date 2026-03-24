import { ROLES, RESOURCES, ACTIONS, type Role, type Resource, type Action } from "./constants";

type PermissionMap = {
  [R in Role]: Partial<{
    [Res in Resource]: Action[];
  }>;
};

export const permissions: PermissionMap = {
  [ROLES.SUPER_ADMIN]: {
    [RESOURCES.COMPANY]: [ACTIONS.MANAGE],
    [RESOURCES.USER]: [ACTIONS.MANAGE],
    [RESOURCES.SESSION]: [ACTIONS.READ, ACTIONS.DELETE],
    [RESOURCES.REPORT]: [ACTIONS.READ],
  },
  [ROLES.COMPANY_ADMIN]: {
    [RESOURCES.EMPLOYEE]: [ACTIONS.MANAGE],
    [RESOURCES.ATTENDANCE]: [ACTIONS.MANAGE],
    [RESOURCES.PAYROLL]: [ACTIONS.MANAGE],
    [RESOURCES.PAYSLIP]: [ACTIONS.MANAGE],
    [RESOURCES.TASK]: [ACTIONS.MANAGE],
    [RESOURCES.LEAD]: [ACTIONS.MANAGE],
    [RESOURCES.QUOTATION]: [ACTIONS.MANAGE],
    [RESOURCES.INVOICE]: [ACTIONS.MANAGE],
    [RESOURCES.REPORT]: [ACTIONS.READ],
    [RESOURCES.USER]: [ACTIONS.READ],
    [RESOURCES.SESSION]: [ACTIONS.READ],
  },
  [ROLES.EMPLOYEE]: {
    [RESOURCES.ATTENDANCE]: [ACTIONS.READ],
    [RESOURCES.PAYSLIP]: [ACTIONS.READ],
    [RESOURCES.TASK]: [ACTIONS.READ, ACTIONS.UPDATE],
    [RESOURCES.USER]: [ACTIONS.READ, ACTIONS.UPDATE],
  },
};

export function hasPermission(
  role: Role | string | undefined,
  resource: Resource,
  action: Action
): boolean {
  if (!role) return false;
  
  const rolePermissions = permissions[role as Role];
  if (!rolePermissions) return false;

  const allowedActions = rolePermissions[resource];
  if (!allowedActions || allowedActions.length === 0) return false;

  if (allowedActions.includes(ACTIONS.MANAGE)) return true;

  return allowedActions.includes(action);
}
