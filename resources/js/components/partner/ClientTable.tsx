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
import { ClientTableFilter, type ClientActiveFilter } from "./ClientTableFilter";

export interface ApplicationRow {
  id: string | number;
  name: string;
  assignee: string;
  assignee_avatar?: string | null;
  product: string;
  workflow: string[];
  currentStage: string;
  status: string[];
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
  at_halt: "#9CA3AF",
};

const STATUS_LABELS: Record<string, string> = {
  in_progress: "In Progress",
  completed: "Completed",
  discontinued: "Discontinued",
  enrolled: "Enrolled",
  at_halt: "At Halt",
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
          title={STATUS_LABELS[status] ?? status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-semibold border-2 border-white shadow-sm flex-shrink-0 cursor-default"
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
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<ClientActiveFilter[]>([]);

  // ── Derive unique filter options from data ────────────────────────────────
  const filterOptions = useMemo(() => {
    const products = [...new Set(applications.map(a => a.product).filter(Boolean))].sort();
    const workflows = [...new Set(applications.flatMap(a => a.workflow).filter(Boolean))].sort();
    const stages = [...new Set(applications.map(a => a.currentStage).filter(Boolean))].sort();
    const assignees = [...new Set(applications.map(a => a.assignee).filter(Boolean))].sort();
    return { products, workflows, stages, assignees };
  }, [applications]);

  // ── Sorting ───────────────────────────────────────────────────────────────
  function handleSort(key: SortKey) {
    if (sortKey !== key) { setSortKey(key); setSortDir("asc"); }
    else if (sortDir === "asc") { setSortDir("desc"); }
    else { setSortDir(null); setSortKey(null); }
    setPage(1);
  }

  function dirFor(key: SortKey): SortDirection {
    return sortKey === key ? sortDir : null;
  }

  // ── Filter + Sort ─────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let result = [...applications];

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.assignee.toLowerCase().includes(q) ||
        r.product.toLowerCase().includes(q) ||
        r.currentStage.toLowerCase().includes(q)
      );
    }

    for (const filter of activeFilters) {
      if (filter.values.length === 0) continue;
      result = result.filter(r => {
        switch (filter.field) {
          case "product": return filter.values.includes(r.product ?? "");
          case "workflow": return r.workflow.some(w => filter.values.includes(w));
          case "currentStage": return filter.values.includes(r.currentStage ?? "");
          case "status": return r.status.some(s => filter.values.includes(s));
          case "assignee": return filter.values.includes(r.assignee ?? "");
          default: return true;
        }
      });
    }

    if (sortKey && sortDir) {
      result.sort((a, b) => {
        const av = getValue(a, sortKey).toLowerCase();
        const bv = getValue(b, sortKey).toLowerCase();
        if (av < bv) return sortDir === "asc" ? -1 : 1;
        if (av > bv) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [applications, searchQuery, activeFilters, sortKey, sortDir]);

  // ── Pagination ────────────────────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const from = filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const to = Math.min(safePage * pageSize, filtered.length);
  const paginated = filtered.slice(from - 1, to);

  function handleFiltersChange(filters: ClientActiveFilter[]) {
    setActiveFilters(filters);
    setPage(1);
  }

  function handleSearchChange(q: string) {
    setSearchQuery(q);
    setPage(1);
  }

  // ── Empty state ───────────────────────────────────────────────────────────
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
    // FIX 1: removed overflow-hidden so first/last row hover isn't clipped at the rounded corners.
    // Instead, apply rounded corners only to specific cells to preserve the border radius visually.
    <div className="bg-white rounded-lg border border-crm-stroke-light">
      {/* Title + Filter bar */}
      <div className="px-4 border-b border-crm-stroke-light">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-crm-grey-h1 py-3">Client List</h3>
        </div>
        <ClientTableFilter
          searchQuery={searchQuery}
          setSearchQuery={handleSearchChange}
          onFiltersChange={handleFiltersChange}
          products={filterOptions.products}
          workflows={filterOptions.workflows}
          stages={filterOptions.stages}
          assignees={filterOptions.assignees}
        />
      </div>

      {/* Table — overflow-hidden scoped only to the table area so pagination/legend aren't affected */}
      <div className="overflow-hidden">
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
            {paginated.length > 0 ? (
              paginated.map((row, rowIndex) => (
                <TableRow
                  key={row.id}
                  className="hover:bg-gray-50"
                >
                  {/* Client Name */}
                  <TableCell
                    className={`font-medium text-crm-grey-h1 ${rowIndex === paginated.length - 1 ? 'rounded-bl-lg' : ''}`}
                  >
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
                  <TableCell
                    className={`text-center ${rowIndex === paginated.length - 1 ? 'rounded-br-lg' : ''}`}
                  >
                    {row.lastUpdate}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center text-gray-500 text-sm">
                  No clients match your filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* FIX 2: Legend now includes At Halt */}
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

      {/* Pagination */}
      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        itemsPerPage={pageSize}
        onPageChange={setPage}
        onItemsPerPageChange={(items) => { setPageSize(items); setPage(1); }}
      />
    </div>
  );
}