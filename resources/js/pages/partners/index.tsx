import AddPartnerModal from './create';
import EditPartnerModal from './edit';
import DeletePartnerButton from '@/components/DeletePartnerButton';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage, router } from '@inertiajs/react';
import HeaderContent from '@/components/ui/header-content';
import type { Branch, DateFilterValue, DateRange } from '@/components/ui/header-content';
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
    type ColumnDef,
    type RowSelectionState,
    type SortingState,
    type VisibilityState,
} from '@tanstack/react-table';
import {
    Calendar,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Edit,
    Eye,
    Filter,
    Mail,
    MessageSquare,
    MoreHorizontal,
    Plus,
    Search,
} from 'lucide-react';
import { useMemo, useState, useEffect, useCallback } from 'react';
import Pagination from '@/components/ui/pagination';

interface Workflow {
    workflow_id: number;
    workflow_name: string;
    accessible_to: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    pivot?: { partner_id: number; workflow_id: number; };
}

interface Partner {
    partner_id: number;
    partner_name: string;
    email: string;
    sync: string;
    workflows: Workflow[];
    partner_type: string;
    country: string;
    city: string;
    products: number;
    enrolled: number;
    in_progress: number;
    added_from: string;
}

interface MasterCategory { value: string; label: string; }
interface PartnerType { value: string; label: string; }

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
    partnersData: Partner[];
    workflows: Array<{ value: string; label: string }>;
    masterCategories: MasterCategory[];
    partnerTypes: PartnerType[];
    branches: Branch[];
    filters: Filters;
    [key: string]: unknown;
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Partners', href: '/partners' }];
const DEFAULT_ITEMS_PER_PAGE = 10;

