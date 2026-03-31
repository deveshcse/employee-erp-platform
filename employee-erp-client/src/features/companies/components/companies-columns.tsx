import type { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/lib/format-date";
import type { Company } from "../types";

export const columns: ColumnDef<Company>[] = [
  {
    accessorKey: "name",
    header: "Company Name",
    enableSorting: true,
    cell: ({ row }) => (
      <div className="font-medium text-foreground">{row.getValue("name")}</div>
    ),
  },
  {
    accessorKey: "email",
    header: "Email Address",
    enableSorting: true,
  },
  {
    accessorKey: "contactNumber",
    header: "Contact",
  },
  {
    accessorKey: "gstNumber",
    header: "GST Number",
    cell: ({ row }) => row.getValue("gstNumber") || "-",
  },
  {
    accessorKey: "createdAt",
    header: "Joined Date",
    enableSorting: true,
    cell: ({ row }) => formatDate(row.getValue("createdAt")),
  },
];
