// components/partner/AccountsTab.tsx
import { useState, useMemo } from "react";
import { ChevronDown, Eye } from "lucide-react";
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

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Invoice {
    invoice_id: string | number;
    invoice_no: string;
    issue_date: string;
    service: string;
    invoice_amount: number;
    paid_amount: number;
    status: "paid" | "unpaid" | "partially";
}

interface AccountsTabProps {
    invoices?: Invoice[];
    partnerId: number;
}

// ── Status badge ──────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
    paid: { label: "Paid", className: "bg-green-100 text-green-700 border border-green-200" },
    unpaid: { label: "Unpaid", className: "bg-red-100 text-red-500 border border-red-200" },
    partially: { label: "Partially", className: "bg-amber-100 text-amber-600 border border-amber-200" },
};

function StatusBadge({ status }: { status: string }) {
    const config = STATUS_CONFIG[status.toLowerCase()] ?? {
        label: status,
        className: "bg-gray-100 text-gray-600 border border-gray-200",
    };
    return (
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${config.className}`}>
            {config.label}
        </span>
    );
}

// ── Sort key ──────────────────────────────────────────────────────────────────

type SortKey = "invoice_no" | "issue_date" | "service" | "invoice_amount" | "paid_amount" | "status";

// ── Main component ────────────────────────────────────────────────────────────

export function AccountsTab({ invoices = [], partnerId }: AccountsTabProps) {
    const [sortKey, setSortKey] = useState<SortKey | null>(null);
    const [sortDir, setSortDir] = useState<SortDirection>(null);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [expandedRow, setExpandedRow] = useState<string | number | null>(null);

    function handleSort(key: SortKey) {
        if (sortKey !== key) { setSortKey(key); setSortDir("asc"); }
        else if (sortDir === "asc") { setSortDir("desc"); }
        else { setSortDir(null); setSortKey(null); }
        setPage(1);
    }

    function dirFor(key: SortKey): SortDirection {
        return sortKey === key ? sortDir : null;
    }

    const sorted = useMemo(() => {
        if (!sortKey || !sortDir) return [...invoices];
        return [...invoices].sort((a, b) => {
            const av = String(a[sortKey] ?? "").toLowerCase();
            const bv = String(b[sortKey] ?? "").toLowerCase();
            if (av < bv) return sortDir === "asc" ? -1 : 1;
            if (av > bv) return sortDir === "asc" ? 1 : -1;
            return 0;
        });
    }, [invoices, sortKey, sortDir]);

    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const paginated = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

    // ── Empty state ───────────────────────────────────────────────────────────
    if (invoices.length === 0) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white min-h-[480px] flex items-center justify-center">
                <div className="rounded-lg border-2 border-dashed border-gray-200 px-16 py-10 flex flex-col items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center">
                        <Eye className="h-6 w-6 text-gray-500" />
                    </div>
                    <p className="text-sm text-gray-400">No Invoices Found</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-sm font-semibold text-gray-700">Invoice List</h2>

            <div className="rounded-xl border border-[#E4E7EC] bg-white shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead sortable sortDirection={dirFor("invoice_no")} onSort={() => handleSort("invoice_no")}>Invoice No.</TableHead>
                            <TableHead sortable sortDirection={dirFor("issue_date")} onSort={() => handleSort("issue_date")}>Issue Date</TableHead>
                            <TableHead sortable sortDirection={dirFor("service")} onSort={() => handleSort("service")}>Service</TableHead>
                            <TableHead sortable sortDirection={dirFor("invoice_amount")} onSort={() => handleSort("invoice_amount")}>Invoice Amt.</TableHead>
                            <TableHead sortable sortDirection={dirFor("paid_amount")} onSort={() => handleSort("paid_amount")}>Paid Amt.</TableHead>
                            <TableHead sortable sortDirection={dirFor("status")} onSort={() => handleSort("status")}>Status</TableHead>
                            <TableHead className="w-24 text-center">Actions</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {paginated.map((invoice) => (
                            <>
                                <TableRow key={invoice.invoice_id} className="hover:bg-gray-50">
                                    {/* Invoice No */}
                                    <TableCell className="font-medium text-gray-700">
                                        {invoice.invoice_no}
                                    </TableCell>

                                    {/* Issue Date */}
                                    <TableCell className="text-gray-600">
                                        {invoice.issue_date}
                                    </TableCell>

                                    {/* Service */}
                                    <TableCell className="text-gray-700">
                                        {invoice.service}
                                    </TableCell>

                                    {/* Invoice Amount */}
                                    <TableCell className="text-right font-medium text-gray-900">
                                        {invoice.invoice_amount.toLocaleString()}
                                    </TableCell>

                                    {/* Paid Amount */}
                                    <TableCell className="text-right text-gray-600">
                                        {invoice.paid_amount.toLocaleString()}
                                    </TableCell>

                                    {/* Status */}
                                    <TableCell>
                                        <StatusBadge status={invoice.status} />
                                    </TableCell>

                                    {/* Actions */}
                                    <TableCell>
                                        <div className="flex items-center gap-3 justify-center">
                                            {/* Expand toggle */}
                                            <button
                                                type="button"
                                                onClick={() => setExpandedRow(
                                                    expandedRow === invoice.invoice_id ? null : invoice.invoice_id
                                                )}
                                                className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-600 transition-colors"
                                            >
                                                <ChevronDown
                                                    className={`h-3.5 w-3.5 transition-transform duration-150 ${expandedRow === invoice.invoice_id ? "rotate-180" : ""
                                                        }`}
                                                />
                                            </button>

                                            {/* View link */}
                                            <button
                                                type="button"
                                                onClick={() => console.log("View invoice", invoice.invoice_id)}
                                                className="text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                                            >
                                                View
                                            </button>
                                        </div>
                                    </TableCell>
                                </TableRow>

                                {/* Expanded detail row */}
                                {expandedRow === invoice.invoice_id && (
                                    <TableRow key={`${invoice.invoice_id}-expanded`}>
                                        <TableCell colSpan={7} className="bg-gray-50 px-6 py-4">
                                            <div className="grid grid-cols-3 gap-6 text-xs">
                                                <div>
                                                    <p className="font-medium text-gray-500 mb-1">Invoice No.</p>
                                                    <p className="text-gray-900">{invoice.invoice_no}</p>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-500 mb-1">Service</p>
                                                    <p className="text-gray-900">{invoice.service}</p>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-500 mb-1">Status</p>
                                                    <StatusBadge status={invoice.status} />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-500 mb-1">Invoice Amount</p>
                                                    <p className="text-gray-900">{invoice.invoice_amount.toLocaleString()}</p>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-500 mb-1">Paid Amount</p>
                                                    <p className="text-gray-900">{invoice.paid_amount.toLocaleString()}</p>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-500 mb-1">Outstanding</p>
                                                    <p className={`font-semibold ${invoice.invoice_amount - invoice.paid_amount > 0 ? "text-red-500" : "text-green-600"}`}>
                                                        {(invoice.invoice_amount - invoice.paid_amount).toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </>
                        ))}
                    </TableBody>
                </Table>

                <Pagination
                    currentPage={safePage}
                    totalPages={totalPages}
                    itemsPerPage={pageSize}
                    onPageChange={setPage}
                    onItemsPerPageChange={(items) => { setPageSize(items); setPage(1); }}
                />
            </div>
        </div>
    );
}