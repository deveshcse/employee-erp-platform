import { z } from "zod";

// ---------------------------------------------------------------------------
// Regex patterns synced from backend
// ---------------------------------------------------------------------------
const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const phoneRegex = /^\+?[\d\s\-()]{7,20}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;

// ---------------------------------------------------------------------------
// companySchema
//
// Validation rules for creating a company and its initial admin.
// Strictly synchronized with backend zod schema in:
// server/src/modules/company/schemas/company.schema.ts
// ---------------------------------------------------------------------------
export const companySchema = z.object({
  company: z.object({
    name: z
      .string()
      .min(2, "Company name must be at least 2 characters")
      .max(200, "Company name must not exceed 200 characters")
      .trim(),

    email: z
      .string()
      .email("Please provide a valid company email")
      .toLowerCase()
      .trim(),

    address: z
      .string()
      .min(5, "Address must be at least 5 characters")
      .max(500, "Address must not exceed 500 characters")
      .trim(),

    contactNumber: z
      .string()
      .regex(phoneRegex, "Please provide a valid contact number (7-20 digits)")
      .trim(),

    gstNumber: z
      .string()
      .regex(gstRegex, "Please provide a valid GST number")
      .toUpperCase()
      .optional()
      .or(z.literal("")), // Allow empty string for optional field in forms
  }),

  admin: z.object({
    name: z
      .string()
      .min(2, "Admin name must be at least 2 characters")
      .max(100, "Admin name must not exceed 100 characters")
      .trim(),

    email: z
      .string()
      .email("Please provide a valid admin email")
      .toLowerCase()
      .trim(),

    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        passwordRegex,
        "Password must contain at least one uppercase letter, one lowercase letter, and one number"
      ),
  }),
});
