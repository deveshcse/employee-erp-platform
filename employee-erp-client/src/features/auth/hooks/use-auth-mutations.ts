import { createApiMutation } from "@/shared/hooks/use-api-mutation";
import type { LoginResponse, ApiResponse, AuthData } from "../types";

export const useLoginMutation = createApiMutation<LoginResponse, Record<string, string>>({
  method: "POST",
  url: "/auth/login",
  // No global onSuccess toast here as we handle it in the component for navigation
});

export const useLogoutMutation = createApiMutation<ApiResponse<null>, void>({
  method: "POST",
  url: "/auth/logout",
  onSuccess: {
    message: "Logged out",
    description: "You have been successfully logged out.",
  },
});

export const useRefreshMutation = createApiMutation<ApiResponse<AuthData>, void>({
  method: "POST",
  url: "/auth/refresh-token",
});
