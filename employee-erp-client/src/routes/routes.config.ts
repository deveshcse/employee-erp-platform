import { lazy } from 'react';
import { 
  LayoutDashboardIcon, 
  UsersIcon, 
  Building2Icon, 
  CalendarCheckIcon, 
  BanknoteIcon, 
  ListTodoIcon, 
  UserPlusIcon, 
  FileSearchIcon, 
  FileTextIcon,
  Settings2Icon,
  CircleHelpIcon
} from 'lucide-react';

export interface RouteConfig {
  path: string;
  title: string;
  component: React.LazyExoticComponent<React.ComponentType<any>>;
  icon?: any;
  showInSidebar?: boolean;
  category?: 'main' | 'documents' | 'secondary';
}

export const routesConfig: RouteConfig[] = [
  {
    path: '/dashboard',
    title: 'Dashboard',
    icon: LayoutDashboardIcon,
    showInSidebar: true,
    category: 'main',
    component: lazy(() => import('@/features/dashboard').then(m => ({ default: m.DashboardPage }))),
  },
  {
    path: '/companies',
    title: 'Companies',
    icon: Building2Icon,
    showInSidebar: true,
    category: 'main',
    component: lazy(() => import('@/features/companies').then(m => ({ default: m.CompaniesPage }))),
  },
  {
    path: '/employees',
    title: 'Employees',
    icon: UsersIcon,
    showInSidebar: true,
    category: 'main',
    component: lazy(() => import('@/features/employees').then(m => ({ default: m.EmployeesPage }))),
  },
  {
    path: '/attendance',
    title: 'Attendance',
    icon: CalendarCheckIcon,
    showInSidebar: true,
    category: 'main',
    component: lazy(() => import('@/features/attendance').then(m => ({ default: m.AttendancePage }))),
  },
  {
    path: '/payroll',
    title: 'Payroll',
    icon: BanknoteIcon,
    showInSidebar: true,
    category: 'main',
    component: lazy(() => import('@/features/payroll').then(m => ({ default: m.PayrollPage }))),
  },
  {
    path: '/tasks',
    title: 'Tasks',
    icon: ListTodoIcon,
    showInSidebar: true,
    category: 'main',
    component: lazy(() => import('@/features/tasks').then(m => ({ default: m.TasksPage }))),
  },
  {
    path: '/leads',
    title: 'Leads',
    icon: UserPlusIcon,
    showInSidebar: true,
    category: 'documents',
    component: lazy(() => import('@/features/leads').then(m => ({ default: m.LeadsPage }))),
  },
  {
    path: '/quotations',
    title: 'Quotations',
    icon: FileSearchIcon,
    showInSidebar: true,
    category: 'documents',
    component: lazy(() => import('@/features/quotations').then(m => ({ default: m.QuotationsPage }))),
  },
  {
    path: '/invoices',
    title: 'Invoices',
    icon: FileTextIcon,
    showInSidebar: true,
    category: 'documents',
    component: lazy(() => import('@/features/invoices').then(m => ({ default: m.InvoicesPage }))),
  },
  {
    path: '/settings',
    title: 'Settings',
    icon: Settings2Icon,
    showInSidebar: true,
    category: 'secondary',
    component: lazy(() => Promise.resolve({ default: () => null })), // Placeholder
  },
  {
    path: '/help',
    title: 'Get Help',
    icon: CircleHelpIcon,
    showInSidebar: true,
    category: 'secondary',
    component: lazy(() => Promise.resolve({ default: () => null })), // Placeholder
  },
];
