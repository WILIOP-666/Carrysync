import { IconAssets } from "@/components/icon-assets";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Mail, RefreshCw, MoreHorizontal, ShieldAlert, CheckCircle2, ChevronRight, XCircle, Search } from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { SortDirection } from '@/components/ui/table';
import Pagination from '@/components/ui/pagination';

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
    onEdit?: (user: User) => void;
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
    onEdit,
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
        <div className="overflow-hidden max-w-full">
            <div className="w-full">
                <Table>
                    <TableHeader>
                        <TableRow>
                            {columns.map((col) => (
                                <TableHead
                                    key={col.key}
                                    className="font-medium text-gray-600"
                                    sortable={col.sortable !== false}
                                    sortDirection={sortConfig?.key === col.key ? sortConfig.direction as SortDirection : null}
                                    onSort={() => col.sortable !== false && onSort(col.key)}
                                >
                                    {col.label}
                                </TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="px-4 py-12 text-center text-gray-500">
                                    <div className="flex flex-col items-center justify-center">
                                        <div className="flex items-center justify-center w-12 h-12 border border-gray-200 rounded-xl mb-4 bg-white shadow-sm">
                                            <Search className="size-6 text-gray-400" strokeWidth={1.5} />
                                        </div>
                                        <h3 className="text-base font-semibold text-gray-900">No Result Found</h3>
                                        <p className="max-w-xs mx-auto mt-1 text-[15px]">
                                            Please try a different keyword.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            <>
                                {users.map((user, index) => (
                                    <TableRow
                                        key={index}
                                        className={user.id === newUserId ? 'bg-green-50' : ''}
                                    >
                                        <TableCell>
                                            <div className="flex items-center gap-2 font-medium text-gray-900">
                                                {user.avatar ? (
                                                    <img
                                                        src={user.avatar}
                                                        className="w-8 h-8 rounded-full object-cover shrink-0"
                                                        alt={user.name}
                                                    />
                                                ) : (
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white ${getAvatarColor(user.name)}`}>
                                                        {getInitials(user.name)}
                                                    </div>
                                                )}
                                                {user.name}
                                            </div>
                                        </TableCell>

                                        <TableCell className="text-blue-600">
                                            {user.email}
                                        </TableCell>

                                        <TableCell className="text-gray-600">{user.title}</TableCell>

                                        <TableCell>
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
                                        </TableCell>

                                        <TableCell>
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
                                        </TableCell>

                                        <TableCell>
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
                                        </TableCell>

                                        <TableCell className="text-center">
                                            {user.status.label === 'Pending' ? (
                                                <TooltipProvider>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <button
                                                                disabled
                                                                className="group flex items-center justify-center w-8 h-8 mx-auto rounded-md text-gray-400 opacity-50 cursor-not-allowed"
                                                            >
                                                                <Mail className="w-5 h-5" />
                                                            </button>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Invitation Pending</p>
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
                                                <TooltipProvider>
                                                    <Tooltip delayDuration={300}>
                                                        <TooltipTrigger asChild>
                                                            <button
                                                                onClick={() => onEdit?.(user)}
                                                                className="p-1 text-gray-400 hover:text-primary transition-colors"
                                                            >
                                                                <IconAssets name="Edit" className="w-4 h-4" />
                                                            </button>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Edit User</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Footer */}
            {
                totalPages > 1 && (
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={onPageChange}
                        className="border-t-0"
                    />
                )
            }
        </div >
    );
}
