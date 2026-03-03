import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, 
} from '@/components/ui/table';
import type { SortDirection } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import { Edit, MoreHorizontal, Trash2 } from 'lucide-react';
import Pagination from '@/components/ui/pagination';
import CustomFilter from '@/components/client/applicationComponent/customFilter';
import type { ActiveFilter } from '@/components/client/applicationComponent/customFilter';
import { formatUTCDate } from '@/lib/utils/date';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Application {
    id: string;
    workflow: string;
    product: string;
    partner: string;
    partnerSubtext?: string;
    salesForecast?: string;
    status: 'In Progress' | 'At halt' | 'Discontinued' | 'Completed';
    startedDate: string;
    lastUpdated?: string;
    createdAt: string;
    updatedAt: string;
    partnerClientId?: string;
    workflow_id?: number;
    partner_id?: number;
    product_id?: number;
    client_id?: number;
    sales_forecast?: string;
    raw_status?: string;
    raw_started_date?: string;
}

interface ApplicationsTableProps {
    applications?: Application[];
    onAddApplication: () => void;
    onEditApplication?: (application: Application) => void;
    onDeleteApplication?: (applicationId: string) => void;
    onViewApplication?: (application: Application) => void;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Parse "DD-MM-YYYY" and return a human-readable string, e.g. "24 Sep 2023" */
function formatDate(ddmmyyyy: string): string {
    const [day, month, year] = ddmmyyyy.split('-').map(Number);
    if (!day || !month || !year) return ddmmyyyy;
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

const DEFAULT_ITEMS_PER_PAGE = 10;

// ── Component ─────────────────────────────────────────────────────────────────

export default function ApplicationsTable({
    applications = [],
    onAddApplication,
    onEditApplication,
    onDeleteApplication,
    onViewApplication,
}: ApplicationsTableProps) {
    // ── Search & filter state ─────────────────────────────────────────────────
    const [searchQuery, setSearchQuery] = React.useState('');
    const [activeFilters, setActiveFilters] = React.useState<ActiveFilter[]>([]);

    // ── Delete confirmation state ─────────────────────────────────────────────
    const [deleteTarget, setDeleteTarget] = React.useState<Application | null>(null);

    const handleDeleteClick = (app: Application) => setDeleteTarget(app);

    const handleDeleteConfirm = () => {
        if (deleteTarget && onDeleteApplication) {
            onDeleteApplication(deleteTarget.id);
        }
        setDeleteTarget(null);
    };

    // ── Sort state ────────────────────────────────────────────────────────────
    const [sortColumn, setSortColumn] = React.useState<string | null>(null);
    const [sortDir, setSortDir] = React.useState<SortDirection>(null);

    const handleSort = (col: string) => {
        if (sortColumn !== col) {
            setSortColumn(col);
            setSortDir('asc');
        } else if (sortDir === 'asc') {
            setSortDir('desc');
        } else {
            setSortDir(null);
            setSortColumn(null);
        }
    };

    const getSortDir = (col: string): SortDirection =>
        sortColumn === col ? sortDir : null;

    // ── Pagination state ──────────────────────────────────────────────────────
    const [currentPage, setCurrentPage] = React.useState(1);
    const [itemsPerPage, setItemsPerPage] = React.useState(DEFAULT_ITEMS_PER_PAGE);

    const handleItemsPerPageChange = (newItems: number) => {
        setItemsPerPage(newItems);
        setCurrentPage(1);
    };

    // ── Filter/search handlers (reset page on change) ─────────────────────────
    const handleSearchChange = (q: string) => {
        setSearchQuery(q);
        setCurrentPage(1);
    };

    const handleFiltersChange = (filters: ActiveFilter[]) => {
        setActiveFilters(filters);
        setCurrentPage(1);
    };

    // ── Derived: filter → sort → paginate ────────────────────────────────────
    const filteredAndSorted = useMemo(() => {
        let result = [...applications];

        // 1. Search (across workflow, product, partner)
        const q = searchQuery.trim().toLowerCase();
        if (q) {
            result = result.filter(
                (a) =>
                    a.workflow.toLowerCase().includes(q) ||
                    a.product.toLowerCase().includes(q) ||
                    a.partner.toLowerCase().includes(q),
            );
        }

        // 2. Custom filters — OR within a field, AND across fields
        for (const f of activeFilters) {
            if (f.values.length === 0) continue;
            result = result.filter((a) =>
                f.values.some((val) => {
                    const v = val.toLowerCase();
                    switch (f.field) {
                        case 'workflow':
                            return a.workflow.toLowerCase().includes(v);
                        case 'status':
                            return a.status.toLowerCase() === v;
                        case 'partner':
                            return a.partner.toLowerCase().includes(v);
                        case 'product':
                            return a.product.toLowerCase().includes(v);
                        default:
                            return true;
                    }
                }),
            );
        }

        // 3. Sort
        if (sortColumn && sortDir) {
            result.sort((a, b) => {
                const aVal = String(a[sortColumn as keyof Application] ?? '');
                const bVal = String(b[sortColumn as keyof Application] ?? '');
                const cmp = aVal.localeCompare(bVal);
                return sortDir === 'asc' ? cmp : -cmp;
            });
        }

        return result;
    }, [applications, searchQuery, activeFilters, sortColumn, sortDir]);

    const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / itemsPerPage));
    const safePage = Math.min(currentPage, totalPages);
    const pagedRows = filteredAndSorted.slice(
        (safePage - 1) * itemsPerPage,
        safePage * itemsPerPage,
    );

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <>
        <div className="flex flex-col h-full px-6">
            {/* Filters and Actions */}
            <CustomFilter
                searchQuery={searchQuery}
                setSearchQuery={handleSearchChange}
                setShowModal={onAddApplication}
                onFiltersChange={handleFiltersChange}
            />

