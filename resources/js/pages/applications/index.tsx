import AddApplicationModal from '@/components/client/applicationComponent/addApplication';
import CustomFilter from '@/components/client/applicationComponent/customFilter';
import EditApplicationModal from '@/components/client/applicationComponent/editApplication';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type {
    Branch,
    DateFilterValue,
    DateRange,
} from '@/components/ui/header-content';
import HeaderContent from '@/components/ui/header-content';
import type { SortDirection } from '@/components/ui/table';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { formatUTCDate } from '@/lib/utils/date';
import { Head, router, usePage } from '@inertiajs/react';
import { Edit, Eye, MoreHorizontal, Trash2 } from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';
import Pagination from '../../components/ui/pagination';

interface Application {
    id: string;
    clientName: string;
    clientId: string;
    applicationName: string;
    workflow: string;
    product: string;
    partner: string;
    salesForecast: string;
    status: 'In Progress' | 'At halt' | 'Discontinued' | 'Completed';
    rawStatus: string;
    startedDate: string;
    lastUpdatedDate: string;
    workflow_id?: number;
    product_id?: number;
    partner_id?: number;
    client_id?: number;
    raw_status?: string;
    raw_started_date?: string;
    sales_forecast?: string;
}

/** Imported from customFilter — one field can have multiple checked values (OR within field, AND across fields). */
interface ActiveFilter {
    field: string;
    label: string;
    values: string[];
}

const DEFAULT_ITEMS_PER_PAGE = 10;

/** Parse "DD-MM-YYYY" and return a universal readable string, e.g. "24 Sep 2023" */
function formatDate(ddmmyyyy: string): string {
    const [day, month, year] = ddmmyyyy.split('-').map(Number);
    if (!day || !month || !year) return ddmmyyyy;
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date); // e.g. "24 Sep 2023"
}

/** Active server-side filter state echoed back from the controller */
interface Filters {
    branch: string | null;
    date: string | null;
    date_from: string | null;
    date_to: string | null;
}

interface PageProps {
    applications: Application[];
    branches: Branch[];
    filters: Filters;
    workflows: { id: number; name: string }[];
    partners: { id: number; name: string }[];
    products: { id: number; name: string; partner_id: number }[];
    clients: { id: number; name: string }[];
    [key: string]: unknown;
}

