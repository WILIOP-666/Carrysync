import ConfirmationDialog from '@/components/ui/confirmation-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import HeaderContent from '@/components/ui/header-content';
import type { Branch, DateFilterValue, DateRange } from '@/components/ui/header-content';
import Pagination from '@/components/ui/pagination';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { SortDirection } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import products from '@/routes/products';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage, router } from '@inertiajs/react';
import { Edit, Eye, MoreHorizontal, Plus, Search, Trash2, X } from 'lucide-react';
import ProductFilter, { type ActiveFilter } from '@/components/product/ProductFilter';
import { useMemo, useState, useCallback } from 'react';

// ── Types ─────────────────────────────────────────────────────────────────────

type ProductType = {
    product_type_id: number;
    type: string;
};

type ProductBranch = {
    partner_branch_id: number;
    branch_name: string;
};

type Partner = {
    partner_id: number;
    partner_name: string;
};

type Product = {
    product_id: string | number;
    name: string;
    sync: string;
    partner_id: string;
    product_type_id: number;
    product_type?: ProductType;
    partner?: Partner;
    enrolled: number | null;
    in_progress: number | null;
    branches?: ProductBranch[];
};

interface Filters {
    branch: string | null;
    date: string | null;
    date_from: string | null;
    date_to: string | null;
}

interface PageProps {
    productsData: Product[];
    branches: Branch[];
    filters: Filters;
    [key: string]: unknown;
}

// ── Breadcrumbs ───────────────────────────────────────────────────────────────

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Products',
        href: products.index().url,
    },
];

const DEFAULT_ITEMS_PER_PAGE = 10;

type SortKey = 'name' | 'sync' | 'partner_name' | 'product_type' | 'enrolled' | 'in_progress';

// ── Filter Bar ────────────────────────────────────────────────────────────────

// ── Main Component ────────────────────────────────────────────────────────────