            {/* Table */}
            <div className="rounded-xl border border-[#E4E7EC] bg-white shadow-sm overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>
                                <Checkbox />
                            </TableHead>
                            <TableHead sortable sortDirection={getSortDir('workflow')} onSort={() => handleSort('workflow')}> Workflow </TableHead>
                            <TableHead sortable sortDirection={getSortDir('product')} onSort={() => handleSort('product')}> Product </TableHead>
                            <TableHead sortable sortDirection={getSortDir('partner')} onSort={() => handleSort('partner')}> Partner </TableHead>
                            <TableHead sortable sortDirection={getSortDir('salesForecast')} onSort={() => handleSort('salesForecast')}> Sales Forecast </TableHead>
                            <TableHead sortable sortDirection={getSortDir('status')} onSort={() => handleSort('status')}> Status </TableHead>
                            <TableHead sortable sortDirection={getSortDir('startedDate')} onSort={() => handleSort('startedDate')}> Started Date </TableHead>
                            <TableHead sortable sortDirection={getSortDir('lastUpdated')} onSort={() => handleSort('lastUpdated')}> Last Updated </TableHead>
                            <TableHead className="w-12 text-center">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {pagedRows.length > 0 ? (
                            pagedRows.map((app) => (
                                <TableRow key={app.id} className="hover:bg-gray-50">
                                    <TableCell>
                                        <Checkbox />
                                    </TableCell>

                                    {/* Workflow — clickable link */}
                                    <TableCell className="max-w-40">
                                        <button
                                            onClick={() => onViewApplication?.(app)}
                                            className="flex flex-col items-start gap-1 overflow-hidden hover:text-crm-blue-normal text-left"
                                        >
                                            <span
                                                className="text-xs truncate"
                                                title={app.workflow}
                                            >
                                                {app.workflow}
                                            </span>
                                        </button>
                                    </TableCell>

                                    {/* Product */}
                                    <TableCell className="max-w-40">
                                        <div
                                            className="text-xs truncate"
                                            title={app.product}
                                        >
                                            {app.product}
                                        </div>
                                    </TableCell>

                                    {/* Partner */}
                                    <TableCell className="max-w-40">
                                        <div className="flex flex-col gap-0.5 overflow-hidden">
                                            <span
                                                className="text-xs font-medium truncate"
                                                title={app.partner}
                                            >
                                                {app.partner}
                                            </span>
                                            {app.partnerSubtext && (
                                                <span className="text-[10px] text-crm-grey-h3 truncate">
                                                    {app.partnerSubtext}
                                                </span>
                                            )}
                                        </div>
                                    </TableCell>

                                    {/* Sales Forecast */}
                                    <TableCell>
                                        <div className="text-xs">{app.salesForecast}</div>
                                    </TableCell>

                                    {/* Status */}
                                    <TableCell
                                        className={cn(
                                            'w-44 text-gray-900',
                                            app.status === 'In Progress'
                                                ? 'bg-purple-100'
                                                : app.status === 'At halt'
                                                  ? 'bg-crm-warning-100'
                                                  : app.status === 'Discontinued'
                                                    ? 'bg-crm-danger-100'
                                                    : app.status === 'Completed'
                                                      ? 'bg-crm-success-100'
                                                      : '',
                                        )}
                                    >
                                        {app.status}
                                    </TableCell>

                                    {/* Started Date */}
                                    <TableCell>
                                        <div className="text-xs">
                                            {formatUTCDate(app.createdAt)}
                                        </div>
                                    </TableCell>

                                    {/* Last Updated */}
                                    <TableCell>
                                        <div className="text-xs">
                                            {formatUTCDate(app.updatedAt ?? app.createdAt)}
                                        </div>
                                    </TableCell>

                                    {/* Actions */}
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                {onEditApplication && (
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            onEditApplication(app)
                                                        }
                                                        className="cursor-pointer"
                                                    >
                                                        <Edit className="mr-2 h-4 w-4" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                )}
                                                {onDeleteApplication && (
                                                    <DropdownMenuItem
                                                        onClick={() => handleDeleteClick(app)}
                                                        className="cursor-pointer text-red-600 focus:text-red-600"
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                )}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={9}
                                    className="h-24 text-center text-gray-500">
                                    No applications found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                {/* Pagination */}
                <Pagination
                    totalPages={totalPages}
                    currentPage={safePage}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                    onItemsPerPageChange={handleItemsPerPageChange}
                />
            </div>
        </div>

        <ConfirmationDialog
            open={!!deleteTarget}
            onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
            title="Delete Application"
            description={
                <>
                    Are you sure you want to delete{' '}
                    <span className="font-semibold text-gray-900">"{deleteTarget?.workflow}"</span>?
                    <br />
                    <span className="text-sm text-gray-500">This action cannot be undone.</span>
                </>
            }
            confirmText="Delete"
            variant="destructive"
            onConfirm={handleDeleteConfirm}
        />
        </>
    );
}
