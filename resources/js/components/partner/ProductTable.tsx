// components/partner/ProductTable.tsx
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
import { ProductTableFilter, type ProductActiveFilter } from "./ProductTableFilter";

export interface ProductRow {
    id: number;
    name: string;
    product_type: string;
    revenue_type: string;
    duration: string;
    intake_month: string;
    enrolled: number;
    in_progress: number;
    branches: string[];
}

interface ProductTableProps {
    products: ProductRow[];
}

type SortKey = "name" | "product_type" | "revenue_type" | "duration" | "intake_month" | "enrolled" | "in_progress";

function getValue(row: ProductRow, key: SortKey): string {
    return String(row[key] ?? "");
}

const REVENUE_TYPE_COLORS: Record<string, { bg: string; color: string }> = {
    fixed: { bg: "#EEF2FF", color: "#4338CA" },
    percentage: { bg: "#F0FDF4", color: "#15803D" },
    commission: { bg: "#FFF7ED", color: "#C2410C" },
};

function RevenueBadge({ type }: { type: string }) {
    const lower = type?.toLowerCase() ?? "";
    const style = REVENUE_TYPE_COLORS[lower] ?? { bg: "#F3F4F6", color: "#374151" };
    return (
        <span
            className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap capitalize"
            style={{ backgroundColor: style.bg, color: style.color }}
        >
            {type || "—"}
        </span>
    );
}

