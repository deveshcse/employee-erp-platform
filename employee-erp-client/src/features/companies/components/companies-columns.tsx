import type { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/lib/format-date";
import type { Company } from "../types";

export const columns: ColumnDef<Company>[] = [
  {
    accessorKey: "name",
    header: "Company Name",
    size: 200,
    enableSorting: true,
    cell: ({ row }) => (
      <div className="font-medium text-foreground">{row.getValue("name")}</div>
    ),
  },
  {
    accessorKey: "email",
    header: "Email Address",
    size: 220,
    enableSorting: true,
  },
  {
    accessorKey: "contactNumber",
    header: "Contact",
    size: 150,
  },
  {
    accessorKey: "gstNumber",
    header: "GST Number",
    size: 180,
    cell: ({ row }) => row.getValue("gstNumber") || "-",
  },
  {
    accessorKey: "createdAt",
    header: "Joined Date",
    size: 150,
    enableSorting: true,
    cell: ({ row }) => formatDate(row.getValue("createdAt")),
  },
];