export default function ApplicationsIndexPage() {
    const {
        applications,
        branches,
        filters,
        workflows,
        partners,
        products,
        clients,
    } = usePage<PageProps>().props;

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);

    // ── Server-side filter state (initialised from echoed props) ─────────────
    const [selectedBranch, setSelectedBranch] = React.useState<string>(
        filters.branch ?? 'all',
    );
    const [selectedDate, setSelectedDate] =
        React.useState<DateFilterValue | null>(
            (filters.date as DateFilterValue) ?? null,
        );
    const [dateRange, setDateRange] = React.useState<DateRange | null>(
        filters.date_from && filters.date_to
            ? { from: filters.date_from, to: filters.date_to }
            : null,
    );

    /**
     * Universal helper — fires an Inertia GET to the current URL with the
     * combined filter params.  preserveState keeps scroll & local UI state.
     * Copy this pattern to any other page that uses HeaderContent filters.
     */
    const applyServerFilters = useCallback(
        (
            overrides: Partial<{
                branch: string;
                date: string | null;
                date_from: string | null;
                date_to: string | null;
            }>,
        ) => {
            const params: Record<string, string | undefined> = {
                branch: overrides.branch ?? selectedBranch,
                date:
                    overrides.date !== undefined
                        ? (overrides.date ?? undefined)
                        : (selectedDate ?? undefined),
                date_from:
                    overrides.date_from !== undefined
                        ? (overrides.date_from ?? undefined)
                        : (dateRange?.from ?? undefined),
                date_to:
                    overrides.date_to !== undefined
                        ? (overrides.date_to ?? undefined)
                        : (dateRange?.to ?? undefined),
            };

            // Strip 'all' and undefined so the URL stays clean
            if (params.branch === 'all') delete params.branch;
            Object.keys(params).forEach(
                (k) => params[k] === undefined && delete params[k],
            );

            router.get(
                route('applications.index'),
                params as Record<string, string>,
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        },
        [selectedBranch, selectedDate, dateRange],
    );

    /** Branch changed → update local state + trigger server filter */
    const handleBranchChange = (branchId: string) => {
        setSelectedBranch(branchId);
        applyServerFilters({ branch: branchId });
    };

    /** Date preset changed → update local state + trigger server filter */
    const handleDateChange = (val: DateFilterValue) => {
        setSelectedDate(val);
        if (val !== 'custom') {
            setDateRange(null);
            applyServerFilters({ date: val, date_from: null, date_to: null });
        }
        // 'custom' waits for the range to be confirmed
    };

    /** Custom range confirmed → trigger server filter */
    const handleDateRangeChange = (range: DateRange) => {
        setDateRange(range);
        applyServerFilters({
            date: 'custom',
            date_from: range.from,
            date_to: range.to,
        });
    };
    //-select table-//

    // ── Sort state ───────────────────────────────────────────────────────────
    const [sortColumn, setSortColumn] = React.useState<string | null>(null);
    const [sortDir, setSortDir] = React.useState<SortDirection>(null);

    const handleSort = (col: string) => {
        if (sortColumn !== col) {
            setSortColumn(col);
            setSortDir('asc');
        } else if (sortDir === 'asc') setSortDir('desc');
        else {
            setSortDir(null);
            setSortColumn(null);
        }
    };

    const getSortDir = (col: string): SortDirection =>
        sortColumn === col ? sortDir : null;

    const [itemsPerPage, setItemsPerPage] = React.useState(
        DEFAULT_ITEMS_PER_PAGE,
    );
    const [currentPage, setCurrentPage] = React.useState(1);

    const handleItemsPerPageChange = (newItems: number) => {
        setItemsPerPage(newItems);
        setCurrentPage(1);
    };

    // ── Application list state ───────────────────────────────────────────────
    const [searchQuery, setSearchQuery] = React.useState('');
    const [activeFilters, setActiveFilters] = React.useState<ActiveFilter[]>(
        [],
    );
    const [showModal, setShowModal] = React.useState(false);
    const [editingId, setEditingId] = React.useState<string | null>(null);
    
    const [newApplication, setNewApplication] = React.useState({
        applicationName: '',
        clientName: '',
        workflow: '',
        product: '',
        partner: '',
        salesForecast: '',
        status: 'In Progress' as Application['status'],
        startedDate: '',
    });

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
            result = result.filter((a) => {
                return f.values.some((val) => {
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
                });
            });
        }

        // 3. Sort
        if (sortColumn && sortDir) {
            result.sort((a, b) => {
                const valA = a[sortColumn as keyof Application];
                const valB = b[sortColumn as keyof Application];

                // --- A. Sorting Khusus Tanggal ---
                if (
                    sortColumn === 'startedDate' ||
                    sortColumn === 'lastUpdatedDate'
                ) {
                    // Fungsi pembantu untuk mem-parsing DD-MM-YYYY atau YYYY-MM-DD ke timestamp
                    const parseDate = (dStr: string) => {
                        if (!dStr) return 0;
                        // Cek jika formatnya DD-MM-YYYY (tanggal di depan)
                        if (
                            dStr.includes('-') &&
                            dStr.split('-')[0].length === 2
                        ) {
                            const [day, month, year] = dStr
                                .split('-')
                                .map(Number);
                            return new Date(year, month - 1, day).getTime();
                        }
                        // Fallback jika formatnya YYYY-MM-DD atau ISO
                        return new Date(dStr).getTime();
                    };

                    const timeA = parseDate(valA as string);
                    const timeB = parseDate(valB as string);

                    return sortDir === 'asc' ? timeA - timeB : timeB - timeA;
                }

                // --- B. Sorting Khusus Angka (contoh: salesForecast) ---
                if (sortColumn === 'salesForecast') {
                    // Hapus karakter non-angka seperti $, Rp, atau koma agar bisa di-parse
                    const numA =
                        parseFloat(String(valA).replace(/[^0-9.-]+/g, '')) || 0;
                    const numB =
                        parseFloat(String(valB).replace(/[^0-9.-]+/g, '')) || 0;

                    return sortDir === 'asc' ? numA - numB : numB - numA;
                }

                // --- C. Sorting Normal Teks (Alfabet) ---
                const strA = String(valA || '');
                const strB = String(valB || '');
                const cmp = strA.localeCompare(strB, undefined, {
                    numeric: true,
                });

                return sortDir === 'asc' ? cmp : -cmp;
            });
        }

        return result;
    }, [applications, searchQuery, activeFilters, sortColumn, sortDir]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredAndSorted.length / itemsPerPage),
    );
    const safePage = Math.min(currentPage, totalPages);
    const pagedRows = filteredAndSorted.slice(
        (safePage - 1) * itemsPerPage,
        safePage * itemsPerPage,
    );

    // Reset to page 1 whenever filters/search change
    const handleFiltersChange = (filters: ActiveFilter[]) => {
        setActiveFilters(filters);
        setCurrentPage(1);
    };
    const handleSearchChange = (q: string) => {
        setSearchQuery(q);
        setCurrentPage(1);
    };

    const handleEdit = (application: Application) => {
        
    setSelectedApplication(application);
    setIsEditModalOpen(true);
};

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure want to delete this application')) {
            router.delete(`/applications/${id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setSelectedIds((prev) =>
                        prev.filter((selectedIds) => selectedIds !== id),
                    );
                },
            });
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingId(null);
        setNewApplication({
            applicationName: '',
            clientName: '',
            workflow: '',
            product: '',
            partner: '',
            salesForecast: '',
            status: 'In Progress',
            startedDate: '',
        });
    };

    //--pagination--//

    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            const pageIds = applications.map((app) => app.id);
            setSelectedIds((prev) =>
                Array.from(new Set([...prev, ...pageIds])),
            );
        } else {
            const pageIds = applications.map((app) => app.id);
            setSelectedIds((prev) =>
                prev.filter((id) => !pageIds.includes(id)),
            );
        }
    };

    const handleSelectOne = (id: string, checked: boolean) => {
        if (checked) {
            setSelectedIds((prev) => [...prev, id]);
        } else {
            setSelectedIds((prev) => prev.filter((item) => item !== id));
        }
    };

    return (
        <AppLayout breadcrumbs={[]}>
            <Head title="Applications" />
            <HeaderContent
                title="Applications"
                iconName="application-bold"
                branches={branches}
                selectedBranch={selectedBranch}
                onBranchChange={handleBranchChange}
                selectedDate={selectedDate}
                dateRange={dateRange}
                onDateChange={handleDateChange}
                onDateRangeChange={handleDateRangeChange}
            />

            <div className="flex h-full flex-col px-6">
                {/* Filters and Actions */}
                <CustomFilter
                    searchQuery={searchQuery}
                    setSearchQuery={handleSearchChange}
                    setShowModal={setShowModal}
                    onFiltersChange={handleFiltersChange}
                />

                {/* Table */}
                <div className="overflow-hidden rounded-xl border border-[#E4E7EC] bg-white shadow-sm">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>
                                    <Checkbox
                                        checked={
                                            pagedRows.length > 0 &&
                                            pagedRows.every((app) =>
                                                selectedIds.includes(app.id),
                                            )
                                        }
                                        onCheckedChange={(checked) =>
                                            handleSelectAll(!!checked)
                                        }
                                    />
                                </TableHead>
                                <TableHead
                                    sortable
                                    sortDirection={getSortDir(
                                        'applicationName',
                                    )}
                                    onSort={() => handleSort('applicationName')}
                                >
                                    Application Name
                                </TableHead>
                                <TableHead
                                    sortable
                                    sortDirection={getSortDir('clientName')}
                                    onSort={() => handleSort('clientName')}
                                >
                                    Client Name
                                </TableHead>
                                <TableHead
                                    sortable
                                    sortDirection={getSortDir('workflow')}
                                    onSort={() => handleSort('workflow')}
                                >
                                    Workflow
                                </TableHead>
                                <TableHead
                                    sortable
                                    sortDirection={getSortDir('product')}
                                    onSort={() => handleSort('product')}
                                >
                                    Product
                                </TableHead>
                                <TableHead
                                    sortable
                                    sortDirection={getSortDir('salesForecast')}
                                    onSort={() => handleSort('salesForecast')}
                                >
                                    Sales Forecast
                                </TableHead>
                                <TableHead
                                    sortable
                                    sortDirection={getSortDir('status')}
                                    onSort={() => handleSort('status')}
                                >
                                    Status
                                </TableHead>
                                <TableHead
                                    sortable
                                    sortDirection={getSortDir('startedDate')}
                                    onSort={() => handleSort('startedDate')}
                                >
                                    Started Date
                                </TableHead>
                                <TableHead
                                    sortable
                                    sortDirection={getSortDir(
                                        'lastUpdatedDate',
                                    )}
                                    onSort={() => handleSort('lastUpdatedDate')}
                                >
                                    Last Updated
                                </TableHead>
                                <TableHead className="w-12 text-center">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pagedRows.map((application: Application) => 

                            //console.log('Rendering application:', application); // Debug log
                            (

                                <TableRow
                                    key={application.id}
                                    className="hover:bg-gray-50"
                                >
                                    <TableCell>
                                        <Checkbox
                                            checked={selectedIds.includes(
                                                application.id,
                                            )}
                                            onCheckedChange={(checked) =>
                                                handleSelectOne(
                                                    application.id,
                                                    !!checked,
                                                )
                                            }
                                        />
                                    </TableCell>
                                    <TableCell className="max-w-40">
                                        <a
                                            href={`/clients/${application.clientId}/detail?tab=Applications&app=${application.id}&appTab=activities`}
                                            className="flex flex-col items-start gap-1 overflow-hidden text-crm-blue-normal"
                                        >
                                            <span
                                                className="truncate text-xs"
                                                title={
                                                    application.applicationName
                                                }
                                            >
                                                {application.applicationName}
                                            </span>
                                            
                                            <span className="truncate text-[8px] text-crm-grey-h3"
                                            title={application.partner}>
                                                {application.partner}
                                            </span>
                                            
                                        </a>
                                    </TableCell>
                                    <TableCell className="max-w-40">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <Avatar className="h-6 w-6 rounded-full">
                                                <AvatarFallback>
                                                    {application.clientName
                                                        .charAt(0)
                                                        .toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span
                                                className="truncate text-xs"
                                                title={application.clientName}
                                            >
                                                {application.clientName}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="max-w-40">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <span
                                                className="truncate text-xs"
                                                title={application.workflow}
                                            >
                                                {application.workflow}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="max-w-40">
                                        <div
                                            className="truncate text-xs"
                                            title={application.product}
                                        >
                                            {application.product}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-xs">
                                            {application.salesForecast}
                                        </div>
                                    </TableCell>
                                    <TableCell
                                        className={cn(
                                            'w-44 px-4 py-2 text-gray-900',
                                            application.status === 'In Progress'
                                                ? 'bg-purple-100'
                                                : application.status ===
                                                    'At halt'
                                                  ? 'bg-crm-warning-100'
                                                  : application.status ===
                                                      'Discontinued'
                                                    ? 'bg-crm-danger-100'
                                                    : application.status ===
                                                        'Completed'
                                                      ? 'bg-crm-success-100'
                                                      : '',
                                        )}
                                    >
                                        {application.status}
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-xs">
                                            {formatUTCDate(
                                                application.startedDate,
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-xs">
                                            {formatUTCDate(
                                                application.lastUpdatedDate,
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                >
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        router.visit(
                                                            `/clients/${application.clientId}/detail?tab=Applications&app=${application.id}&appTab=activities`,
                                                        )
                                                    }
                                                >
                                                    <Eye className="mr-2 h-4 w-4" />
                                                    View
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        
                                                        handleEdit(application)
                                                    }
                                                >
                                                    <Edit className="mr-2 h-4 w-4" />
                                                    Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    className="text-red-600"
                                                    onClick={() =>
                                                        handleDelete(
                                                            application.id,
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))} 
                        </TableBody>
                    </Table>
                    <Pagination
                        totalPages={totalPages}
                        currentPage={safePage}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                        onItemsPerPageChange={handleItemsPerPageChange}
                    />
                </div>
            </div>

            <EditApplicationModal
                            open={isEditModalOpen}
                            onOpenChange={setIsEditModalOpen}
                            application={selectedApplication}
                            workflows={workflows}
                            partners={partners}
                            products={products}
                        />
            <AddApplicationModal
                open={showModal}
                onOpenChange={setShowModal}
                workflows={workflows}
                partners={partners}
                products={products}
                clients={clients}
            />
        </AppLayout>
    );
}
