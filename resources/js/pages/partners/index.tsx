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
import { Head, Link } from '@inertiajs/react';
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
import { useState } from 'react';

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
    const [sorting, setSorting] = useState<SortingState>([]);
    const [globalFilter, setGlobalFilter] = useState('');
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        {},
    );

    const columns: ColumnDef<Partner>[] = [
        {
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
            size: 40,
        },
        {
            accessorKey: 'partner_name',
            header: 'Name',
            cell: ({ row }) => (
                <div className="font-medium text-gray-900">
                    {row.getValue('partner_name')}
                </div>
            ),
            size: 150,
        },
        {
            accessorKey: 'email',
            header: 'Email Id',
            cell: ({ row }) => (
                <a
                    href={`mailto:${row.getValue('email')}`}
                    className="text-sm text-blue-600 hover:underline"
                >
                    {row.getValue('email')}
                </a>
            ),
            size: 180,
        },
        {
            accessorKey: 'sync',
            header: 'Sync',
            cell: ({ row }) => (
                <span className="text-xs text-gray-700">
                    {row.getValue('sync')}
                </span>
            ),
            size: 100,
        },
        {
            accessorKey: 'workflows',
            header: 'Workflow',
            cell: ({ row }) => {
                const workflows = row.original.workflows;
                return (
                    <div className="flex max-w-[200px] flex-wrap gap-1">
                        {workflows?.map((workflow) => (
                            <span
                                key={workflow.workflow_id}
                                className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2 py-0.5 text-[10px] whitespace-nowrap"
                            >
                                {workflow.workflow_name}
                                <button className="flex-shrink-0 text-gray-400 hover:text-gray-600">
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                );
            },
            enableSorting: false,
            size: 200,
        },
        {
            accessorKey: 'partner_type',
            header: 'Partner Type',
            cell: ({ row }) => (
                <span className="text-xs text-gray-700">
                    {row.getValue('partner_type')}
                </span>
            ),
            size: 110,
        },
        {
            accessorKey: 'city',
            header: 'City',
            cell: ({ row }) => (
                <div>
                    <div className="text-xs font-medium text-gray-900">
                        {row.getValue('city')}
                    </div>
                    <div className="text-[10px] text-gray-500">
                        {row.original.country}
                    </div>
                </div>
            ),
            size: 100,
        },
        {
            accessorKey: 'products',
            header: 'Products',
            cell: ({ row }) => (
                <div className="text-center text-xs text-gray-700">
                    {row.getValue('products')}
                </div>
            ),
            size: 70,
        },
        {
            accessorKey: 'enrolled',
            header: 'Enrolled',
            cell: ({ row }) => (
                <div className="text-center text-xs text-gray-700">
                    {row.getValue('enrolled')}
                </div>
            ),
            size: 70,
        },
        {
            accessorKey: 'in_progress',
            header: 'In Progress',
            cell: ({ row }) => (
                <div className="text-center text-xs text-gray-700">
                    {row.getValue('in_progress')}
                </div>
            ),
            size: 80,
        },
        {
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
                            <PopoverContent className="w-48 p-2" align="end">
                                <div className="flex flex-col gap-1">
                                    <Link
                                        href={`/partners/${row.original.partner_id}/detail`}
                                    >
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="w-full justify-start gap-2 text-sm"
                                        >
                                            <Eye className="h-4 w-4" />
                                            Detail
                                        </Button>
                                    </Link>
                                    <Link
                                        href={`/partners/${row.original.partner_id}/edit`}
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

                                    <DeletePartnerButton
                                        partnerId={row.original.partner_id}
                                        partnerName={row.original.partner_name}
                                        onSuccess={() => {
                                            setIsOpen(false);
                                        }}
                                    />

                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="justify-start gap-2 text-sm"
                                        onClick={() => {
                                            console.log(
                                                'Send email to:',
                                                row.original.email,
                                            );
                                            setIsOpen(false);
                                        }}
                                    >
                                        <Mail className="h-4 w-4" />
                                        Send Email
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="justify-start gap-2 text-sm"
                                        onClick={() => {
                                            console.log(
                                                'Send SMS to partner:',
                                                row.original.partner_id,
                                            );
                                            setIsOpen(false);
                                        }}
                                    >
                                        <MessageSquare className="h-4 w-4" />
                                        Send SMS
                                    </Button>
                                </div>
                            </PopoverContent>
                        </Popover>
                    </div>
                );
            },
            enableSorting: false,
            size: 70,
        },
    ];

    const table = useReactTable({
        data: partnersData,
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
            <Head title="Partners" />

            {/* Header Section */}
            <div className="border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2">
                        <img src="../../Assets/buildings-2.svg" alt="" />
                        <h1 className="text-sm font-medium text-gray-700">
                            Partners
                        </h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1.5 border-gray-300 text-xs text-gray-700"
                        >
                            Branch: Kathmandu
                            <ChevronDown className="h-3 w-3" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1.5 border-gray-300 text-xs text-gray-700"
                        >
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
            <div className="border-b border-gray-200 bg-white">
                <div className="flex items-center gap-2 px-4 py-3">
                    <div className="relative max-w-xs flex-1">
                        <Search className="absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                        <Input
                            placeholder="Search Particular"
                            value={globalFilter ?? ''}
                            onChange={(e) => setGlobalFilter(e.target.value)}
                            className="h-8 border-gray-300 pl-8 text-xs"
                        />
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 border-gray-300 text-xs text-gray-700"
                    >
                        <Filter className="h-3 w-3" />
                        Saved Filters
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 border-gray-300 text-xs text-gray-700"
                    >
                        <Filter className="h-3 w-3" />
                        Add New Filters
                        <ChevronDown className="h-3 w-3" />
                    </Button>
                </div>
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

                {/* Table Container */}
                <div className="w-full overflow-hidden">
                    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
                        <table className="w-full text-xs">
                            <thead>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <tr
                                        key={headerGroup.id}
                                        className="border-b border-gray-200 bg-gray-50"
                                    >
                                        {headerGroup.headers.map((header) => (
                                            <th
                                                key={header.id}
                                                style={{
                                                    width: header.column
                                                        .columnDef.size
                                                        ? `${header.column.columnDef.size}px`
                                                        : 'auto',
                                                    minWidth: header.column
                                                        .columnDef.size
                                                        ? `${header.column.columnDef.size}px`
                                                        : 'auto',
                                                }}
                                                className="px-3 py-2.5 text-left font-medium text-gray-600"
                                            >
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                          header.column
                                                              .columnDef.header,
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
                                            {row
                                                .getVisibleCells()
                                                .map((cell) => (
                                                    <td
                                                        key={cell.id}
                                                        style={{
                                                            width: cell.column
                                                                .columnDef.size
                                                                ? `${cell.column.columnDef.size}px`
                                                                : 'auto',
                                                            maxWidth: cell
                                                                .column
                                                                .columnDef.size
                                                                ? `${cell.column.columnDef.size}px`
                                                                : 'auto',
                                                        }}
                                                        className="px-3 py-2.5"
                                                    >
                                                        {flexRender(
                                                            cell.column
                                                                .columnDef.cell,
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
                                            className="h-24 px-3 py-2.5 text-center text-gray-500"
                                        >
                                            No partners found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                <div className="mt-4 flex flex-col gap-3 border-t border-gray-200 pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                        className="h-8 w-full gap-1.5 text-xs sm:w-auto"
                    >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Previous
                    </Button>

                    <div className="flex flex-wrap justify-center gap-1">
                        {getPageNumbers().map((pageNum, idx) =>
                            pageNum === '...' ? (
                                <span
                                    key={`ellipsis-${idx}`}
                                    className="flex items-center px-1 text-xs text-gray-500"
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
                                    className={`h-8 w-8 rounded-lg text-xs font-medium ${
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
                        className="h-8 w-full gap-1.5 text-xs sm:w-auto"
                    >
                        Next
                        <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                </div>
            </div>
        </AppLayout>
    );
}
