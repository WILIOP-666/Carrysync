import React, { useMemo, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, usePage, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { SortDirection } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import HeaderContent from '@/components/ui/header-content';
import type { Branch, DateFilterValue, DateRange } from '@/components/ui/header-content';
import Pagination from '../../components/ui/pagination';
import CustomFilter from '@/components/client/applicationComponent/customFilter';
import AddApplicationModal from '@/components/client/applicationComponent/addApplication';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Application {
    id: string;
    clientName: string;
    applicationName: string;
    workflow: string;
    product: string;
    partner: string;
    salesForecast: string;
    status: 'In Progress' | 'At halt' | 'Discontinued' | 'Completed';
    rawStatus: string;
    startedDate: string;
    lastUpdatedDate: string;
}

/** Imported from customFilter — one field can have multiple checked values (OR within field, AND across fields). */
interface ActiveFilter {
    field: string;
    label: string;
    values: string[];
}

const ITEMS_PER_PAGE = 8;


/** Parse "DD-MM-YYYY" and return a universal readable string, e.g. "24 Sep 2023" */
function formatDate(ddmmyyyy: string): string {
    const [day, month, year] = ddmmyyyy.split('-').map(Number);
    if (!day || !month || !year) return ddmmyyyy;
    const date = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('en-GB', {
        day:   '2-digit',
        month: 'short',
        year:  'numeric',
    }).format(date); // e.g. "24 Sep 2023"
}

/** Active server-side filter state echoed back from the controller */
interface Filters {
    branch:    string | null;
    date:      string | null;
    date_from: string | null;
    date_to:   string | null;
}

interface PageProps {
    applications: Application[];
    branches: Branch[];
    filters: Filters;
    workflows: { id: number; name: string }[];
    partners:  { id: number; name: string }[];
    products:  { id: number; name: string }[];
    clients:   { id: number; name: string }[];
    [key: string]: unknown;
}

export default function ApplicationsIndexPage() {
    const { applications, branches, filters, workflows, partners, products, clients } = usePage<PageProps>().props;

    // ── Server-side filter state (initialised from echoed props) ─────────────
    const [selectedBranch, setSelectedBranch] = React.useState<string>(filters.branch ?? 'all');
    const [selectedDate,   setSelectedDate]   = React.useState<DateFilterValue | null>(
        (filters.date as DateFilterValue) ?? null
    );
    const [dateRange, setDateRange] = React.useState<DateRange | null>(
        filters.date_from && filters.date_to
            ? { from: filters.date_from, to: filters.date_to }
            : null
    );

    /**
     * Universal helper — fires an Inertia GET to the current URL with the
     * combined filter params.  preserveState keeps scroll & local UI state.
     * Copy this pattern to any other page that uses HeaderContent filters.
     */
    const applyServerFilters = useCallback(
        (overrides: Partial<{
            branch: string;
            date: string | null;
            date_from: string | null;
            date_to: string | null;
        }>) => {
            const params: Record<string, string | undefined> = {
                branch:    overrides.branch    ?? selectedBranch,
                date:      overrides.date      !== undefined ? (overrides.date ?? undefined) : (selectedDate ?? undefined),
                date_from: overrides.date_from !== undefined ? (overrides.date_from ?? undefined) : (dateRange?.from ?? undefined),
                date_to:   overrides.date_to   !== undefined ? (overrides.date_to   ?? undefined) : (dateRange?.to   ?? undefined),
            };

            // Strip 'all' and undefined so the URL stays clean
            if (params.branch === 'all') delete params.branch;
            Object.keys(params).forEach(k => params[k] === undefined && delete params[k]);

            router.get(route('applications.index'), params as Record<string, string>, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        },
        [selectedBranch, selectedDate, dateRange]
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
        applyServerFilters({ date: 'custom', date_from: range.from, date_to: range.to });
    };

    // ── Sort state ───────────────────────────────────────────────────────────
    const [sortColumn, setSortColumn] = React.useState<string | null>(null);
    const [sortDir,    setSortDir]    = React.useState<SortDirection>(null);

    const handleSort = (col: string) => {
        if (sortColumn !== col) { setSortColumn(col); setSortDir('asc'); }
        else if (sortDir === 'asc')  setSortDir('desc');
        else { setSortDir(null); setSortColumn(null); }
    };

    const getSortDir = (col: string): SortDirection => sortColumn === col ? sortDir : null;

    // ── Application list state ───────────────────────────────────────────────
    const [searchQuery,   setSearchQuery]   = React.useState('');
    const [activeFilters, setActiveFilters] = React.useState<ActiveFilter[]>([]);
    const [currentPage,   setCurrentPage]   = React.useState(1);
    const [showModal,     setShowModal]     = React.useState(false);
    const [editingId,     setEditingId]     = React.useState<string | null>(null);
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
            result = result.filter(a =>
                a.workflow.toLowerCase().includes(q) ||
                a.product.toLowerCase().includes(q)  ||
                a.partner.toLowerCase().includes(q)
            );
        }

        // 2. Custom filters — OR within a field, AND across fields
        for (const f of activeFilters) {
            if (f.values.length === 0) continue;
            result = result.filter(a => {
                return f.values.some(val => {
                    const v = val.toLowerCase();
                    switch (f.field) {
                        case 'workflow': return a.workflow.toLowerCase().includes(v);
                        case 'status':   return a.status.toLowerCase() === v;
                        case 'partner':  return a.partner.toLowerCase().includes(v);
                        case 'product':  return a.product.toLowerCase().includes(v);
                        default:         return true;
                    }
                });
            });
        }

        // 3. Sort
        if (sortColumn && sortDir) {
            result.sort((a, b) => {
                const aVal = String(a[sortColumn as keyof Application]);
                const bVal = String(b[sortColumn as keyof Application]);
                const cmp  = aVal.localeCompare(bVal);
                return sortDir === 'asc' ? cmp : -cmp;
            });
        }

        return result;
    }, [applications, searchQuery, activeFilters, sortColumn, sortDir]);

    const totalPages    = Math.max(1, Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE));
    const safePage      = Math.min(currentPage, totalPages);
    const pagedRows     = filteredAndSorted.slice(
        (safePage - 1) * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE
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
        setEditingId(application.id);
        setNewApplication({
            applicationName: application.applicationName,
            clientName: application.clientName,
            workflow: application.workflow,
            product: application.product,
            partner: application.partner,
            salesForecast: application.salesForecast,
            status: application.status,
            startedDate: application.startedDate,
        });
        setShowModal(true);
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
                onDateRangeChange={handleDateRangeChange}/>

            <div className="flex flex-col h-full px-6">
                {/* Filters and Actions */}
                <CustomFilter
                    searchQuery={searchQuery}
                    setSearchQuery={handleSearchChange}
                    setShowModal={setShowModal}
                    onFiltersChange={handleFiltersChange}
                />

                {/* Table */}
                <div className="rounded-xl border border-[#E4E7EC] bg-white shadow-sm">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>
                                    <Checkbox />
                                </TableHead>
                                <TableHead sortable sortDirection={getSortDir('applicationName')}    onSort={() => handleSort('applicationName')}>Application Name</TableHead>
                                <TableHead sortable sortDirection={getSortDir('clientName')}    onSort={() => handleSort('clientName')}>Client Name</TableHead>
                                <TableHead sortable sortDirection={getSortDir('workflow')}    onSort={() => handleSort('workflow')}>Workflow</TableHead>
                                <TableHead sortable sortDirection={getSortDir('product')}     onSort={() => handleSort('product')}>Product</TableHead>
                                <TableHead sortable sortDirection={getSortDir('salesForecast')} onSort={() => handleSort('salesForecast')}>Sales Forecast</TableHead>
                                <TableHead sortable sortDirection={getSortDir('status')}      onSort={() => handleSort('status')}>Status</TableHead>
                                <TableHead sortable sortDirection={getSortDir('startedDate')} onSort={() => handleSort('startedDate')}>Started Date</TableHead>
                                <TableHead sortable sortDirection={getSortDir('lastUpdatedDate')} onSort={() => handleSort('lastUpdatedDate')}>Last Updated</TableHead>
                                <TableHead className="w-12 text-center">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pagedRows.map((application: Application) => (
                                <TableRow key={application.id} className="hover:bg-gray-50">
                                    <TableCell>
                                        <Checkbox />
                                    </TableCell>
                                    <TableCell className="max-w-[120px]">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <a href="" className="text-xs truncate" title={application.applicationName}>{application.applicationName}</a>
                                        </div>
                                    </TableCell>
                                    <TableCell className="max-w-[120px]">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <Avatar className="h-6 w-6 rounded-full">
                                                <AvatarFallback>{application.clientName.charAt(0).toUpperCase()}</AvatarFallback>
                                            </Avatar>
                                            <span className="text-xs truncate" title={application.clientName}>{application.clientName}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="max-w-[120px]">
                                        <div className="flex items-center gap-2 overflow-hidden">
                                            <span className="text-xs truncate" title={application.workflow}>{application.workflow}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="max-w-[160px]">
                                        <div className="text-xs truncate" title={application.product}>{application.product}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-xs">{application.salesForecast}</div>
                                    </TableCell>
                                    <TableCell className={`
                                        ${application.status === 'In Progress' ? 'bg-green-300'  : ''}
                                        ${application.status === 'At halt' ? 'bg-yellow-300' : ''}
                                        ${application.status === 'Discontinued' ? 'bg-red-300' : ''}`}>
                                        <Select
                                            value={application.rawStatus}
                                            onValueChange={(value) => {
                                                router.patch(route('applications.updateStatus', { id: application.id }), {
                                                    status: value
                                                }, {
                                                    preserveScroll: true,
                                                });
                                            }}>
                                            <SelectTrigger className="h-8 w-full border-none shadow-none focus:ring-0 bg-transparent">
                                                {application.status}
                                            </SelectTrigger>
                                            <SelectContent className="rounded-none">
                                                <SelectItem value="in_progress" className="bg-green-300 rounded-none">
                                                    In Progress
                                                </SelectItem>
                                                <SelectItem value="at_halt" className="bg-yellow-300 rounded-none">
                                                    At halt
                                                </SelectItem>
                                                <SelectItem value="discontinued" className="bg-red-300 rounded-none">
                                                    Discontinued
                                                </SelectItem>
                                                <SelectItem value="completed" className="bg-blue-300 rounded-none">
                                                    Completed
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-xs">{formatDate(application.startedDate)}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-xs">{formatDate(application.lastUpdatedDate)}</div>
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => handleEdit(application)}>
                                                    <Edit className="h-4 w-4 mr-2" />
                                                    Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="text-red-600">
                                                    <Trash2 className="h-4 w-4 mr-2" />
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
                        onPageChange={setCurrentPage}
                    />
                </div>
            </div>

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
