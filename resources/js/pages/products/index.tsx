import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import AppLayout from '@/layouts/app-layout';
import products from '@/routes/products';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    createColumnHelper,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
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
    MoreHorizontal,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type ProductType = {
    product_type_id: number;
    type: string;
};

type Branch = {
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
    enrolled: number;
    in_progress: number;
    branches?: Branch[];
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Products',
        href: products.index().url,
    },
];

export default function Index({
    productsData = [],
}: {
    productsData: Product[];
}) {
    const [data, setData] = useState<Product[]>(productsData);
    const [sorting, setSorting] = useState<SortingState>([]);
    const [globalFilter, setGlobalFilter] = useState('');
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        {},
    );

    useEffect(() => {
        setData(productsData);
    }, [productsData]);

    const columnHelper = createColumnHelper<Product>();

    const columns = useMemo(
        () => [
            columnHelper.display({
                id: 'select',
                header: ({ table }) => (
                    <Checkbox
                        checked={table.getIsAllPageRowsSelected()}
                        onCheckedChange={(value) =>
                            table.toggleAllPageRowsSelected(!!value)
                        }
                        aria-label="Select all"
                    />
                ),
                cell: ({ row }) => (
                    <Checkbox
                        checked={row.getIsSelected()}
                        onCheckedChange={(value) => row.toggleSelected(!!value)}
                        aria-label="Select row"
                    />
                ),
                enableSorting: false,
                enableHiding: false,
            }),

            columnHelper.accessor('product_id', {
                header: 'ID',
                cell: (info) => (
                    <div className="font-medium text-gray-900">
                        {info.getValue()}
                    </div>
                ),
            }),

            columnHelper.accessor('name', {
                header: 'Name',
                cell: (info) => (
                    <div className="font-medium text-gray-900">
                        {info.getValue()}
                    </div>
                ),
            }),

            columnHelper.accessor('sync', {
                header: 'Sync',
                cell: (info) => (
                    <span className="text-gray-700">{info.getValue()}</span>
                ),
            }),

            columnHelper.accessor(
                (row) => row.partner?.partner_name || row.partner_id,
                {
                    id: 'partner_name',
                    header: 'Associate Partner',
                    cell: (info) => (
                        <span className="text-gray-700">{info.getValue()}</span>
                    ),
                },
            ),

            columnHelper.accessor((row) => row.product_type?.type, {
                id: 'product_type',
                header: 'Product Type',
                cell: (info) => (
                    <span className="text-gray-700">
                        {info.getValue() || 'N/A'}
                    </span>
                ),
            }),

            columnHelper.accessor('enrolled', {
                header: 'Enrolled',
                cell: (info) => (
                    <div className="text-center text-gray-700">
                        {info.getValue()}
                    </div>
                ),
            }),

            columnHelper.accessor('in_progress', {
                header: 'In Progress',
                cell: (info) => (
                    <div className="text-center text-gray-700">
                        {info.getValue()}
                    </div>
                ),
            }),

            columnHelper.accessor('branches', {
                header: 'Branches',
                cell: ({ row }) => {
                    const branches = row.original.branches || [];
                    return (
                        <div className="flex flex-wrap gap-1">
                            {branches.length > 0 ? (
                                branches.map((branch) => (
                                    <span
                                        key={branch.partner_branch_id}
                                        className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2 py-1 text-xs whitespace-nowrap"
                                    >
                                        {branch.branch_name}
                                    </span>
                                ))
                            ) : (
                                <span className="text-xs text-gray-400">
                                    No branches
                                </span>
                            )}
                        </div>
                    );
                },
                enableSorting: false,
            }),

            columnHelper.display({
                id: 'actions',
                header: 'Actions',
                cell: ({ row }) => {
                    const [isOpen, setIsOpen] = useState(false);

                    return (
                        <div className="flex justify-center">
                            <Popover open={isOpen} onOpenChange={setIsOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 w-8 p-0"
                                    >
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent
                                    className="w-48 p-2"
                                    align="end"
                                >
                                    <div className="flex flex-col gap-1">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="w-full justify-start gap-2 text-sm"
                                            onClick={() => {
                                                console.log(
                                                    'View product:',
                                                    row.original.product_id,
                                                );
                                                setIsOpen(false);
                                            }}
                                        >
                                            <Eye className="h-4 w-4" />
                                            Detail
                                        </Button>
                                        <Link
                                            href={`/products/${row.original.product_id}/edit`}
                                        >
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="w-full justify-start gap-2 text-sm"
                                            >
                                                <Edit className="h-4 w-4" />
                                                Edit
                                            </Button>
                                        </Link>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="w-full justify-start gap-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-700"
                                            onClick={() => {
                                                if (
                                                    confirm(
                                                        `Are you sure you want to delete product: ${row.original.name}?`,
                                                    )
                                                ) {
                                                    router.delete(
                                                        `/products/${row.original.product_id}`,
                                                        {
                                                            preserveScroll: true,
                                                            onSuccess: () => {
                                                                console.log(
                                                                    'Product deleted successfully',
                                                                );
                                                            },
                                                            onError: (
                                                                errors,
                                                            ) => {
                                                                console.error(
                                                                    'Failed to delete:',
                                                                    errors,
                                                                );
                                                                alert(
                                                                    'Failed to delete product',
                                                                );
                                                            },
                                                        },
                                                    );
                                                    setIsOpen(false);
                                                }
                                            }}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            Delete
                                        </Button>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        </div>
                    );
                },
                enableSorting: false,
            }),
        ],
        [data],
    );

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onSortingChange: setSorting,
        onRowSelectionChange: setRowSelection,
        onColumnVisibilityChange: setColumnVisibility,
        onGlobalFilterChange: setGlobalFilter,
        state: {
            sorting,
            rowSelection,
            columnVisibility,
            globalFilter,
        },
        initialState: {
            pagination: {
                pageSize: 6,
            },
        },
    });

    const getPageNumbers = () => {
        const totalPages = table.getPageCount();
        const pages: (number | string)[] = [];

        if (totalPages <= 5) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            for (let i = 1; i <= Math.min(5, totalPages); i++) {
                pages.push(i);
            }
            if (totalPages > 5) {
                pages.push('...');
                pages.push(totalPages);
            }
        }

        return pages;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />

            {/* Header Section */}
            <div className="border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between px-6 py-3">
                    <div className="flex items-center gap-2">
                        <h1 className="text-base font-medium text-gray-700">
                            Products
                        </h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-9 gap-2 border-gray-300 text-gray-700"
                        >
                            Branch: Kathmandu
                            <ChevronDown className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-9 gap-2 border-gray-300 text-gray-700"
                        >
                            <Calendar className="h-4 w-4" />
                            Date
                            <ChevronDown className="h-4 w-4" />
                        </Button>
                        <button className="text-gray-400 hover:text-gray-600">
                            <MoreHorizontal className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Filters Section */}
            <div className="border-b border-gray-200 bg-white">
                <div className="flex items-center gap-3 px-6 py-4">
                    <div className="relative max-w-xs flex-1">
                        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                            placeholder="Search Products"
                            value={globalFilter ?? ''}
                            onChange={(e) => setGlobalFilter(e.target.value)}
                            className="h-9 border-gray-300 pl-9 text-sm"
                        />
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-9 gap-2 border-gray-300 text-gray-700"
                    >
                        <Filter className="h-4 w-4" />
                        Saved Filters
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-9 gap-2 border-gray-300 text-gray-700"
                    >
                        <Filter className="h-4 w-4" />
                        Add New Filters
                        <ChevronDown className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Main Content */}
            <div className="bg-gray-50 px-6 py-6">
                {/* New Product Button */}
                <div className="mb-4">
                    <Link href="/products/create">
                        <Button className="h-9 gap-2 bg-primary text-sm text-white hover:bg-primary/90">
                            <Plus className="h-4 w-4" />
                            New Products
                        </Button>
                    </Link>
                </div>

                {/* Table */}
                <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
                    <table className="w-full text-xs md:text-sm">
                        <thead>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr
                                    key={headerGroup.id}
                                    className="border-b border-gray-200 bg-white"
                                >
                                    {headerGroup.headers.map((header) => (
                                        <th
                                            key={header.id}
                                            className="px-3 py-3 text-left font-medium whitespace-nowrap text-gray-600 md:px-6"
                                        >
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                      header.column.columnDef
                                                          .header,
                                                      header.getContext(),
                                                  )}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody>
                            {table.getRowModel().rows?.length ? (
                                table.getRowModel().rows.map((row) => (
                                    <tr
                                        key={row.id}
                                        className="border-b border-gray-200 hover:bg-gray-50"
                                    >
                                        {row.getVisibleCells().map((cell) => (
                                            <td
                                                key={cell.id}
                                                className="px-3 py-3 whitespace-nowrap md:px-6"
                                            >
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext(),
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={columns.length}
                                        className="h-24 px-3 py-3 text-center text-gray-500 md:px-6"
                                    >
                                        No products found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="mt-6 flex flex-col gap-4 border-t border-gray-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                        className="h-9 w-full gap-2 text-sm sm:w-auto"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                    </Button>

                    <div className="flex flex-wrap justify-center gap-1">
                        {getPageNumbers().map((pageNum, idx) =>
                            pageNum === '...' ? (
                                <span
                                    key={`ellipsis-${idx}`}
                                    className="flex items-center px-1 text-gray-500"
                                >
                                    ...
                                </span>
                            ) : (
                                <button
                                    key={pageNum}
                                    onClick={() =>
                                        table.setPageIndex(
                                            (pageNum as number) - 1,
                                        )
                                    }
                                    className={`h-10 w-10 rounded-lg text-sm font-medium ${
                                        table.getState().pagination
                                            .pageIndex ===
                                        (pageNum as number) - 1
                                            ? 'bg-primary text-white'
                                            : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                                    }`}
                                >
                                    {pageNum}
                                </button>
                            ),
                        )}
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                        className="h-9 w-full gap-2 text-sm sm:w-auto"
                    >
                        Next
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </AppLayout>
    );
}
