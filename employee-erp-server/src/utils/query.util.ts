import { type Request } from "express";
import { PAGINATION } from "@/constants/index.js";
import { type PaginationQuery } from "@/types/index.js";

/**
 * parseAdvancedQuery
 * 
 * Extracts pagination, sorting, and arbitrary filters from request query parameters.
 * Automatically excludes standard keys (page, limit, sort, order, search) from filters.
 */
export function parseAdvancedQuery(req: Request): PaginationQuery {
  const { 
    page: rawPage, 
    limit: rawLimit, 
    sortBy, 
    sortOrder, 
    ...rest 
  } = req.query;

  // 1. Parse & clamp pagination
  const page = parseInt(rawPage as string, 10);
  const limit = parseInt(rawLimit as string, 10);

  const finalPage = isNaN(page) || page < 1 
    ? PAGINATION.DEFAULT_PAGE 
    : page;

  const finalLimit = isNaN(limit) || limit < 1 
    ? PAGINATION.DEFAULT_LIMIT 
    : Math.min(limit, PAGINATION.MAX_LIMIT);

  // 2. Parse sorting
  const finalSortBy = sortBy as string | undefined;
  const finalSortOrder = (sortOrder as string)?.toLowerCase() === "asc" ? "asc" : "desc";

  // 3. Collect remaining filters (excluding search, handled separately by services)
  const filters: Record<string, any> = {};
  Object.keys(rest).forEach((key) => {
    if (key !== "search") {
      filters[key] = rest[key];
    }
  });

  return {
    page: finalPage,
    limit: finalLimit,
    sortBy: finalSortBy,
    sortOrder: finalSortOrder as "asc" | "desc",
    filters: Object.keys(filters).length > 0 ? filters : undefined,
  };
}

/**
 * getPaginationSkip
 */
export function getPaginationSkip(page: number, limit: number): number {
  return (page - 1) * limit;
}

/**
 * buildMongooseQuery
 * 
 * Helper to transform the parsed AdvancedQuery into Mongoose-compatible 
 * filter and sort objects.
 */
export function buildMongooseQuery(query: PaginationQuery) {
  const mongooseFilter: Record<string, any> = { ...query.filters };
  
  // Example: Convert "true"/"false" strings to booleans if needed
  Object.keys(mongooseFilter).forEach(key => {
    if (mongooseFilter[key] === "true") mongooseFilter[key] = true;
    if (mongooseFilter[key] === "false") mongooseFilter[key] = false;
    
    // Optional: handle numeric strings if they clearly look like IDs or flags
  });

  const mongooseSort: Record<string, any> = {};
  if (query.sortBy) {
    mongooseSort[query.sortBy] = query.sortOrder === "asc" ? 1 : -1;
  } else {
    // Default fallback sort
    mongooseSort["createdAt"] = -1;
  }

  return { filter: mongooseFilter, sort: mongooseSort };
}
