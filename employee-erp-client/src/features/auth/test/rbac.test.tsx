import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { hasPermission } from "../rbac/permissions";
import { Can } from "../rbac/can";
import { ROLES, RESOURCES, ACTIONS } from "../rbac/constants";
import { useAuth } from "@/providers/auth-provider";

// Mock useAuth
vi.mock("@/providers/auth-provider", () => ({
  useAuth: vi.fn(),
}));

describe("RBAC System", () => {
  describe("hasPermission helper", () => {
    it("should allow SuperAdmin to manage companies", () => {
      expect(hasPermission(ROLES.SUPER_ADMIN, RESOURCES.COMPANY, ACTIONS.MANAGE)).toBe(true);
      expect(hasPermission(ROLES.SUPER_ADMIN, RESOURCES.COMPANY, ACTIONS.READ)).toBe(true);
    });

    it("should allow Employee to read tasks and update but not delete", () => {
      expect(hasPermission(ROLES.EMPLOYEE, RESOURCES.TASK, ACTIONS.READ)).toBe(true);
      expect(hasPermission(ROLES.EMPLOYEE, RESOURCES.TASK, ACTIONS.UPDATE)).toBe(true);
      expect(hasPermission(ROLES.EMPLOYEE, RESOURCES.TASK, ACTIONS.DELETE)).toBe(false);
    });

    it("should deny access for unknown role or undefined role", () => {
      expect(hasPermission(undefined, RESOURCES.TASK, ACTIONS.READ)).toBe(false);
      // @ts-ignore
      expect(hasPermission("UNKNOWN_ROLE", RESOURCES.TASK, ACTIONS.READ)).toBe(false);
    });
  });

  describe("Can component", () => {
    it("should render children if user has permission", () => {
      vi.mocked(useAuth).mockReturnValue({
        user: { role: ROLES.COMPANY_ADMIN },
        isAuthenticated: true,
        isLoading: false,
        setSession: vi.fn(),
        logout: vi.fn(),
        checkAuth: vi.fn(),
      } as any);

      render(
        <Can perform={ACTIONS.MANAGE} on={RESOURCES.EMPLOYEE}>
          <div data-testid="allowed">Allowed Content</div>
        </Can>
      );

      expect(screen.getByTestId("allowed")).toBeDefined();
    });

    it("should render fallback if user lacks permission", () => {
      vi.mocked(useAuth).mockReturnValue({
        user: { role: ROLES.EMPLOYEE },
        isAuthenticated: true,
        isLoading: false,
        setSession: vi.fn(),
        logout: vi.fn(),
        checkAuth: vi.fn(),
      } as any);

      render(
        <Can perform={ACTIONS.DELETE} on={RESOURCES.EMPLOYEE} fallback={<div data-testid="fallback">Denied</div>}>
          <div>Allowed Content</div>
        </Can>
      );

      expect(screen.queryByText("Allowed Content")).toBeNull();
      expect(screen.getByTestId("fallback")).toBeDefined();
    });
  });
});
