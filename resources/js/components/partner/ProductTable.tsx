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
    const val = row[key];
    return String(val ?? "");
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
        if (!sortKey || !sortDir) return [...products];
        return [...products].sort((a, b) => {
            const av = getValue(a, sortKey).toLowerCase();
            const bv = getValue(b, sortKey).toLowerCase();
            if (av < bv) return sortDir === "asc" ? -1 : 1;
            if (av > bv) return sortDir === "asc" ? 1 : -1;
            return 0;
        });
    }, [products, sortKey, sortDir]);

    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const from = sorted.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const to = Math.min(safePage * pageSize, sorted.length);
    const paginated = sorted.slice(from - 1, to);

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
        <div className="bg-white rounded-lg border border-crm-stroke-light overflow-hidden">
            <div className="px-4 py-3 border-b border-crm-stroke-light">
                <h3 className="text-sm font-semibold text-crm-grey-h1">Product List</h3>
            </div>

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
                    {paginated.map((row) => (
                        <TableRow key={row.id}>
                            {/* Name */}
                            <TableCell className="font-medium text-crm-grey-h1">
                                {row.name}
                            </TableCell>

                            {/* Product Type */}
                            <TableCell>{row.product_type || "—"}</TableCell>

                            {/* Revenue Type */}
                            <TableCell>
                                <RevenueBadge type={row.revenue_type} />
                            </TableCell>

                            {/* Duration */}
                            <TableCell>{row.duration || "—"}</TableCell>

                            {/* Intake Month */}
                            <TableCell>{row.intake_month || "—"}</TableCell>

                            {/* Enrolled */}
                            <TableCell>
                                <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded-full text-xs font-semibold"
                                    style={{ backgroundColor: "#D1FAE5", color: "#065F46" }}>
                                    {row.enrolled}
                                </span>
                            </TableCell>

                            {/* In Progress */}
                            <TableCell>
                                <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded-full text-xs font-semibold"
                                    style={{ backgroundColor: "#FEF3C7", color: "#92400E" }}>
                                    {row.in_progress}
                                </span>
                            </TableCell>

                            {/* Branches */}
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
                    ))}
                </TableBody>
            </Table>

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