function ProductsContent() {
    const {
        productsData = [],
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
            router.get('/products', params as Record<string, string>, {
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

    // ── Confirmation dialog state ─────────────────────────────────────────────
    const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false);
    const [selectedProductIds, setSelectedProductIds] = useState<(string | number)[]>([]);
    const notifyWarning = (message: string) => window.alert(message);

    // ── Table filter / sort / pagination state ────────────────────────────────
    const [globalFilter, setGlobalFilter] = useState('');
    const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([]);
    const [sortColumn, setSortColumn] = useState<SortKey | null>(null);
    const [sortDir, setSortDir] = useState<SortDirection>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_ITEMS_PER_PAGE);

    const handleSearchQueryChange = (query: string) => {
        setGlobalFilter(query);
        setCurrentPage(1);
    };

    const handleProductFiltersChange = (filters: ActiveFilter[]) => {
        setActiveFilters(filters);
        setCurrentPage(1);
    };

    const handleItemsPerPageChange = (count: number) => {
        setItemsPerPage(count);
        setCurrentPage(1);
    };

    const handleSort = (col: SortKey) => {
        if (sortColumn !== col) { setSortColumn(col); setSortDir('asc'); }
        else if (sortDir === 'asc') { setSortDir('desc'); }
        else { setSortDir(null); setSortColumn(null); }
    };

    const getSortDir = (col: SortKey): SortDirection => (sortColumn === col ? sortDir : null);

    const handleDeleteProduct = (product: Product) => {
        if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
        router.delete(`/products/${product.product_id}`, {
            preserveScroll: true,
        });
    };

    // ── Filtered + sorted data ────────────────────────────────────────────────
    const filteredAndSorted = useMemo(() => {
        let result = [...productsData];
        const q = globalFilter.trim().toLowerCase();
        if (q) {
            result = result.filter(p =>
                (p.name ?? '').toLowerCase().includes(q) ||
                (p.sync ?? '').toLowerCase().includes(q) ||
                (p.partner?.partner_name ?? '').toLowerCase().includes(q) ||
                (p.product_type?.type ?? '').toLowerCase().includes(q)
            );
        }
        for (const filter of activeFilters) {
            if (filter.values.length === 0) continue;
            result = result.filter(p => {
                switch (filter.field) {
                    case 'product_type': return filter.values.some(v => (p.product_type?.type ?? '').toLowerCase().includes(v.toLowerCase()));
                    case 'partner_name': return filter.values.some(v => (p.partner?.partner_name ?? '').toLowerCase().includes(v.toLowerCase()));
                    case 'sync': return filter.values.some(v => (p.sync ?? '').toLowerCase().includes(v.toLowerCase()));
                    case 'branch': return filter.values.some(v => p.branches?.some(b => b.branch_name.toLowerCase().includes(v.toLowerCase())));
                    default: return true;
                }
            });
        }
        if (sortColumn && sortDir) {
            result.sort((a, b) => {
                let aVal = '';
                let bVal = '';
                switch (sortColumn) {
                    case 'name':
                        aVal = a.name ?? '';
                        bVal = b.name ?? '';
                        break;
                    case 'sync':
                        aVal = a.sync ?? '';
                        bVal = b.sync ?? '';
                        break;
                    case 'partner_name':
                        aVal = a.partner?.partner_name ?? '';
                        bVal = b.partner?.partner_name ?? '';
                        break;
                    case 'product_type':
                        aVal = a.product_type?.type ?? '';
                        bVal = b.product_type?.type ?? '';
                        break;
                    case 'enrolled':
                        aVal = String(a.enrolled ?? '');
                        bVal = String(b.enrolled ?? '');
                        break;
                    case 'in_progress':
                        aVal = String(a.in_progress ?? '');
                        bVal = String(b.in_progress ?? '');
                        break;
                }
                const cmp = aVal.localeCompare(bVal, undefined, { numeric: true, sensitivity: 'base' });
                return sortDir === 'asc' ? cmp : -cmp;
            });
        }
        return result;
    }, [productsData, globalFilter, activeFilters, sortColumn, sortDir]);

    const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / itemsPerPage));
    const safePage = Math.min(currentPage, totalPages);
    const pagedProducts = filteredAndSorted.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);

    // ── Selection helpers ─────────────────────────────────────────────────────
    const productIdSet = useMemo(
        () => new Set(productsData.map(p => p.product_id)),
        [productsData]
    );
    const filteredProductIds = useMemo(
        () => filteredAndSorted.map(p => p.product_id),
        [filteredAndSorted]
    );
    const filteredProductIdSet = useMemo(
        () => new Set(filteredProductIds),
        [filteredProductIds]
    );
    const normalizeSelected = useCallback(
        (ids: (string | number)[]) => ids.filter(id => productIdSet.has(id)),
        [productIdSet]
    );
    const normalizedSelected = useMemo(
        () => normalizeSelected(selectedProductIds),
        [selectedProductIds, normalizeSelected]
    );
    const selectedIdSet = useMemo(() => new Set(normalizedSelected), [normalizedSelected]);

    const allFilteredSelected =
        filteredProductIds.length > 0 &&
        filteredProductIds.every(id => selectedIdSet.has(id));
    const someFilteredSelected =
        !allFilteredSelected &&
        filteredProductIds.some(id => selectedIdSet.has(id));

    const toggleSelectAll = (checked: boolean | 'indeterminate') => {
        if (checked === true) {
            setSelectedProductIds(prev => {
                const normalized = normalizeSelected(prev);
                return Array.from(new Set([...normalized, ...filteredProductIds]));
            });
        } else {
            setSelectedProductIds(prev => {
                const normalized = normalizeSelected(prev);
                return normalized.filter(id => !filteredProductIdSet.has(id));
            });
        }
    };

    const toggleProductSelection = (productId: string | number, checked: boolean | 'indeterminate') => {
        setSelectedProductIds(prev => {
            const normalized = normalizeSelected(prev);
            if (checked === true) {
                return normalized.includes(productId) ? normalized : [...normalized, productId];
            }
            return normalized.filter(id => id !== productId);
        });
    };

    const handleBulkDelete = () => {
        if (normalizedSelected.length === 0) {
            notifyWarning('Please select at least one product.');
            return;
        }
        setIsBulkDeleteDialogOpen(true);
    };

    const handleConfirmBulkDelete = () => {
        router.post('/products/bulk-delete', {
            ids: normalizedSelected,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setSelectedProductIds([]);
            },
            onError: () => {
                notifyWarning('Failed to delete selected products.');
            },
        });
    };

    return (
        <>
            <Head title="Products" />

            <HeaderContent
                title="Products"
                iconName="products-bold"
                branches={branches}
                selectedBranch={selectedBranch}
                onBranchChange={handleBranchChange}
                selectedDate={selectedDate}
                dateRange={dateRange}
                onDateChange={handleDateChange}
                onDateRangeChange={handleDateRangeChange}
            />

            <ConfirmationDialog
                open={isBulkDeleteDialogOpen}
                onOpenChange={setIsBulkDeleteDialogOpen}
                title="Delete Selected Products"
                description="Are you sure you want to delete the selected products?"
                onConfirm={handleConfirmBulkDelete}
                confirmText="Delete"
            />

            <div className="px-6 py-4 border-b border-gray-200 bg-white">
                <ProductFilter
                    searchQuery={globalFilter}
                    setSearchQuery={handleSearchQueryChange}
                    onFiltersChange={handleProductFiltersChange}
                >
                    <Link href="/products/create">
                        <Button className="h-10 gap-1.5 bg-crm-primary-normal text-white px-4 py-2 text-sm rounded-lg shadow hover:bg-crm-primary-dark-hover transition-colors">
                            <Plus className="h-4 w-4" />
                            New Product
                        </Button>
                    </Link>
                </ProductFilter>
            </div>

            <div className="flex flex-col h-full px-6 py-4">

                <div className="rounded-xl border border-[#E4E7EC] bg-white shadow-sm overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>
                                    <Checkbox
                                        checked={allFilteredSelected ? true : (someFilteredSelected ? 'indeterminate' : false)}
                                        onCheckedChange={toggleSelectAll}
                                        aria-label="Select all products"
                                    />
                                </TableHead>
                                <TableHead sortable sortDirection={getSortDir('name')} onSort={() => handleSort('name')}>Name</TableHead>
                                <TableHead sortable sortDirection={getSortDir('sync')} onSort={() => handleSort('sync')}>Sync</TableHead>
                                <TableHead sortable sortDirection={getSortDir('partner_name')} onSort={() => handleSort('partner_name')}>Associate Partner</TableHead>
                                <TableHead sortable sortDirection={getSortDir('product_type')} onSort={() => handleSort('product_type')}>Product Type</TableHead>
                                <TableHead sortable sortDirection={getSortDir('enrolled')} onSort={() => handleSort('enrolled')}>Enrolled</TableHead>
                                <TableHead sortable sortDirection={getSortDir('in_progress')} onSort={() => handleSort('in_progress')}>In Progress</TableHead>
                                <TableHead>Branches</TableHead>
                                <TableHead className="w-12 text-center">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pagedProducts.length ? (
                                pagedProducts.map((product) => (
                                    <TableRow key={product.product_id} className="hover:bg-gray-50">
                                        <TableCell>
                                            <Checkbox
                                                checked={selectedIdSet.has(product.product_id)}
                                                onCheckedChange={(checked) => toggleProductSelection(product.product_id, checked as boolean)}
                                                aria-label={`Select product ${product.name}`}
                                            />
                                        </TableCell>
                                        <TableCell className="font-medium">{product.name}</TableCell>
                                        <TableCell>{product.sync}</TableCell>
                                        <TableCell>
                                            {product.partner?.partner_name ?? product.partner_id ?? '—'}
                                        </TableCell>
                                        <TableCell>
                                            {product.product_type?.type ?? 'N/A'}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {product.enrolled ?? '—'}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {product.in_progress ?? '—'}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-1 flex-wrap max-w-[220px]">
                                                {(product.branches ?? []).length === 0 && (
                                                    <span className="text-xs text-gray-400">No branches</span>
                                                )}
                                                {(product.branches ?? []).slice(0, 2).map((branch) => (
                                                    <span
                                                        key={branch.partner_branch_id}
                                                        className="inline-flex items-center px-2 py-0.5 rounded border border-gray-200 bg-white text-xs text-gray-600 whitespace-nowrap"
                                                    >
                                                        {branch.branch_name}
                                                    </span>
                                                ))}
                                                {(product.branches ?? []).length > 2 && (
                                                    <span className="text-xs text-gray-400 self-center">
                                                        +{(product.branches ?? []).length - 2}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-48">
                                                    <DropdownMenuItem onClick={() => console.log('View product:', product.product_id)}>
                                                        <Eye className="h-4 w-4 mr-2" /> Detail
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/products/${product.product_id}/edit`} className="flex items-center">
                                                            <Edit className="h-4 w-4 mr-2" /> Edit
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={() => handleDeleteProduct(product)}
                                                        className="text-red-600 focus:bg-red-50 focus:text-red-600"
                                                    >
                                                        <Trash2 className="h-4 w-4 mr-2" /> Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={9} className="h-24 text-center text-gray-500">
                                        No products found.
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
                        onItemsPerPageChange={handleItemsPerPageChange}
                    />
                </div>
            </div>
        </>
    );
}

export default function Index() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <ProductsContent />
        </AppLayout>
    );
}
