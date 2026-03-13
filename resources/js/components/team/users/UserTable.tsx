import { IconAssets } from "@/components/icon-assets";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, Mail, RefreshCw, MoreHorizontal, MoreVertical, ShieldAlert, CheckCircle2, ChevronRight, XCircle, Search, Eye, Pencil, Trash2 } from "lucide-react";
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
    roles: { label: string; color: string; role_name?: string }[];
    branch: { label: string; color: string; office_name?: string };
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
    /** Callback fired when the "View" action is clicked - used to navigate to the user detail page */
    onView?: (user: User) => void;
    onEdit?: (user: User) => void;
    onDeleteUser?: (user: User) => void;
    newUserId?: number;
    currentPage: number;
    totalPages: number;
    itemsPerPage: number;
    onItemsPerPageChange: (items: number) => void;
    onPageChange: (page: number) => void;
    emptyStateVariant?: 'search' | 'pending' | 'registered';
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
    onView,
    onEdit,
    onDeleteUser,
    newUserId,
    currentPage,
    totalPages,
    itemsPerPage,
    onItemsPerPageChange,
    onPageChange,
    emptyStateVariant = 'search'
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
                                    className="font-semibold text-crm-grey-h1"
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
                                <TableCell colSpan={7} className="px-4 py-8 text-center text-crm-grey-muted-text">
                                    <div className="flex flex-col items-center justify-center">
                                        <div className="flex items-center justify-center w-12 h-12 border border-crm-stroke-light rounded-xl mb-4 bg-white shadow-sm">
                                            {emptyStateVariant === 'search' ? (
                                                <Search className="size-6 text-crm-grey-muted-text opacity-50" strokeWidth={1.5} />
                                            ) : (
                                                <IconAssets
                                                    name={emptyStateVariant === 'registered' ? "profile-2user" : "Team"}
                                                    className="w-6 h-6 text-crm-grey-muted-text opacity-50"
                                                />
                                            )}
                                        </div>
                                        <h3 className="text-base font-semibold text-crm-grey-h1">
                                            {emptyStateVariant === 'search' ? "No Result Found" :
                                                emptyStateVariant === 'pending' ? "No Pending Invitations" :
                                                    "No Registered Users"}
                                        </h3>
                                        <p className="max-w-xs mx-auto mt-1 text-[15px]">
                                            {emptyStateVariant === 'search' ? "Please try a different keyword." :
                                                emptyStateVariant === 'pending' ? "There are no pending or expired invitations right now." :
                                                    "There are no active users in the system."}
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
                                            <div className="flex items-center gap-2 font-medium text-crm-grey-h1">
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

                                        <TableCell className="text-crm-blue-normal hover:text-crm-blue-dark-hover">
                                            {user.email}
                                        </TableCell>

                                        <TableCell className="text-crm-grey-h2">{user.title}</TableCell>

                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {user.roles.length > 0 ? (
                                                    user.roles.map((role, rIndex) => (
                                                        <span
                                                            key={rIndex}
                                                            className={`px-3 py-1 rounded-full text-xs ${badgeStyles[role.color] || "bg-crm-grey-backdrop text-crm-grey-h2"}`}
                                                        >
                                                            {role.label || role.role_name}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="px-3 py-1 rounded-full text-xs bg-crm-grey-backdrop text-crm-grey-h2">
                                                        No Role
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>

                                        <TableCell>
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs ${badgeStyles[user.branch.color] || "bg-crm-grey-backdrop text-crm-grey-h2"} flex items-center gap-1 w-fit`}
                                            >
                                                {user.branch.label}
                                            </span>
                                        </TableCell>

                                        <TableCell>
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs ${badgeStyles[user.status.label === 'Pending' ? 'yellow' : (user.status.label === 'Inactive' || user.status.label === 'Expired' ? 'red' : 'green')] || "bg-crm-grey-backdrop text-crm-grey-h2"} flex items-center gap-1 w-fit cursor-not-allowed`}
                                            >
                                                {user.status.label}
                                            </span>
                                        </TableCell>

                                        <TableCell className="text-center">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <button className="flex items-center justify-center p-1 mx-auto text-crm-grey-muted-text hover:text-crm-primary-normal transition-colors rounded-md hover:bg-crm-grey-background">
                                                        <MoreVertical className="w-5 h-5" />
                                                    </button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-[160px]">
                                                    {user.status.label === 'Pending' || user.status.label === 'Expired' ? (
                                                        <>
                                                            <DropdownMenuItem
                                                                onClick={(e) => {
                                                                    if (user.status.label === 'Pending') e.preventDefault();
                                                                    else onResendInvitation?.(user.id);
                                                                }}
                                                                disabled={user.status.label === 'Pending'}
                                                                className={user.status.label === 'Pending' ? 'pointer-events-none opacity-50 text-crm-grey-muted-text' : 'cursor-pointer'}
                                                            >
                                                                <Mail className="w-4 h-4 inline-block mr-2" strokeWidth={2} />
                                                                Resend
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={(e) => {
                                                                    if (user.status.label === 'Pending') e.preventDefault();
                                                                    else onEdit?.(user);
                                                                }}
                                                                disabled={user.status.label === 'Pending'}
                                                                className={user.status.label === 'Pending' ? 'pointer-events-none opacity-50 text-crm-grey-muted-text' : 'cursor-pointer'}
                                                            >
                                                                <Pencil className="w-4 h-4 inline-block mr-2" strokeWidth={2} />
                                                                Edit
                                                            </DropdownMenuItem>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <DropdownMenuItem
                                                                className="cursor-pointer"
                                                                onClick={() => {
                                                                    onView?.(user);
                                                                }}
                                                            >
                                                                <Eye className="w-4 h-4 inline-block mr-2" strokeWidth={2} />
                                                                View
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => onEdit?.(user)}
                                                                className="cursor-pointer"
                                                            >
                                                                <Pencil className="w-4 h-4 inline-block mr-2" strokeWidth={2} />
                                                                Edit
                                                            </DropdownMenuItem>
                                                        </>
                                                    )}
                                                    <DropdownMenuItem
                                                        onClick={() => onDeleteUser?.(user)}
                                                        className="text-crm-danger-500 focus:text-crm-danger-500 focus:bg-red-50 cursor-pointer"
                                                    >
                                                        <Trash2 className="w-4 h-4 inline-block mr-2 text-crm-danger-500" strokeWidth={2} />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Footer */}
            <Pagination
                currentPage={currentPage}
                totalPages={totalPages > 0 ? totalPages : 1}
                itemsPerPage={itemsPerPage}
                onItemsPerPageChange={onItemsPerPageChange}
                onPageChange={onPageChange}
                className="border-t-0"
            />
        </div >
    );
}
