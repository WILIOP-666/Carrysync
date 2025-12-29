import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Calendar,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Edit,
    Filter,
    MoreHorizontal,
    MoreVertical,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';

interface Application {
    id: string;
    workflow: string;
    product: string;
    partner: string;
    partnerSubtext: string;
    salesForecast: string;
    status: 'In Progress' | 'At halt' | 'Discontinued' | 'Completed';
    startedDate: string;
    lastUpdated?: string;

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

const getStatusColor = (status: Application['status']) => {
    switch (status) {
        case 'In Progress':
            return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
        case 'At halt':
            return 'bg-amber-50 text-amber-700 border border-amber-200';
        case 'Discontinued':
            return 'bg-rose-50 text-rose-700 border border-rose-200';
        case 'Completed':
            return 'bg-blue-50 text-blue-700 border border-blue-200';
    }
};

export default function ApplicationsTable({
    applications = [],
    onAddApplication,
    onEditApplication,
    onDeleteApplication,
    onViewApplication,
}: ApplicationsTableProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;
    const totalPages = Math.ceil(applications.length / itemsPerPage);

    const paginatedData = applications.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage,
    );

    const getPageNumbers = () => {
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

    const handleApplicationClick = (app: Application) => {
        // Call the parent's view handler if provided
        if (onViewApplication) {
            onViewApplication(app);
        }
    };

    return (
        <>
            {/* Header Section */}
            <div className="border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2">
                        <h1 className="text-sm font-medium text-gray-700">
                            Applications ({applications.length})
                        </h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50">
                            Branch: Kathmandu
                            <ChevronDown className="h-3 w-3" />
                        </button>
                        <button className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50">
                            <Calendar className="h-3 w-3" />
                            Date
                            <ChevronDown className="h-3 w-3" />
                        </button>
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
                        <input
                            type="text"
                            placeholder="Search Particular"
                            className="h-8 w-full rounded-lg border border-gray-300 pr-2.5 pl-8 text-xs focus:border-transparent focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                    </div>
                    <button className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50">
                        <Filter className="h-3 w-3" />
                        Saved Filters
                    </button>
                    <button className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50">
                        <Filter className="h-3 w-3" />
                        Add New Filters
                        <ChevronDown className="h-3 w-3" />
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="bg-gray-50 px-4 py-4">
                {/* New Application Button */}
                <div className="mb-3">
                    <button
                        onClick={onAddApplication}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        New Application
                    </button>
                </div>

                {/* Table */}
                <div className="w-full overflow-hidden">
                    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
                        <table className="w-full min-w-[980px] text-xs">
                            <thead>
                                <tr className="border-b border-gray-200 bg-gray-50">
                                    <th
                                        style={{ width: '40px' }}
                                        className="px-3 py-2.5 text-left font-medium text-gray-600"
                                    >
                                        <input
                                            type="checkbox"
                                            className="h-3.5 w-3.5 rounded border-gray-300"
                                        />
                                    </th>
                                    <th
                                        style={{ width: '180px' }}
                                        className="px-3 py-2.5 text-left font-medium text-gray-600"
                                    >
                                        Application Name
                                    </th>
                                    <th
                                        style={{ width: '160px' }}
                                        className="px-3 py-2.5 text-left font-medium text-gray-600"
                                    >
                                        Partner
                                    </th>
                                    <th
                                        style={{ width: '110px' }}
                                        className="px-3 py-2.5 text-left font-medium text-gray-600"
                                    >
                                        Workflow
                                    </th>
                                    <th
                                        style={{ width: '100px' }}
                                        className="px-3 py-2.5 text-left font-medium text-gray-600"
                                    >
                                        Sales Forecast
                                    </th>
                                    <th
                                        style={{ width: '120px' }}
                                        className="px-3 py-2.5 text-left font-medium text-gray-600"
                                    >
                                        Status
                                    </th>
                                    <th
                                        style={{ width: '100px' }}
                                        className="px-3 py-2.5 text-left font-medium text-gray-600"
                                    >
                                        Started Date
                                    </th>
                                    <th
                                        style={{ width: '100px' }}
                                        className="px-3 py-2.5 text-left font-medium text-gray-600"
                                    >
                                        Last Updated
                                    </th>
                                    <th
                                        style={{ width: '70px' }}
                                        className="px-3 py-2.5 text-left font-medium text-gray-600"
                                    >
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedData.length > 0 ? (
                                    paginatedData.map((app) => (
                                        <tr
                                            key={app.id}
                                            className="border-b border-gray-200 transition-colors hover:bg-gray-50"
                                        >
                                            <td className="px-3 py-2.5">
                                                <input
                                                    type="checkbox"
                                                    className="h-3.5 w-3.5 rounded border-gray-300"
                                                />
                                            </td>
                                            <td className="px-3 py-2.5">
                                                <button
                                                    onClick={() =>
                                                        handleApplicationClick(
                                                            app,
                                                        )
                                                    }
                                                    className="text-left text-xs text-gray-900 hover:text-indigo-600 hover:underline"
                                                >
                                                    {app.product}
                                                </button>
                                            </td>
                                            <td className="px-3 py-2.5">
                                                <div className="text-xs font-medium text-gray-900">
                                                    {app.partner}
                                                </div>
                                                <div className="text-[10px] text-gray-500">
                                                    {app.partnerSubtext}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2.5">
                                                <div className="text-xs font-medium text-gray-900">
                                                    {app.workflow}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2.5">
                                                <div className="text-xs text-gray-900">
                                                    {app.salesForecast}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2.5">
                                                <button
                                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${getStatusColor(
                                                        app.status,
                                                    )}`}
                                                >
                                                    {app.status}
                                                    <ChevronDown className="h-2.5 w-2.5" />
                                                </button>
                                            </td>
                                            <td className="px-3 py-2.5">
                                                <div className="text-xs text-gray-900">
                                                    {app.startedDate}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2.5">
                                                <div className="text-xs text-gray-900">
                                                    {app.lastUpdated ||
                                                        app.startedDate}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2.5 text-center">
                                                {onEditApplication ? (
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger
                                                            asChild
                                                        >
                                                            <button className="rounded p-1 transition-colors hover:bg-gray-100">
                                                                <MoreVertical className="h-4 w-4 text-gray-400" />
                                                            </button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem
                                                                onClick={() =>
                                                                    onEditApplication(
                                                                        app,
                                                                    )
                                                                }
                                                                className="cursor-pointer"
                                                            >
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit
                                                            </DropdownMenuItem>
                                                            {onDeleteApplication && (
                                                                <DropdownMenuItem
                                                                    onClick={() =>
                                                                        onDeleteApplication(
                                                                            app.id,
                                                                        )
                                                                    }
                                                                    className="cursor-pointer text-red-600 focus:text-red-600"
                                                                >
                                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            )}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                ) : (
                                                    <button className="rounded p-1 transition-colors hover:bg-gray-100">
                                                        <MoreVertical className="h-4 w-4 text-gray-400" />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={9}
                                            className="h-24 px-3 py-2.5 text-center text-gray-500"
                                        >
                                            No applications found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <button
                            onClick={() =>
                                setCurrentPage((prev) => Math.max(1, prev - 1))
                            }
                            disabled={currentPage === 1}
                            className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                        >
                            <ChevronLeft className="h-3.5 w-3.5" />
                            Previous
                        </button>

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
                                            setCurrentPage(pageNum as number)
                                        }
                                        className={`h-8 w-8 rounded-lg text-xs font-medium transition-colors ${
                                            currentPage === pageNum
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                                        }`}
                                    >
                                        {pageNum}
                                    </button>
                                ),
                            )}
                        </div>

                        <button
                            onClick={() =>
                                setCurrentPage((prev) =>
                                    Math.min(totalPages, prev + 1),
                                )
                            }
                            disabled={currentPage === totalPages}
                            className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                        >
                            Next
                            <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}
