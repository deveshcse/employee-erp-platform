import type { ReactNode } from "react";
import { useAuth } from "@/providers/auth-provider";
import { hasPermission } from "./permissions";
import type { Resource, Action } from "./constants";

interface CanProps {
  perform: Action;
  on: Resource;
  children: ReactNode;
  fallback?: ReactNode;
}

export function Can({ perform, on, children, fallback = null }: CanProps) {
  const { user } = useAuth();
  
  const isAllowed = hasPermission(user?.role, on, perform);

  if (isAllowed) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}
