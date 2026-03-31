import { type Request } from "express";
import { PAGINATION } from "@/constants/index.js";
import { type PaginationQuery } from "@/types/index.js";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const BLOCKED_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const SAFE_FIELD_RE = /^[a-zA-Z_][a-zA-Z0-9_.]*$/;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toSingleString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function parseQueryValue(value: unknown): unknown {
  if (typeof value !== "string") return value;
  if (value.trim() === "") return undefined;
  if (value === "true") return true;
  if (value === "false") return false;

  const num = Number(value);
  return isNaN(num) ? value : num;
}

function isSafeFilterValue(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return !value.startsWith("$");
  if (typeof value === "object") return false;
  return true;
}

function isSafeFieldName(key: string): boolean {
  return !BLOCKED_KEYS.has(key) && SAFE_FIELD_RE.test(key);
}

function splitCommaList(value?: string): string[] | undefined {
  if (!value) return undefined;
  const parts = value.split(",").map(v => v.trim()).filter(Boolean);
  return parts.length ? parts : undefined;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function parseAdvancedQuery(req: Request): PaginationQuery {
  const {
    page: rawPage,
    pageSize: rawPageSize,
    sortBy: rawSortBy,
    sortOrder: rawSortOrder,
    select: rawSelect,
    include: rawInclude,
    search: rawSearch,
    ...rest
  } = req.query;
  console.log("----------------------------------------------")
  console.log(req.query);

  // ---------------- Pagination ----------------
  const page = Math.max(
    PAGINATION.DEFAULT_PAGE,
    parseInt(toSingleString(rawPage) || "") || PAGINATION.DEFAULT_PAGE
  );

  const pageSize = Math.min(
    Math.max(
      parseInt(toSingleString(rawPageSize) || "") || PAGINATION.DEFAULT_PAGE_SIZE,
      1
    ),
    PAGINATION.MAX_PAGE_SIZE
  );

  // ---------------- Sorting ----------------
  const sortBy = toSingleString(rawSortBy);
  const safeSortBy = sortBy && isSafeFieldName(sortBy) ? sortBy : undefined;

  const sortOrder: "asc" | "desc" =
    toSingleString(rawSortOrder)?.toLowerCase() === "asc" ? "asc" : "desc";

  // ---------------- Filters (SANITIZED) ----------------
  const filters: Record<string, unknown> = {};

  for (const key of Object.keys(rest)) {
    if (!isSafeFieldName(key)) continue;

    const value = parseQueryValue(rest[key]);
    if (!isSafeFilterValue(value)) continue;

    filters[key] = value;
  }

  return {
    page,
    pageSize,
    sortBy: safeSortBy,
    sortOrder,
    select: toSingleString(rawSelect),
    include: toSingleString(rawInclude),
    search: toSingleString(rawSearch),
    filters: Object.keys(filters).length ? filters : undefined,
  };
}

// ---------------------------------------------------------------------------

export function getPaginationSkip(page: number, pageSize: number): number {
  return (page - 1) * pageSize;
}

// ---------------------------------------------------------------------------

export interface MongooseQuery {
  filter: Record<string, unknown>;
  sort: Record<string, 1 | -1>;
  select?: string;
  populate?: string[];
}

// ---------------------------------------------------------------------------

export function buildMongooseQuery(query: PaginationQuery): MongooseQuery {
  const filter: Record<string, unknown> = {};

  if (query.filters) {
    for (const key of Object.keys(query.filters)) {
      if (!isSafeFieldName(key)) continue;

      const value = parseQueryValue(query.filters[key]);
      if (!isSafeFilterValue(value)) continue;

      if (key.endsWith("Min")) {
        const field = key.slice(0, -3);
        if (!isSafeFieldName(field)) continue;

        filter[field] = {
          ...(filter[field] as object),
          $gte: value,
        };
      } else if (key.endsWith("Max")) {
        const field = key.slice(0, -3);
        if (!isSafeFieldName(field)) continue;

        filter[field] = {
          ...(filter[field] as object),
          $lte: value,
        };
      } else {
        filter[key] = value;
      }
    }
  }

  const sort: Record<string, 1 | -1> = {
    [query.sortBy || "createdAt"]:
      query.sortOrder === "asc" ? 1 : -1,
  };

  return {
    filter,
    sort,
    select: splitCommaList(query.select)?.join(" "),
    populate: splitCommaList(query.include),
  };
}