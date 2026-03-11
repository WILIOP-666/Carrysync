import { Trash2, Search } from "lucide-react";
import { IconAssets } from "@/components/icon-assets";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { SortDirection } from '@/components/ui/table';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface Role {
    id: number;
    name: string;
    desc: string;
    count: number;
    permissions: any[];
}

interface RoleTableProps {
    roles: Role[];
    paginatedData: Role[];
    selectedRoles: number[];
    toggleSelectAll: () => void;
    toggleRoleSelection: (id: number) => void;
    handleSort: (key: keyof Role) => void;
    sortConfig: { key: keyof Role; direction: 'asc' | 'desc' } | null;
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    handleEdit: (role: Role) => void;
    handleDelete: (role: Role) => void;
    ITEMS_PER_PAGE: number;
}

export default function RoleTable({
    roles,
    paginatedData,
    selectedRoles,
    toggleSelectAll,
    toggleRoleSelection,
    handleSort,
    sortConfig,
    searchQuery,
    setSearchQuery,
    handleEdit,
    handleDelete,
    ITEMS_PER_PAGE,
}: RoleTableProps) {
    return (
        <div className="rounded-xl overflow-hidden border border-crm-stroke-hard">
            <div className="w-full">
                <Table className="table-fixed">
                    <TableHeader className="bg-crm-selected-table border-b border-crm-stroke-hard">
                        <TableRow className="divide-x divide-crm-stroke-hard">
                            <TableHead className="w-[60px] text-center px-4">
                                <input
                                    type="checkbox"
                                    checked={selectedRoles.length === roles.length && roles.length > 0}
                                    onChange={toggleSelectAll}
                                    className="cursor-pointer"
                                />
                            </TableHead>
                            <TableHead
                                className="w-[20%] text-crm-grey-h2 font-medium px-4"
                                sortable
                                sortDirection={sortConfig?.key === 'name' ? sortConfig.direction : null}
                                onSort={() => handleSort('name')}
                            >
                                <span className="truncate">Role Name</span>
                            </TableHead>
                            <TableHead
                                className="w-[45%] text-crm-grey-h2 font-medium px-4"
                                sortable
                                sortDirection={sortConfig?.key === 'desc' ? sortConfig.direction : null}
                                onSort={() => handleSort('desc')}
                            >
                                <span className="truncate">Permission's Description</span>
                            </TableHead>
                            <TableHead
                                className="w-[15%] text-center text-crm-grey-h2 font-medium px-4"
                                sortable
                                sortDirection={sortConfig?.key === 'count' ? sortConfig.direction : null}
                                onSort={() => handleSort('count')}
                            >
                                <span className="truncate">Perm. Count</span>
                            </TableHead>
                            <TableHead className="w-[15%] text-crm-grey-h2 font-medium px-4" hideMenu={true}>
                                <span>Actions</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paginatedData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="py-12 text-center text-crm-grey-muted-text">
                                    <div className="flex flex-col items-center justify-center">
                                        <div className="flex items-center justify-center w-12 h-12 border border-crm-stroke-light rounded-xl mb-4 bg-white shadow-sm">
                                            <Search className="size-6 text-crm-grey-muted-text opacity-50" strokeWidth={1.5} />
                                        </div>
                                        <h3 className="text-base font-semibold text-crm-grey-h1">No Result Found</h3>
                                        <p className="max-w-xs mx-auto mt-1 text-sm">
                                            Please try a different keyword.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            <>
                                {paginatedData.map((role) => (
                                    <TableRow
                                        key={role.id}
                                        className="divide-x divide-crm-stroke-hard border-b border-crm-stroke-light hover:bg-crm-hover-table-selection transition-colors"
                                    >
                                        <TableCell className="text-center">
                                            <input
                                                type="checkbox"
                                                checked={selectedRoles.includes(role.id)}
                                                onChange={() => toggleRoleSelection(role.id)}
                                                className="cursor-pointer"
                                            />
                                        </TableCell>
                                        <TableCell className="font-medium text-crm-grey-h1">
                                            <TooltipProvider>
                                                <Tooltip delayDuration={300}>
                                                    <TooltipTrigger asChild>
                                                        <div className="truncate">
                                                            {role.name}
                                                        </div>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p>{role.name}</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </TableCell>
                                        <TableCell className="text-crm-grey-h2">
                                            <TooltipProvider>
                                                <Tooltip delayDuration={300}>
                                                    <TooltipTrigger asChild>
                                                        <div className="truncate w-full max-w-[400px]">
                                                            {role.desc || 'No description'}
                                                        </div>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p>{role.desc || 'No description'}</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </TableCell>
                                        <TableCell className="text-center">{role.count}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <TooltipProvider>
                                                    <Tooltip delayDuration={300}>
                                                        <TooltipTrigger asChild>
                                                            <button
                                                                onClick={() => handleEdit(role)}
                                                                className="group flex items-center justify-center w-8 h-8 rounded-md text-crm-grey-muted-text hover:text-crm-primary-normal hover:bg-crm-selected-table transition-colors"
                                                                title="Edit Role"
                                                            >
                                                                <IconAssets
                                                                    name="Edit"
                                                                    className="w-5 h-5 group-hover:brightness-0 group-hover:saturate-100 group-hover:invert-27 group-hover:sepia-51 group-hover:saturate-2878 group-hover:hue-rotate-206 group-hover:brightness-104 group-hover:contrast-97"
                                                                />
                                                            </button>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Edit Role</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>

                                                <TooltipProvider>
                                                    <Tooltip delayDuration={300}>
                                                        <TooltipTrigger asChild>
                                                            <button
                                                                onClick={() => handleDelete(role)}
                                                                className="group flex items-center justify-center w-8 h-8 rounded-md text-crm-grey-muted-text hover:text-crm-danger-600 hover:bg-crm-danger-50 transition-colors"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>Delete Role</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
