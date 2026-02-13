import { IconAssets } from "@/components/icon-assets";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Mail, RefreshCw } from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface User {
    id: number;
    avatar: string;
    name: string;
    email: string;
    title: string;
    roles: { label: string; color: string }[];
    branch: { label: string; color: string };
    status: { label: string; color: string };
}

interface UserTableProps {
    users: User[];
    badgeStyles: Record<string, string>;
    sortConfig: { key: string; direction: 'asc' | 'desc' } | null;
    onSort: (key: string) => void;
    roles?: any[];
    branches?: any[];
    statusOptions?: string[];
    onUpdateUser?: (id: number, field: string, value: string) => void;
    onResendInvitation?: (id: number) => void;
    newUserId?: number;
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

const getInitials = (name: string) => {
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
};

const getAvatarColor = (name: string) => {
    const colors = [
        'bg-red-500', 'bg-orange-500', 'bg-amber-500',
        'bg-green-500', 'bg-emerald-500', 'bg-teal-500',
        'bg-cyan-500', 'bg-sky-500', 'bg-blue-500',
        'bg-indigo-500', 'bg-violet-500', 'bg-purple-500',
        'bg-fuchsia-500', 'bg-pink-500', 'bg-rose-500'
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
};

export default function UserTable({
    users,
    badgeStyles,
    sortConfig,
    onSort,
    roles = [],
    branches = [],
    statusOptions = [],
    onUpdateUser,
    onResendInvitation,
    newUserId,
    currentPage,
    totalPages,
    onPageChange
}: UserTableProps) {
    const columns = [
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'title', label: 'Title' },
        { key: 'role', label: 'Role' },
        { key: 'branch', label: 'Branch' },
        { key: 'status', label: 'Status' },
        { key: 'actions', label: 'Actions', sortable: false },
    ];

    return (
        <div className="rounded-xl border border-gray-200 overflow-hidden max-w-full">
            <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    className={`text-left px-4 py-3 font-medium text-gray-600 whitespace-nowrap ${col.sortable !== false ? 'cursor-pointer hover:bg-gray-100 select-none' : ''}`}
                                    onClick={() => col.sortable !== false && onSort(col.key)}
                                >
                                    <div className="flex items-center gap-2 select-none">
                                        {col.label}
                                        {col.sortable !== false && (
                                            <div className="flex flex-col">
                                                {sortConfig?.key === col.key ? (
                                                    <img
                                                        src={sortConfig.direction === 'asc' ? '/Assets/sort-arrow-up.svg' : '/Assets/sort-arrow-down.svg'}
                                                        alt="Sort"
                                                        className="w-5 h-5 block"
                                                    />
                                                ) : (
                                                    <img
                                                        src="/Assets/sort-arrow-neutral.svg"
                                                        alt="Sort"
                                                        className="w-5 h-5 opacity-70 group-hover:opacity-100 block"
                                                    />
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {users.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-4 py-12 text-center text-gray-500 align-middle">
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <div className="bg-gray-50 p-3 rounded-full">
                                            <IconAssets name="search" className="w-6 h-6 text-gray-400 opacity-50" />
                                        </div>
                                        <span className="font-medium text-gray-700">No users found</span>
                                        <p className="text-sm text-gray-500">
                                            Try adjusting your search or invite a new user.
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            <>
                                {users.map((user, index) => (
                                    <tr
                                        key={index}
                                        className={`hover:bg-gray-50 border-b border-gray-200 transition-colors duration-1000 ${user.id === newUserId ? 'bg-green-50' : ''}`}
                                    >
                                        <td className="px-4 py-3 flex items-center gap-2">
                                            {user.avatar ? (
                                                <img
                                                    src={user.avatar}
                                                    className="w-8 h-8 rounded-full object-cover"
                                                    alt={user.name}
                                                />
                                            ) : (
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${getAvatarColor(user.name)}`}>
                                                    {getInitials(user.name)}
                                                </div>
                                            )}
                                            {user.name}
                                        </td>

                                        <td className="px-4 py-3 text-blue-600">
                                            {user.email}
                                        </td>

                                        <td className="px-4 py-3">{user.title}</td>

                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1">
                                                {/* Primary Role with Dropdown */}
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger className="outline-none">
                                                        <span
                                                            className={`px-3 py-1 rounded-full text-xs ${badgeStyles[user.roles[0]?.color] || "bg-gray-100 text-gray-700"} flex items-center gap-1 cursor-pointer hover:opacity-80`}
                                                        >
                                                            {user.roles[0]?.label || 'No Role'}
                                                            <ChevronDown className="w-3 h-3 opacity-50" />
                                                        </span>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="start">
                                                        {roles.map((role) => (
                                                            <DropdownMenuItem
                                                                key={role.id || role.role_name}
                                                                onClick={() => onUpdateUser?.(user.id, 'role', role.role_name)}
                                                                className="focus:bg-transparent" // Remove default hover bg to let badge shine
                                                            >
                                                                <span className={`px-3 py-1 rounded-full text-xs ${badgeStyles[role.color] || "bg-gray-100 text-gray-700"} w-full text-center block`}>
                                                                    {role.role_name}
                                                                </span>
                                                            </DropdownMenuItem>
                                                        ))}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>

                                                {/* Secondary Roles (Static for now) */}
                                                {user.roles.slice(1).map((role, rIndex) => (
                                                    <span
                                                        key={rIndex}
                                                        className={`px-3 py-1 rounded-full text-xs ${badgeStyles[role.color] || "bg-gray-100 text-gray-700"}`}
                                                    >
                                                        {role.label}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>

                                        <td className="px-4 py-3">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger className="outline-none">
                                                    <span
                                                        className={`px-3 py-1 rounded-full text-xs ${badgeStyles[user.branch.color] || "bg-gray-100 text-gray-700"} flex items-center gap-1 cursor-pointer hover:opacity-80 w-fit`}
                                                    >
                                                        {user.branch.label}
                                                        <ChevronDown className="w-3 h-3 opacity-50" />
                                                    </span>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="start" className="max-h-60 overflow-y-auto">
                                                    {branches.map((branch) => (
                                                        <DropdownMenuItem
                                                            key={branch.id || branch.office_name}
                                                            onClick={() => onUpdateUser?.(user.id, 'branch', branch.office_name)}
                                                            className="focus:bg-transparent"
                                                        >
                                                            <span className={`px-3 py-1 rounded-full text-xs ${badgeStyles[branch.color] || "bg-gray-100 text-gray-700"} w-full text-center block`}>
                                                                {branch.office_name}
                                                            </span>
                                                        </DropdownMenuItem>
                                                    ))}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </td>

                                        <td className="px-4 py-3">
                                            {user.status.label === 'Pending' || user.status.label === 'Expired' ? (
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs ${badgeStyles[user.status.color] || "bg-gray-100 text-gray-700"} flex items-center gap-1 w-fit cursor-not-allowed`}
                                                >
                                                    {user.status.label}
                                                </span>
                                            ) : (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger className="outline-none">
                                                        <span
                                                            className={`px-3 py-1 rounded-full text-xs ${badgeStyles[user.status.color] || "bg-gray-100 text-gray-700"} flex items-center gap-1 cursor-pointer hover:opacity-80 w-fit`}
                                                        >
                                                            {user.status.label}
                                                            <ChevronDown className="w-3 h-3 opacity-50" />
                                                        </span>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="start">
                                                        {statusOptions.map((status) => {
                                                            // Map status to color
                                                            const colorMap: Record<string, string> = {
                                                                'Active': 'green',
                                                                'Pending': 'orange',
                                                                'Inactive': 'red',
                                                                'Expired': 'red'
                                                            };
                                                            const color = colorMap[status] || 'gray';

                                                            return (
                                                                <DropdownMenuItem
                                                                    key={status}
                                                                    onClick={() => onUpdateUser?.(user.id, 'status', status)}
                                                                    className="focus:bg-transparent"
                                                                >
                                                                    <span className={`px-3 py-1 rounded-full text-xs ${badgeStyles[color] || "bg-gray-100 text-gray-700"} w-full text-center block`}>
                                                                        {status}
                                                                    </span>
                                                                </DropdownMenuItem>
                                                            );
                                                        })}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )}
                                        </td>

                                        <td className="px-4 py-3 text-center">
                                            {user.status.label === 'Pending' ? (
                                                <TooltipProvider>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <button
                                                                onClick={() => onResendInvitation?.(user.id)}
                                                                className="group flex items-center justify-center w-8 h-8 mx-auto rounded-md hover:bg-orange-50 transition-colors text-gray-500 hover:text-orange-600"
                                                            >
                                                                <Mail className="w-5 h-5" />
                                                            </button>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Resend Invitation</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            ) : user.status.label === 'Expired' ? (
                                                <TooltipProvider>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <button
                                                                onClick={() => {
                                                                    console.log("Button 'Mail' clicked for user:", user.id); // DEBUG LOG
                                                                    onResendInvitation?.(user.id)
                                                                }}
                                                                className="group flex items-center justify-center w-8 h-8 mx-auto rounded-md hover:bg-red-50 transition-colors text-red-500 hover:text-red-700"
                                                            >
                                                                <Mail className="w-5 h-5" />
                                                            </button>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Resend Invitation (New Link)</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            ) : (
                                                <button className="group flex items-center justify-center w-8 h-8 mx-auto rounded-md hover:bg-blue-50 transition-colors">
                                                    <IconAssets
                                                        name="Edit"
                                                        className="w-5 h-5 opacity-70 group-hover:opacity-100 group-hover:brightness-0 group-hover:saturate-100 group-hover:invert-27 group-hover:sepia-51 group-hover:saturate-2878 group-hover:hue-rotate-206 group-hover:brightness-104 group-hover:contrast-97 cursor-pointer"
                                                    />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {/* Empty Row Padding */}
                                {Array.from({ length: Math.max(0, 8 - users.length) }).map((_, index) => (
                                    <tr key={`empty-${index}`} className="border-b border-gray-100 h-[53px]">
                                        <td colSpan={7} className="px-4 py-3 text-center text-gray-400">
                                            {/* Empty content to maintain height */}
                                        </td>
                                    </tr>
                                ))}
                            </>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Footer */}
            {totalPages > 1 && (
                <div className="flex justify-between items-center border-t px-4 py-3 text-sm text-gray-600 bg-white rounded-b-lg">
                    {/* Previous Button */}
                    <button
                        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        Previous
                    </button>

                    {/* Page Numbers */}
                    <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                            // Show first, last, current, and neighbors
                            if (
                                page === 1 ||
                                page === totalPages ||
                                (page >= currentPage - 1 && page <= currentPage + 1)
                            ) {
                                return (
                                    <button
                                        key={page}
                                        onClick={() => onPageChange(page)}
                                        className={`px-3 py-1 border rounded transition-colors ${currentPage === page
                                            ? 'bg-gray-200 font-bold border-gray-300'
                                            : 'hover:bg-gray-100'
                                            }`}
                                    >
                                        {page}
                                    </button>
                                );
                            } else if (
                                (page === currentPage - 2 && currentPage > 3) ||
                                (page === currentPage + 2 && currentPage < totalPages - 2)
                            ) {
                                return <span key={`dots-${page}`} className="px-2">...</span>;
                            }
                            return null;
                        })}
                    </div>

                    {/* Next Button */}
                    <button
                        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}
