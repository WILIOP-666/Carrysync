import { IconAssets } from "@/components/icon-assets";
import { Trash2 } from "lucide-react";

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
        <div className="rounded-xl overflow-hidden border border-gray-200">
            <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse table-fixed">
                    <thead className="bg-gray-50 text-left">
                        <tr className="divide-x divide-gray-200 border-b border-gray-200 h-[64px]">
                            <th className="px-4 w-[60px] text-center align-middle">
                                <input
                                    type="checkbox"
                                    checked={selectedRoles.length === roles.length && roles.length > 0}
                                    onChange={toggleSelectAll}
                                    className="cursor-pointer"
                                />
                            </th>
                            <th className="px-4 w-[20%] font-medium text-gray-600 align-middle">
                                <div
                                    className="flex items-center justify-between gap-2 cursor-pointer select-none group"
                                    onClick={() => handleSort('name')}
                                >
                                    <span className="truncate">Role Name</span>
                                    <div className="flex flex-col shrink-0">
                                        {sortConfig?.key === 'name' ? (
                                            sortConfig.direction === 'asc' ? (
                                                <IconAssets name="sort-arrow-up" className="w-5 h-5 text-[#5c5c9a]" />
                                            ) : (
                                                <IconAssets name="sort-arrow-down" className="w-5 h-5 text-[#5c5c9a]" />
                                            )
                                        ) : (
                                            <IconAssets name="sort-arrow-neutral" className="w-5 h-5 text-gray-300 group-hover:text-gray-400" />
                                        )}
                                    </div>
                                </div>
                            </th>
                            <th className="px-4 w-[45%] font-medium text-gray-600 align-middle">
                                <div
                                    className="flex items-center justify-between gap-2 cursor-pointer select-none group"
                                    onClick={() => handleSort('desc')}
                                >
                                    <span className="truncate">Permission's Description</span>
                                    <div className="flex flex-col shrink-0">
                                        {sortConfig?.key === 'desc' ? (
                                            sortConfig.direction === 'asc' ? (
                                                <IconAssets name="sort-arrow-up" className="w-5 h-5 text-[#5c5c9a]" />
                                            ) : (
                                                <IconAssets name="sort-arrow-down" className="w-5 h-5 text-[#5c5c9a]" />
                                            )
                                        ) : (
                                            <IconAssets name="sort-arrow-neutral" className="w-5 h-5 text-gray-300 group-hover:text-gray-400" />
                                        )}
                                    </div>
                                </div>
                            </th>
                            <th className="px-4 w-[15%] font-medium text-gray-600 text-center align-middle">
                                <div
                                    className="flex items-center justify-center gap-2 cursor-pointer select-none group"
                                    onClick={() => handleSort('count')}
                                >
                                    <span className="truncate">Perm. Count</span>
                                    <div className="flex flex-col shrink-0">
                                        {sortConfig?.key === 'count' ? (
                                            sortConfig.direction === 'asc' ? (
                                                <IconAssets name="sort-arrow-up" className="w-5 h-5 text-[#5c5c9a]" />
                                            ) : (
                                                <IconAssets name="sort-arrow-down" className="w-5 h-5 text-[#5c5c9a]" />
                                            )
                                        ) : (
                                            <IconAssets name="sort-arrow-neutral" className="w-5 h-5 text-gray-300 group-hover:text-gray-400" />
                                        )}
                                    </div>
                                </div>
                            </th>
                            <th className="px-4 w-[15%] font-medium text-gray-600 align-middle">
                                <div className="flex items-center justify-between gap-2">
                                    <span>Actions</span>
                                </div>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-12 text-center text-gray-500 align-middle">
                                    {searchQuery ? (
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="bg-gray-50 p-3 rounded-full">
                                                <IconAssets name="search" className="w-6 h-6 text-gray-400 opacity-50" />
                                            </div>
                                            <span className="font-medium text-gray-700">No roles found matching "{searchQuery}"</span>
                                            <button
                                                onClick={() => setSearchQuery('')}
                                                className="text-[#6363AE] hover:underline text-sm"
                                            >
                                                Clear Search
                                            </button>
                                        </div>
                                    ) : (
                                        <span>No roles found. Click "Add New Role" to create one.</span>
                                    )}
                                </td>
                            </tr>
                        ) : (
                            <>
                                {paginatedData.map((role) => (
                                    <tr
                                        key={role.id}
                                        className="divide-x divide-gray-200 border-b border-gray-200 hover:bg-gray-50 h-[64px]"
                                    >
                                        <td className="px-4 text-center align-middle">
                                            <input
                                                type="checkbox"
                                                checked={selectedRoles.includes(role.id)}
                                                onChange={() => toggleRoleSelection(role.id)}
                                                className="cursor-pointer"
                                            />
                                        </td>
                                        <td className="px-4 font-medium text-gray-900 align-middle">
                                            <div className="truncate" title={role.name}>
                                                {role.name}
                                            </div>
                                        </td>
                                        <td className="px-4 text-gray-600 align-middle">
                                            <div className="truncate w-full max-w-[400px]" title={role.desc || 'No description'}>
                                                {role.desc || 'No description'}
                                            </div>
                                        </td>
                                        <td className="px-4 text-center align-middle">{role.count}</td>
                                        <td className="px-4 align-middle">
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => handleEdit(role)}
                                                    className="group flex items-center justify-center w-8 h-8 rounded-md text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                                    title="Edit Role"
                                                >
                                                    <IconAssets
                                                        name="Edit"
                                                        className="w-5 h-5 group-hover:brightness-0 group-hover:saturate-100 group-hover:invert-27 group-hover:sepia-51 group-hover:saturate-2878 group-hover:hue-rotate-206 group-hover:brightness-104 group-hover:contrast-97"
                                                    />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(role)}
                                                    className="group flex items-center justify-center w-8 h-8 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                    title="Delete Role"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {/* FILLER ROWS for Fixed Height */}
                                {paginatedData.length > 0 && Array.from({ length: Math.max(0, ITEMS_PER_PAGE - paginatedData.length) }).map((_, idx) => (
                                    <tr key={`empty-${idx}`} className="divide-x divide-gray-200 border-b border-gray-200 h-[64px]">
                                        <td className="px-4">&nbsp;</td>
                                        <td className="px-4">&nbsp;</td>
                                        <td className="px-4">&nbsp;</td>
                                        <td className="px-4">&nbsp;</td>
                                        <td className="px-4">&nbsp;</td>
                                    </tr>
                                ))}
                            </>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