export function ProductTable({ products }: ProductTableProps) {
    const [sortKey, setSortKey] = useState<SortKey | null>(null);
    const [sortDir, setSortDir] = useState<SortDirection>(null);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeFilters, setActiveFilters] = useState<ProductActiveFilter[]>([]);

    // ── Derive unique filter options from data ────────────────────────────────
    const filterOptions = useMemo(() => {
        const productTypes = [...new Set(products.map(p => p.product_type).filter(Boolean))].sort();
        const revenueTypes = [...new Set(products.map(p => p.revenue_type).filter(Boolean))].sort();
        const intakeMonths = [...new Set(products.map(p => p.intake_month).filter(Boolean))].sort();
        const branches = [...new Set(products.flatMap(p => p.branches).filter(Boolean))].sort();
        return { productTypes, revenueTypes, intakeMonths, branches };
    }, [products]);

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

    // ── Filter + Sort ─────────────────────────────────────────────────────────
    const filtered = useMemo(() => {
        let result = [...products];

        // Global search
        const q = searchQuery.trim().toLowerCase();
        if (q) {
            result = result.filter(r =>
                r.name.toLowerCase().includes(q) ||
                r.product_type.toLowerCase().includes(q) ||
                r.revenue_type.toLowerCase().includes(q) ||
                r.intake_month.toLowerCase().includes(q)
            );
        }

        // Active filters (AND across fields, OR within values)
        for (const filter of activeFilters) {
            if (filter.values.length === 0) continue;
            result = result.filter(r => {
                switch (filter.field) {
                    case "product_type":
                        return filter.values.includes(r.product_type ?? "");
                    case "revenue_type":
                        return filter.values.includes(r.revenue_type ?? "");
                    case "intake_month":
                        return filter.values.includes(r.intake_month ?? "");
                    case "branches":
                        return r.branches.some(b => filter.values.includes(b));
                    default:
                        return true;
                }
            });
        }

        // Sort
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
    }, [products, searchQuery, activeFilters, sortKey, sortDir]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const from = filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const to = Math.min(safePage * pageSize, filtered.length);
    const paginated = filtered.slice(from - 1, to);

    function handleFiltersChange(filters: ProductActiveFilter[]) {
        setActiveFilters(filters);
        setPage(1);
    }

    function handleSearchChange(q: string) {
        setSearchQuery(q);
        setPage(1);
    }

    if (products.length === 0) {
        return (
            <div className="bg-white rounded-lg border border-crm-stroke-light">
                <div className="px-4 py-3 border-b border-crm-stroke-light">
                    <h3 className="text-sm font-semibold text-crm-grey-h1">Product List</h3>
                </div>
                <div className="flex items-center justify-center py-16">
                    <p className="text-sm text-crm-grey-h3">No products found for this partner.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg border border-crm-stroke-light">
            {/* Title + Filter bar */}
            <div className="px-4 border-b border-crm-stroke-light relative z-10">
                <h3 className="text-sm font-semibold text-crm-grey-h1 py-3">Product List</h3>
                <ProductTableFilter
                    searchQuery={searchQuery}
                    setSearchQuery={handleSearchChange}
                    onFiltersChange={handleFiltersChange}
                    productTypes={filterOptions.productTypes}
                    revenueTypes={filterOptions.revenueTypes}
                    intakeMonths={filterOptions.intakeMonths}
                    branches={filterOptions.branches}
                />
            </div>

            <div className="overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead sortable sortDirection={dirFor("name")} onSort={() => handleSort("name")}>Name</TableHead>
                            <TableHead sortable sortDirection={dirFor("product_type")} onSort={() => handleSort("product_type")}>Product Type</TableHead>
                            <TableHead sortable sortDirection={dirFor("revenue_type")} onSort={() => handleSort("revenue_type")}>Revenue Type</TableHead>
                            <TableHead sortable sortDirection={dirFor("duration")} onSort={() => handleSort("duration")}>Duration</TableHead>
                            <TableHead sortable sortDirection={dirFor("intake_month")} onSort={() => handleSort("intake_month")}>Intake Month</TableHead>
                            <TableHead sortable sortDirection={dirFor("enrolled")} onSort={() => handleSort("enrolled")}>Enrolled</TableHead>
                            <TableHead sortable sortDirection={dirFor("in_progress")} onSort={() => handleSort("in_progress")}>In Progress</TableHead>
                            <TableHead>Branches</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {paginated.length > 0 ? (
                            paginated.map((row) => (
                                <TableRow key={row.id}>
                                    <TableCell className="font-medium text-crm-grey-h1">
                                        {row.name}
                                    </TableCell>
                                    <TableCell>{row.product_type || "—"}</TableCell>
                                    <TableCell>
                                        <RevenueBadge type={row.revenue_type} />
                                    </TableCell>
                                    <TableCell>{row.duration || "—"}</TableCell>
                                    <TableCell>{row.intake_month || "—"}</TableCell>
                                    <TableCell>
                                        <span
                                            className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded-full text-xs font-semibold"
                                            style={{ backgroundColor: "#D1FAE5", color: "#065F46" }}
                                        >
                                            {/* TODO : change the value of Enrolled when know what is the value of Enrolled */}
                                            {row.in_progress}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <span
                                            className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded-full text-xs font-semibold"
                                            style={{ backgroundColor: "#FEF3C7", color: "#92400E" }}
                                        >
                                            {row.in_progress}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-1 flex-wrap max-w-[220px]">
                                            {row.branches.length === 0 && <span className="text-crm-grey-h3">—</span>}
                                            {row.branches.slice(0, 2).map((b, i) => (
                                                <span
                                                    key={i}
                                                    className="inline-flex items-center px-2 py-0.5 rounded border border-crm-stroke-light bg-white text-xs text-crm-grey-h2 whitespace-nowrap"
                                                >
                                                    {b}
                                                </span>
                                            ))}
                                            {row.branches.length > 2 && (
                                                <span className="text-xs text-crm-grey-h3 self-center">
                                                    +{row.branches.length - 2}
                                                </span>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={8} className="h-24 text-center text-gray-500 text-sm">
                                    No products match your filters.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                itemsPerPage={pageSize}
                onPageChange={(p) => setPage(p)}
                onItemsPerPageChange={(items) => { setPageSize(items); setPage(1); }}
            />
        </div>
    );
}