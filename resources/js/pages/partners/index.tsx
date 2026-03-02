import DeletePartnerButton from '@/components/DeletePartnerButton';
import PartnerFilter from '@/components/partner/PartnerFilter';
import type { ActiveFilter } from '@/components/partner/PartnerFilter';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { SortDirection } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    Calendar,
    ChevronDown,
    Edit,
    Eye,
    Mail,
    MessageSquare,
    MoreHorizontal,
    Plus,
} from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import Pagination from '@/components/ui/pagination';

interface Workflow {
    workflow_id: number;
    workflow_name: string;
    accessible_to: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    pivot?: {
        partner_id: number;
        workflow_id: number;
    };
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

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Partners', href: '/partners' },
];

export default function Index({
    partnersData = [],
}: {
    partnersData: Partner[];
}) {
    const [globalFilter, setGlobalFilter] = useState('');
    const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([]);
    const [sortColumn, setSortColumn] = useState<string | null>(null);
    const [sortDir, setSortDir] = useState<SortDirection>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    useEffect(() => {
        setCurrentPage(1);
    }, [itemsPerPage, globalFilter, activeFilters]);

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

    const getSortDir = (col: string): SortDirection => (sortColumn === col ? sortDir : null);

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

        // Apply active filters (AND across fields, OR within field values)
        for (const filter of activeFilters) {
            if (filter.values.length === 0) continue;
            result = result.filter(p => {
                switch (filter.field) {
                    case 'partner_type':
                        return filter.values.includes(p.partner_type ?? '');
                    case 'workflow':
                        return p.workflows?.some(w =>
                            filter.values.includes(w.workflow_name)
                        ) ?? false;
                    case 'city':
                        return filter.values.some(v =>
                            (p.city ?? '').toLowerCase().includes(v.toLowerCase())
                        );
                    case 'country':
                        return filter.values.some(v =>
                            (p.country ?? '').toLowerCase().includes(v.toLowerCase())
                        );
                    default:
                        return true;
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
    const pagedPartners = filteredAndSorted.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Partners" />

            {/* Header Section */}
            <div className="border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2">
                        <img src="../../Assets/buildings-2.svg" alt="" />
                        <h1 className="text-sm font-medium text-gray-700">Partners</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="h-8 gap-1.5 border-gray-300 text-xs text-gray-700">
                            Branch: Kathmandu
                            <ChevronDown className="h-3 w-3" />
                        </Button>
                        <Button variant="outline" size="sm" className="h-8 gap-1.5 border-gray-300 text-xs text-gray-700">
                            <Calendar className="h-3 w-3" />
                            Date
                            <ChevronDown className="h-3 w-3" />
                        </Button>
                        <button className="text-gray-400 hover:text-gray-600">
                            <MoreHorizontal className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Filters Section */}
            <div className="px-4 border-b border-gray-200 bg-white">
                <PartnerFilter
                    searchQuery={globalFilter}
                    setSearchQuery={setGlobalFilter}
                    onFiltersChange={setActiveFilters}
                />
            </div>

            {/* Main Content */}
            <div className="bg-gray-50 px-4 py-4">
                {/* New Partner Button */}
                <div className="mb-3">
                    <Link href="/partners/create">
                        <Button className="h-8 gap-1.5 bg-primary text-xs text-white hover:bg-primary/90">
                            <Plus className="h-3.5 w-3.5" />
                            New Partner
                        </Button>
                    </Link>
                </div>

                {/* Table */}
                <div className="rounded-xl border border-[#E4E7EC] bg-white shadow-sm overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>
                                    <Checkbox />
                                </TableHead>
                                <TableHead sortable sortDirection={getSortDir('partner_name')} onSort={() => handleSort('partner_name')}>
                                    Name
                                </TableHead>
                                <TableHead sortable sortDirection={getSortDir('email')} onSort={() => handleSort('email')}>
                                    Email Id
                                </TableHead>
                                <TableHead sortable sortDirection={getSortDir('sync')} onSort={() => handleSort('sync')}>
                                    Sync
                                </TableHead>
                                <TableHead>Workflow</TableHead>
                                <TableHead sortable sortDirection={getSortDir('partner_type')} onSort={() => handleSort('partner_type')}>
                                    Partner Type
                                </TableHead>
                                <TableHead sortable sortDirection={getSortDir('city')} onSort={() => handleSort('city')}>
                                    City
                                </TableHead>
                                <TableHead sortable sortDirection={getSortDir('products')} onSort={() => handleSort('products')}>
                                    Products
                                </TableHead>
                                <TableHead sortable sortDirection={getSortDir('enrolled')} onSort={() => handleSort('enrolled')}>
                                    Enrolled
                                </TableHead>
                                <TableHead sortable sortDirection={getSortDir('in_progress')} onSort={() => handleSort('in_progress')}>
                                    In Progress
                                </TableHead>
                                <TableHead className="w-12 text-center">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pagedPartners.length ? (
                                pagedPartners.map((partner) => (
                                    <TableRow key={partner.partner_id}>
                                        <TableCell>
                                            <Checkbox />
                                        </TableCell>
                                        <TableCell className="font-medium text-gray-900">
                                            {partner.partner_name}
                                        </TableCell>
                                        <TableCell>
                                            <a
                                                href={`mailto:${partner.email ?? ''}`}
                                                className="text-blue-600 hover:underline"
                                            >
                                                {partner.email ?? '—'}
                                            </a>
                                        </TableCell>
                                        <TableCell>{partner.sync}</TableCell>
                                        <TableCell>
                                            <div className="flex max-w-[200px] flex-wrap gap-1">
                                                {partner.workflows?.map((workflow) => (
                                                    <span
                                                        key={workflow.workflow_id}
                                                        className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2 py-0.5 text-[10px] whitespace-nowrap"
                                                    >
                                                        {workflow.workflow_name}
                                                        <button className="flex-shrink-0 text-gray-400 hover:text-gray-600">×</button>
                                                    </span>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell>{partner.partner_type}</TableCell>
                                        <TableCell>
                                            <div className="text-xs font-medium text-gray-900">{partner.city}</div>
                                            <div className="text-[10px] text-gray-500">{partner.country}</div>
                                        </TableCell>
                                        <TableCell className="text-center">{partner.products}</TableCell>
                                        <TableCell className="text-center">{partner.enrolled}</TableCell>
                                        <TableCell className="text-center">{partner.in_progress}</TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-48">
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/partners/${partner.partner_id}/detail`} className="flex items-center gap-2">
                                                            <Eye className="h-4 w-4" />
                                                            Detail
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/partners/${partner.partner_id}/edit`} className="flex items-center gap-2">
                                                            <Edit className="h-4 w-4" />
                                                            Edit
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem asChild>
                                                        <DeletePartnerButton
                                                            partnerId={partner.partner_id}
                                                            partnerName={partner.partner_name}
                                                        />
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => console.log('Send email to:', partner.email)}
                                                    >
                                                        <Mail className="mr-2 h-4 w-4" />
                                                        Send Email
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => console.log('Send SMS to partner:', partner.partner_id)}
                                                    >
                                                        <MessageSquare className="mr-2 h-4 w-4" />
                                                        Send SMS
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
                        currentPage={currentPage}
                        onPageChange={setCurrentPage}
                        itemsPerPage={itemsPerPage}
                        onItemsPerPageChange={(count: number) => {
                            setItemsPerPage(count);
                        }}
                    />
                </div>
            </div>
        </AppLayout>
    );
}