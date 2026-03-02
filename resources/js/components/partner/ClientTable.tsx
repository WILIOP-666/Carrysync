// components/partner/ClientTable.tsx
import { useState, useMemo } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
  type SortDirection,
} from "@/components/ui/table";
import Pagination from "@/components/ui/pagination";

export interface ApplicationRow {
  id: string | number;
  name: string;
  assignee: string;
  assignee_avatar?: string | null;
  product: string;
  workflow: string[];
  currentStage: string;
  status: string[]; // one per application: 'in_progress' | 'completed' | 'discontinued' | 'enrolled'
  addedOn: string;
  lastUpdate: string;
}

interface ClientTableProps {
  applications: ApplicationRow[];
}

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_COLORS: Record<string, string> = {
  in_progress: "#FAB55B",
  completed: "#75E0A7",
  discontinued: "#FF8372",
  enrolled: "#E6DA3D",
};
const STATUS_LABELS: Record<string, string> = {
  in_progress: "In Progress",
  completed: "Completed",
  discontinued: "Discontinued",
  enrolled: "Enrolled",
};

// ── Sortable columns ──────────────────────────────────────────────────────────
type SortKey = "name" | "product" | "currentStage" | "addedOn" | "lastUpdate";

function getValue(row: ApplicationRow, key: SortKey): string {
  return (row[key] as string) ?? "";
}

// ── StatusDots ────────────────────────────────────────────────────────────────
function StatusDots({ statuses }: { statuses: string[] }) {
  return (
    <div className="flex gap-1 flex-wrap">
      {statuses.map((status, i) => (
        <div
          key={i}
          title={STATUS_LABELS[status] ?? status}
          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-semibold border-2 border-white shadow-sm flex-shrink-0"
          style={{ backgroundColor: STATUS_COLORS[status] ?? "#9CA3AF" }}
        >
          {i + 1}
        </div>
      ))}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export function ClientTable({ applications }: ClientTableProps) {
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // ── Sorting ──────────────────────────────────────────────────────────────────
  function handleSort(key: SortKey) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortDir(null);
      setSortKey(null);
    }
    setPage(1);
  }

  function dirFor(key: SortKey): SortDirection {
    return sortKey === key ? sortDir : null;
  }

  const sorted = useMemo(() => {
    if (!sortKey || !sortDir) return [...applications];
    return [...applications].sort((a, b) => {
      const av = getValue(a, sortKey).toLowerCase();
      const bv = getValue(b, sortKey).toLowerCase();
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [applications, sortKey, sortDir]);

  // ── Pagination ────────────────────────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const from = sorted.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const to = Math.min(safePage * pageSize, sorted.length);
  const paginated = sorted.slice(from - 1, to);

  function handlePageChange(p: number) {
    setPage(p);
  }

  function handleItemsPerPageChange(items: number) {
    setPageSize(items);
    setPage(1);
  }

  // ── Empty state ───────────────────────────────────────────────────────────────
  if (applications.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-crm-stroke-light">
        <div className="px-4 py-3 border-b border-crm-stroke-light">
          <h3 className="text-sm font-semibold text-crm-grey-h1">Client List</h3>
        </div>
        <div className="flex items-center justify-center py-16">
          <p className="text-sm text-crm-grey-h3">No applications found for this partner.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-crm-stroke-light overflow-hidden">
      {/* Title */}
      <div className="px-4 py-3 border-b border-crm-stroke-light">
        <h3 className="text-sm font-semibold text-crm-grey-h1">Client List</h3>
      </div>

      {/* Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead sortable sortDirection={dirFor("name")} onSort={() => handleSort("name")}>Client Name</TableHead>
            <TableHead>Assignee</TableHead>
            <TableHead sortable sortDirection={dirFor("product")} onSort={() => handleSort("product")}>Product</TableHead>
            <TableHead>Workflow</TableHead>
            <TableHead sortable sortDirection={dirFor("currentStage")} onSort={() => handleSort("currentStage")}>Current Stage</TableHead>
            <TableHead>Status</TableHead>
            <TableHead sortable sortDirection={dirFor("addedOn")} onSort={() => handleSort("addedOn")}>Added On</TableHead>
            <TableHead sortable sortDirection={dirFor("lastUpdate")} onSort={() => handleSort("lastUpdate")}>Last Update</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {paginated.map((row) => (
            <TableRow key={row.id}>
              {/* Client Name */}
              <TableCell className="font-medium text-crm-grey-h1">
                {row.name}
              </TableCell>

              {/* Assignee */}
              <TableCell>
                <div className="flex items-center gap-2">
                  {row.assignee_avatar ? (
                    <img
                      src={row.assignee_avatar}
                      alt={row.assignee}
                      className="w-7 h-7 rounded-full object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-[10px] font-semibold flex-shrink-0">
                      {row.assignee.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-crm-grey-h1 text-xs">{row.assignee}</span>
                </div>
              </TableCell>

              {/* Product */}
              <TableCell>{row.product}</TableCell>

              {/* Workflow pills */}
              <TableCell>
                <div className="flex gap-1 flex-wrap max-w-[200px]">
                  {row.workflow.slice(0, 2).map((w, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center px-2 py-0.5 rounded border border-crm-stroke-light bg-white text-xs text-crm-grey-h2 whitespace-nowrap"
                    >
                      {w}
                    </span>
                  ))}
                  {row.workflow.length > 2 && (
                    <span className="text-xs text-crm-grey-h3 self-center">
                      +{row.workflow.length - 2}
                    </span>
                  )}
                </div>
              </TableCell>

              {/* Current Stage */}
              <TableCell>{row.currentStage}</TableCell>

              {/* Status dots */}
              <TableCell>
                <StatusDots statuses={row.status} />
              </TableCell>

              {/* Dates */}
              <TableCell className="text-center">{row.addedOn}</TableCell>
              <TableCell className="text-center">{row.lastUpdate}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Legend */}
      <div className="px-4 py-2.5 border-t border-crm-stroke-light bg-[#F9FAFB] flex flex-wrap gap-4">
        {Object.entries(STATUS_LABELS).map(([key, label]) => (
          <div key={key} className="flex items-center gap-1.5">
            <div
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: STATUS_COLORS[key] }}
            />
            <span className="text-xs text-crm-grey-h3">{label}</span>
          </div>
        ))}
      </div>

      {/* Shared Pagination component */}
      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        itemsPerPage={pageSize}
        onPageChange={handlePageChange}
        onItemsPerPageChange={handleItemsPerPageChange}
      />
    </div>
  );
}