export default function Index() {
    const {
        partnersData = [],
        workflows = [],
        masterCategories = [],
        partnerTypes = [],
        branches = [],
        filters = { branch: null, date: null, date_from: null, date_to: null },
    } = usePage<PageProps>().props;

    // ── Server-side filter state ──────────────────────────────────────────────
    const [selectedBranch, setSelectedBranch] = useState<string>(filters.branch ?? 'all');
    const [selectedDate, setSelectedDate] = useState<DateFilterValue | null>(
        (filters.date as DateFilterValue) ?? null
    );
    const [dateRange, setDateRange] = useState<DateRange | null>(
        filters.date_from && filters.date_to
            ? { from: filters.date_from, to: filters.date_to }
            : null
    );

    const applyServerFilters = useCallback(
        (overrides: Partial<{
            branch: string;
            date: string | null;
            date_from: string | null;
            date_to: string | null;
        }>) => {
            const params: Record<string, string | undefined> = {
                branch: overrides.branch ?? selectedBranch,
                date: overrides.date !== undefined ? (overrides.date ?? undefined) : (selectedDate ?? undefined),
                date_from: overrides.date_from !== undefined ? (overrides.date_from ?? undefined) : (dateRange?.from ?? undefined),
                date_to: overrides.date_to !== undefined ? (overrides.date_to ?? undefined) : (dateRange?.to ?? undefined),
            };
            if (params.branch === 'all') delete params.branch;
            Object.keys(params).forEach(k => params[k] === undefined && delete params[k]);
            router.get(route('partners.index'), params as Record<string, string>, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        },
        [selectedBranch, selectedDate, dateRange]
    );

    const handleBranchChange = (branchId: string) => {
        setSelectedBranch(branchId);
        applyServerFilters({ branch: branchId });
    };

    const handleDateChange = (val: DateFilterValue) => {
        setSelectedDate(val);
        if (val !== 'custom') {
            setDateRange(null);
            applyServerFilters({ date: val, date_from: null, date_to: null });
        }
    };

    const handleDateRangeChange = (range: DateRange) => {
        setDateRange(range);
        applyServerFilters({ date: 'custom', date_from: range.from, date_to: range.to });
    };

    // ── Modal state ───────────────────────────────────────────────────────────
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPartner, setEditingPartner] = useState<Partner | null>(null);

    // ── Table filter / sort / pagination state ────────────────────────────────
    const [globalFilter, setGlobalFilter] = useState('');
    const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([]);
    const [sortColumn, setSortColumn] = useState<string | null>(null);
    const [sortDir, setSortDir] = useState<SortDirection>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_ITEMS_PER_PAGE);

    useEffect(() => { setCurrentPage(1); }, [itemsPerPage, globalFilter, activeFilters]);

    const handleSort = (col: string) => {
        if (sortColumn !== col) { setSortColumn(col); setSortDir('asc'); }
        else if (sortDir === 'asc') { setSortDir('desc'); }
        else { setSortDir(null); setSortColumn(null); }
    };

                                    <DeletePartnerButton
                                        partnerId={row.original.partner_id}
                                        partnerName={row.original.partner_name}
                                        onSuccess={() => {
                                            setIsOpen(false);
                                        }}
                                    />

    const filteredAndSorted = useMemo(() => {
        let result = [...partnersData];
        const q = globalFilter.trim().toLowerCase();
        if (q) {
            result = result.filter(p =>
                (p.partner_name ?? '').toLowerCase().includes(q) ||
                (p.email ?? '').toLowerCase().includes(q) ||
                (p.city ?? '').toLowerCase().includes(q) ||
                (p.partner_type ?? '').toLowerCase().includes(q)
            );
        }
        for (const filter of activeFilters) {
            if (filter.values.length === 0) continue;
            result = result.filter(p => {
                switch (filter.field) {
                    case 'partner_type': return filter.values.includes(p.partner_type ?? '');
                    case 'workflow': return p.workflows?.some(w => filter.values.includes(w.workflow_name)) ?? false;
                    case 'city': return filter.values.some(v => (p.city ?? '').toLowerCase().includes(v.toLowerCase()));
                    case 'country': return filter.values.some(v => (p.country ?? '').toLowerCase().includes(v.toLowerCase()));
                    default: return true;
                }
            });
        }
        if (sortColumn && sortDir) {
            result.sort((a, b) => {
                const aVal = String(a[sortColumn as keyof Partner] ?? '');
                const bVal = String(b[sortColumn as keyof Partner] ?? '');
                const cmp = aVal.localeCompare(bVal, undefined, { numeric: true, sensitivity: 'base' });
                return sortDir === 'asc' ? cmp : -cmp;
            });
        }
        return result;
    }, [partnersData, globalFilter, activeFilters, sortColumn, sortDir]);

    const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / itemsPerPage));
    const safePage = Math.min(currentPage, totalPages);
    const pagedPartners = filteredAndSorted.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Partners" />

            {/* Header — matches Applications page exactly */}
            <HeaderContent
                title="Partners"
                iconName="buildings-2"
                branches={branches}
                selectedBranch={selectedBranch}
                onBranchChange={handleBranchChange}
                selectedDate={selectedDate}
                dateRange={dateRange}
                onDateChange={handleDateChange}
                onDateRangeChange={handleDateRangeChange}
            />

            {/* Filters */}
            <div className="px-4 border-b border-gray-200 bg-white">
                <PartnerFilter
                    searchQuery={globalFilter}
                    setSearchQuery={setGlobalFilter}
                    onFiltersChange={setActiveFilters}
                />
            </div>

            {/* Main Content — matches Applications page layout */}
            <div className="flex flex-col h-full px-6 py-4">
                <div className="mb-3">
                    <Button
                        className="h-8 gap-1.5 bg-primary text-xs text-white hover:bg-primary/90"
                        onClick={() => setIsModalOpen(true)}
                    >
                        <Plus className="h-3.5 w-3.5" />
                        New Partner
                    </Button>
                </div>

                <div className="rounded-xl border border-[#E4E7EC] bg-white shadow-sm overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead><Checkbox /></TableHead>
                                <TableHead sortable sortDirection={getSortDir('partner_name')} onSort={() => handleSort('partner_name')}>Name</TableHead>
                                <TableHead sortable sortDirection={getSortDir('email')} onSort={() => handleSort('email')}>Email Id</TableHead>
                                <TableHead sortable sortDirection={getSortDir('sync')} onSort={() => handleSort('sync')}>Sync</TableHead>
                                <TableHead>Workflow</TableHead>
                                <TableHead sortable sortDirection={getSortDir('partner_type')} onSort={() => handleSort('partner_type')}>Partner Type</TableHead>
                                <TableHead sortable sortDirection={getSortDir('city')} onSort={() => handleSort('city')}>City</TableHead>
                                <TableHead sortable sortDirection={getSortDir('products')} onSort={() => handleSort('products')}>Products</TableHead>
                                <TableHead sortable sortDirection={getSortDir('enrolled')} onSort={() => handleSort('enrolled')}>Enrolled</TableHead>
                                <TableHead sortable sortDirection={getSortDir('in_progress')} onSort={() => handleSort('in_progress')}>In Progress</TableHead>
                                <TableHead className="w-12 text-center">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pagedPartners.length ? (
                                pagedPartners.map((partner) => (
                                    <TableRow key={partner.partner_id} className="hover:bg-gray-50">
                                        <TableCell><Checkbox /></TableCell>
                                        <TableCell className="font-medium">
                                            <Link href={`/partners/${partner.partner_id}/detail`} className="text-blue-600 hover:text-blue-800 hover:underline">
                                                {partner.partner_name}
                                            </Link>
                                        </TableCell>
                                        <TableCell>
                                            <a href={`mailto:${partner.email ?? ''}`} className="text-blue-600 hover:underline text-xs">
                                                {partner.email ?? '—'}
                                            </a>
                                        </TableCell>
                                        <TableCell className="text-xs">{partner.sync}</TableCell>
                                        <TableCell>
                                            <div className="flex max-w-[200px] flex-wrap gap-1">
                                                {partner.workflows?.map((workflow) => (
                                                    <span key={workflow.workflow_id} className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2 py-0.5 text-[10px] whitespace-nowrap">
                                                        {workflow.workflow_name}
                                                    </span>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs">{partner.partner_type}</TableCell>
                                        <TableCell>
                                            <div className="text-xs font-medium text-gray-900">{partner.city}</div>
                                            <div className="text-[10px] text-gray-500">{partner.country}</div>
                                        </TableCell>
                                        <TableCell className="text-center text-xs">{partner.products}</TableCell>
                                        <TableCell className="text-center text-xs">{partner.enrolled}</TableCell>
                                        <TableCell className="text-center text-xs">{partner.in_progress}</TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-48">
                                                    <DropdownMenuItem onClick={() => setEditingPartner(partner)}>
                                                        <Edit className="h-4 w-4 mr-2" /> Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild>
                                                        <DeletePartnerButton partnerId={partner.partner_id} partnerName={partner.partner_name} />
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem onClick={() => console.log('Send email to:', partner.email)}>
                                                        <Mail className="mr-2 h-4 w-4" /> Send Email
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => console.log('Send SMS to partner:', partner.partner_id)}>
                                                        <MessageSquare className="mr-2 h-4 w-4" /> Send SMS
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={11} className="h-24 text-center text-gray-500">
                                        No partners found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                    <Pagination
                        totalPages={totalPages}
                        currentPage={safePage}
                        onPageChange={setCurrentPage}
                        itemsPerPage={itemsPerPage}
                        onItemsPerPageChange={(count: number) => setItemsPerPage(count)}
                    />
                </div>
            </div>

            {/* Modals */}
            <AddPartnerModal
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                workflows={workflows}
                masterCategories={masterCategories}
                partnerTypes={partnerTypes}
            />
            {editingPartner && (
                <EditPartnerModal
                    open={!!editingPartner}
                    onOpenChange={(open) => { if (!open) setEditingPartner(null); }}
                    partner={editingPartner}
                    workflows={workflows}
                    masterCategories={masterCategories}
                    partnerTypes={partnerTypes}
                />
            )}
        </AppLayout>
    );
}
