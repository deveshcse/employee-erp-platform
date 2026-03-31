import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../../../app.js";
import { User } from "../models/user.model.js";
import { Session } from "../models/session.model.js";
import * as authService from "../services/auth.service.js";

vi.mock("../models/user.model.js");
vi.mock("../models/session.model.js");
vi.mock("../services/auth.service.js");

const app = createApp();

describe("Auth Module", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("POST /api/v1/auth/login", () => {
    it("should return 200 and tokens on successful login", async () => {
      const mockResult = {
        accessToken: "mock-access-token",
        refreshToken: "mock-refresh-token",
        user: {
          id: "user-id",
          name: "Test User",
          email: "test@example.com",
          role: "employee",
          companyId: "company-id",
          employeeId: null,
        },
        sessionId: "session-id",
        expiresAt: new Date(),
      };

      vi.mocked(authService.login).mockResolvedValue(mockResult);

      const response = await request(app)
        .post("/api/v1/auth/login")
        .send({ email: "test@example.com", password: "password123" });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.accessToken).toBe("mock-access-token");
      expect(response.body.data.user.id).toBe("user-id");
      expect(response.headers["set-cookie"]).toBeDefined();
    });

    it("should return 400 for invalid input", async () => {
      const response = await request(app)
        .post("/api/v1/auth/login")
        .send({ email: "invalid-email" });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe("POST /api/v1/auth/refresh", () => {
    it("should return 200 and new access token", async () => {
      const mockResult = {
        accessToken: "new-access-token",
        refreshToken: "new-refresh-token",
        user: {
          id: "user-id",
          name: "Test User",
          email: "test@example.com",
          role: "employee",
          companyId: "company-id",
          employeeId: null,
        },
        expiresAt: new Date(),
      };

      vi.mocked(authService.refresh).mockResolvedValue(mockResult);

      const response = await request(app)
        .post("/api/v1/auth/refresh")
        .set("Cookie", ["erp_refresh_token=old-token"]);

      expect(response.status).toBe(200);
      expect(response.body.data.accessToken).toBe("new-access-token");
      expect(response.body.data.user.id).toBe("user-id");
    });

    it("should return 401 if refresh token is missing", async () => {
      const response = await request(app).post("/api/v1/auth/refresh");

      expect(response.status).toBe(401);
    });
  });
});
