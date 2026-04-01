"use client";

import * as React from "react";
import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUp, ArrowDown, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Hook: useDebounce
// ---------------------------------------------------------------------------
function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = React.useState<T>(value);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface DataTableProps<TData, TValue> {
  /** Column definitions (TanStack Table). Set `enableSorting: true` per column to allow sorting. */
  columns: ColumnDef<TData, TValue>[];
  /** Current page data slice — populated by your server/API. */
  data: TData[];
  /** Total row count across all pages (used to compute totalPages). */
  totalCount?: number;
  /** 1-based current page number. */
  page: number;
  /** Number of rows per page. */
  pageSize: number;
  /** Called when the user navigates to a different page. */
  onPageChange: (page: number) => void;
  /** When provided, a search input is rendered. Debounced by 400 ms internally. */
  onSearch?: (value: string) => void;
  /** Controlled search value — sync with parent state so resets are reflected. */
  searchValue?: string;
  /** Called when the user clicks a sortable column header. */
  onSortChange?: (sortBy: string | undefined, order: "asc" | "desc" | undefined) => void;
  /** Pass the current sort state from the parent so headers show the correct indicator. */
  sorting?: SortingState;
  /** Show loading skeleton rows while data is being fetched. */
  isLoading?: boolean;
  /** Number of skeleton rows to render while loading. Defaults to pageSize or 5. */
  skeletonRows?: number;
  /** Additional CSS classes for the table container (e.g. for height/scrolling). */
  className?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export function DataTable<TData, TValue>({
  columns,
  data,
  totalCount = 0,
  page,
  pageSize,
  onPageChange,
  onSearch,
  searchValue = "",
  onSortChange,
  sorting = [],
  isLoading = false,
  skeletonRows,
  className,
}: DataTableProps<TData, TValue>) {
  // ── Local search state (controlled from parent via `searchValue`) ──────────
  const [localSearch, setLocalSearch] = React.useState(searchValue);

  // Keep local input in sync if parent resets searchValue externally.
  // We use a ref to track the last value we reported to the parent.
  const lastReportedSearchRef = React.useRef(searchValue);

  const debouncedSearch = useDebounce(localSearch, 400);

  // Fire onSearch only when debounced value actually changes
  React.useEffect(() => {
    if (debouncedSearch !== lastReportedSearchRef.current) {
      lastReportedSearchRef.current = debouncedSearch;
      onSearch?.(debouncedSearch);
    }
  }, [debouncedSearch, onSearch]);

  React.useEffect(() => {
    // Only update local state if parent forced a value different from what we last reported
    if (searchValue !== lastReportedSearchRef.current) {
      setLocalSearch(searchValue);
      lastReportedSearchRef.current = searchValue;
    }
  }, [searchValue]);

  // ── Pagination math ────────────────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  // ── TanStack Table instance ────────────────────────────────────────────────
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    manualPagination: true,
    pageCount: totalPages,
    state: {
      sorting,
      pagination: { pageIndex: page - 1, pageSize },
    },
    // We manage sorting externally; this keeps the internal state in sync for
    // column helpers like getIsSorted() to work correctly.
    onSortingChange: (updater) => {
      if (!onSortChange) return;
      const next =
        typeof updater === "function" ? updater(sorting) : updater;
      if (next.length > 0) {
        onSortChange(next[0].id, next[0].desc ? "desc" : "asc");
      } else {
        onSortChange(undefined, undefined);
      }
    },
  });

  // ── Skeleton row count ─────────────────────────────────────────────────────
  const numSkeletonRows = skeletonRows ?? Math.min(pageSize, 5);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-4">
      {/* Search input */}
      {onSearch && (
        <Input
          placeholder="Search…"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          className="max-w-sm"
          // Removed `disabled={isLoading}` to prevent input from losing focus as user types
        />
      )}

      {/* Table */}
      <div className={cn("rounded-md border min-h-[calc(100vh-300px)] overflow-x-auto", className)}>
        <Table className="table-fixed w-full">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted(); // "asc" | "desc" | false

                  return (
                    <TableHead
                      key={header.id}
                      style={{ width: header.getSize() }}
                      onClick={() => {
                        if (!canSort || !onSortChange) return;
                        header.column.toggleSorting(sorted === "asc");
                      }}
                      className={cn(
                        "relative",
                        canSort && onSortChange
                          ? "cursor-pointer select-none"
                          : "cursor-default"
                      )}
                    >
                      <span className="inline-flex items-center gap-1">
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        {/* Sort indicator */}
                        {canSort && onSortChange && (
                          <span className="text-muted-foreground">
                            {sorted === "asc" ? (
                              <ArrowUp className="h-3.5 w-3.5" />
                            ) : sorted === "desc" ? (
                              <ArrowDown className="h-3.5 w-3.5" />
                            ) : (
                              <ArrowUpDown className="h-3.5 w-3.5 opacity-40" />
                            )}
                          </span>
                        )}
                      </span>
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {/* Loading skeleton */}
            {isLoading ? (
              Array.from({ length: numSkeletonRows }).map((_, rowIdx) => (
                <TableRow key={`skeleton-${rowIdx}`}>
                  {table.getHeaderGroups()[0].headers.map((header) => (
                    <TableCell 
                      key={`skeleton-${rowIdx}-${header.id}`}
                      style={{ width: header.getSize() }}
                    >
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell 
                      key={cell.id}
                      style={{ width: cell.column.getSize() }}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {isLoading ? (
            <Skeleton className="h-4 w-24 inline-block" />
          ) : (
            <>
              Page <span className="font-medium">{page}</span> of{" "}
              <span className="font-medium">{totalPages}</span>
              {totalCount > 0 && (
                <> &mdash; {totalCount.toLocaleString()} total rows</>
              )}
            </>
          )}
        </p>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || isLoading}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages || isLoading}
            onClick={() => onPageChange(page + 1)}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}



// =============================================================================
// Hook: useDataTable
// =============================================================================
export interface UseDataTableOptions {
  initialPage?: number;
  initialPageSize?: number;
  initialSearch?: string;
  initialSorting?: SortingState;
  extraParams?: Record<string, unknown>;
}

export function useDataTable({
  initialPage = 1,
  initialPageSize = 20,
  initialSearch = "",
  initialSorting = [],
  extraParams = {},
}: UseDataTableOptions = {}) {
  const [page, setPage] = React.useState(initialPage);
  const [pageSize, setPageSize] = React.useState(initialPageSize);
  const [search, setSearch] = React.useState(initialSearch);
  const [sorting, setSorting] = React.useState<SortingState>(initialSorting);

  const onPageChange = React.useCallback((p: number) => {
    setPage(p);
  }, []);

  const onSearch = React.useCallback((s: string) => {
    setSearch(s);
    setPage(1);
  }, []);

  const onSortChange = React.useCallback((sortBy: string | undefined, order: "asc" | "desc" | undefined) => {
    if (!sortBy || !order) {
      setSorting([]);
    } else {
      setSorting([{ id: sortBy, desc: order === "desc" }]);
    }
    setPage(1);
  }, []);

  return {
    state: {
      page,
      pageSize,
      search,
      sorting,
    },
    queryParams: React.useMemo(() => ({
      page,
      pageSize,
      search: search || undefined,
      sortBy: sorting[0]?.id || undefined,
      sortOrder: (sorting[0]?.desc ? "desc" : "asc") as "asc" | "desc" | undefined,
      ...extraParams,
    }), [page, pageSize, search, sorting, extraParams]),
    tableProps: {
      page,
      pageSize,
      searchValue: search,
      sorting,
      onPageChange,
      onSearch,
      onSortChange,
    },
    setPage,
    setPageSize,
    setSearch,
    setSorting,
  };
}

// =============================================================================
// USAGE EXAMPLE
// =============================================================================
/*

import { useState, useEffect } from "react";
import { SortingState, ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table-server";

type User = { id: string; name: string; email: string; role: string };

// Mark sortable columns with enableSorting: true
const columns: ColumnDef<User>[] = [
  { accessorKey: "name",  header: "Name",  enableSorting: true },
  { accessorKey: "email", header: "Email", enableSorting: true },
  { accessorKey: "role",  header: "Role" },
];

export default function UsersPage() {
  const [data, setData]           = useState<User[]>([]);
  const [totalCount, setTotal]    = useState(0);
  const [page, setPage]           = useState(1);
  const [search, setSearch]       = useState("");
  const [sorting, setSorting]     = useState<SortingState>([]);
  const [isLoading, setLoading]   = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchUsers({ page, search, sorting }).then(({ rows, total }) => {
      setData(rows);
      setTotal(total);
      setLoading(false);
    });
  }, [page, search, sorting]);

  return (
    <DataTable
      columns={columns}
      data={data}
      totalCount={totalCount}
      page={page}
      pageSize={10}
      isLoading={isLoading}
      searchValue={search}
      sorting={sorting}
      onPageChange={setPage}
      onSearch={(q) => { setSearch(q); setPage(1); }}
      onSortChange={(col, order) => {
        setSorting([{ id: col, desc: order === "desc" }]);
        setPage(1);
      }}
    />
  );
}

*/