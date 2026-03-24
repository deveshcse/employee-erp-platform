import { type Request } from "express";
import { PAGINATION } from "@/constants/index.js";
import { type PaginationQuery } from "@/types/index.js";

/**
 * parseAdvancedQuery
 * 
 * Extracts pagination, sorting, and arbitrary filters from request query parameters.
 * Automatically excludes standard keys (page, limit, sort, order, search, select, include).
 */
export function parseAdvancedQuery(req: Request): PaginationQuery {
  const { 
    page: rawPage, 
    limit: rawLimit, 
    sortBy, 
    sortOrder, 
    order, // Alias
    select,
    include,
    search,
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
  // Support both sortOrder and order
  const rawOrder = (sortOrder as string) || (order as string);
  const finalSortOrder = rawOrder?.toLowerCase() === "asc" ? "asc" : "desc";

  // 3. Return structured query
  return {
    page: finalPage,
    limit: finalLimit,
    sortBy: finalSortBy,
    sortOrder: finalSortOrder as "asc" | "desc",
    select: select as string | undefined,
    include: include as string | undefined,
    search: search as string | undefined,
    filters: Object.keys(rest).length > 0 ? rest : undefined,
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
 * filter, sort, select, and populate objects.
 */
export function buildMongooseQuery(query: PaginationQuery) {
  const mongooseFilter: Record<string, any> = {};
  
  if (query.filters) {
    Object.keys(query.filters).forEach(key => {
      let value = query.filters![key];
      
      // Convert boolean strings
      if (value === "true") value = true;
      if (value === "false") value = false;

      // Handle Range Filters (Suffix based: Min -> $gte, Max -> $lte)
      if (key.endsWith("Min")) {
        const field = key.slice(0, -3); // remove 'Min'
        mongooseFilter[field] = { ...mongooseFilter[field], $gte: value };
      } else if (key.endsWith("Max")) {
        const field = key.slice(0, -3); // remove 'Max'
        mongooseFilter[field] = { ...mongooseFilter[field], $lte: value };
      } else {
        // Standard direct match
        mongooseFilter[key] = value;
      }
    });
  }

  // Sorting
  const mongooseSort: Record<string, any> = {};
  if (query.sortBy) {
    mongooseSort[query.sortBy] = query.sortOrder === "asc" ? 1 : -1;
  } else {
    // Default fallback
    mongooseSort["createdAt"] = -1;
  }

  // Projection (Fields) - "name,email" -> "name email"
  const mongooseSelect = query.select ? query.select.split(",").join(" ") : undefined;

  // Population (Include) - "adminId,companyId" -> ["adminId", "companyId"]
  const mongoosePopulate = query.include ? query.include.split(",").map(f => f.trim()) : undefined;

  return { 
    filter: mongooseFilter, 
    sort: mongooseSort,
    select: mongooseSelect,
    populate: mongoosePopulate
  };
}
