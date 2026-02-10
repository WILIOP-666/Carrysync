import { IconAssets } from "@/components/icon-assets";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";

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
}

export default function UserTable({
    users,
    badgeStyles,
    sortConfig,
    onSort,
    roles = [],
    branches = [],
    statusOptions = [],
    onUpdateUser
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
                            users.map((user, index) => (
                                <tr
                                    key={index}
                                    className="hover:bg-gray-50 border-b border-gray-200"
                                >
                                    <td className="px-4 py-3 flex items-center gap-2">
                                        <img
                                            src={user.avatar}
                                            className="w-8 h-8 rounded-full"
                                            alt={user.name}
                                        />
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
                                                        'Inactive': 'red'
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
                                    </td>

                                    <td className="px-4 py-3 text-center">
                                        <button className="group flex items-center justify-center w-8 h-8 mx-auto rounded-md hover:bg-blue-50 transition-colors">
                                            <IconAssets
                                                name="Edit"
                                                className="w-5 h-5 opacity-70 group-hover:opacity-100 group-hover:brightness-0 group-hover:saturate-100 group-hover:invert-27 group-hover:sepia-51 group-hover:saturate-2878 group-hover:hue-rotate-206 group-hover:brightness-104 group-hover:contrast-97 cursor-pointer"
                                            />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
