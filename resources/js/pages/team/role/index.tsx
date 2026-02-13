import AppLayout from "@/layouts/app-layout";
import { Head, router } from "@inertiajs/react";
import { IconAssets } from "@/components/icon-assets";
import { Trash2 } from "lucide-react";
import { useState, useMemo, useRef, useEffect } from "react";
import AddRoleModal from "@/components/permissions/AddRoleModal";
import EditRoleModal from "@/components/permissions/EditRoleModal";
import ManagePermissionsModal from "@/components/permissions/ManagePermissionsModal";
import BannerNotification, { NotificationState } from '@/components/common/banner-notification';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';
import { type BreadcrumbItem } from '@/types';

interface Permission {
    id: number;
    name: string;
    resource: string;
    action: string;
    display_name: string;
}

interface Role {
    id: number;
    name: string;
    desc: string;
    count: number;
    permissions: Permission[];
}

interface PageProps {
    roles: Role[];
    allPermissions: Permission[];
}

export default function Permissions({ roles, allPermissions }: PageProps) {
    const [openAddRole, setOpenAddRole] = useState(false);
    const [openEditRole, setOpenEditRole] = useState(false);
    const [openManagePermissions, setOpenManagePermissions] = useState(false);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
    const [selectedRoles, setSelectedRoles] = useState<number[]>([]);
    const [notification, setNotification] = useState<NotificationState | null>(null);
    const [deleteContext, setDeleteContext] = useState<{ id: number, name: string } | null>(null);

    // Sorting & Pagination State
    const [sortConfig, setSortConfig] = useState<{ key: keyof Role; direction: 'asc' | 'desc' } | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 7;
    const jumpToLastPageRef = useRef(false);

    const showNotification = (type: 'success' | 'error', message: string) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 3000);
    };

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Teams',
            href: '/team',
        },
        {
            title: 'Permission',
            href: '/team/permission',
        },
    ];

    // SORTING & PAGINATION LOGIC
    const [searchQuery, setSearchQuery] = useState('');

    const handleSort = (key: keyof Role) => {
        setSortConfig((current) => {
            if (current?.key === key) {
                if (current.direction === 'asc') return { key, direction: 'desc' };
                if (current.direction === 'desc') return null;
            }
            return { key, direction: 'asc' };
        });
    };

    const processedData = useMemo(() => {
        let data = [...roles];

        // 1. FILTERING (Search Query)
        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            data = data.filter(role =>
                role.name.toLowerCase().includes(lowerQuery)
            );
        }

        // 2. SORTING
        if (sortConfig) {
            data.sort((a, b) => {
                const aVal = (a[sortConfig.key] || '').toString().toLowerCase();
                const bVal = (b[sortConfig.key] || '').toString().toLowerCase();
                if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return data;
    }, [roles, sortConfig, searchQuery]);

    const totalPages = Math.ceil(processedData.length / ITEMS_PER_PAGE);
    const paginatedData = processedData.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const generatePagination = () => {
        const delta = 1;
        const range = [];
        const rangeWithDots = [];
        let l;
        range.push(1);
        if (totalPages <= 1) return [1];
        for (let i = currentPage - delta; i <= currentPage + delta; i++) {
            if (i < totalPages && i > 1) range.push(i);
        }
        range.push(totalPages);
        for (let i of range) {
            if (l) {
                if (i - l === 2) rangeWithDots.push(l + 1);
                else if (i - l !== 1) rangeWithDots.push('...');
            }
            rangeWithDots.push(i);
            l = i;
        }
        return rangeWithDots;
    };

    // Auto-Jump to Last Page Effect
    useEffect(() => {
        if (jumpToLastPageRef.current) {
            const newTotalPages = Math.ceil(roles.length / ITEMS_PER_PAGE);
            if (newTotalPages > 0) {
                setCurrentPage(newTotalPages);
            }
            jumpToLastPageRef.current = false;
        }
    }, [roles.length]);

    // Validate current page if data shrinks
    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        } else if (totalPages === 0 && currentPage !== 1) {
            setCurrentPage(1);
        }
    }, [totalPages, currentPage]);

    const handleEdit = (role: Role) => {
        setSelectedRole(role);
        setOpenEditRole(true);
    };

    const handleDelete = (role: Role) => {
        setDeleteContext({ type: 'single', id: role.id, name: role.name });
    };

    const handleBulkDelete = () => {
        if (selectedRoles.length === 0) {
            alert('Please select roles to delete');
            return;
        }
        setDeleteContext({ type: 'bulk', ids: selectedRoles });
    };

    const handleConfirmDelete = () => {
        if (!deleteContext) return;

        if (deleteContext.type === 'single') {
            router.delete(`/roles/${deleteContext.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    showNotification('success', 'Role deleted successfully!');
                    setDeleteContext(null);
                },
                onError: (errors) => {
                    showNotification('error', errors.error || 'Failed to delete role');
                    setDeleteContext(null);
                },
            });
        } else {
            // BULK DELETE - Backend Endpoint
            router.post('/roles/bulk-delete', { ids: deleteContext.ids }, {
                preserveScroll: true,
                onSuccess: () => {
                    showNotification('success', 'Roles deleted successfully!');
                    setSelectedRoles([]);
                    setDeleteContext(null);
                },
                onError: (errors) => {
                    showNotification('error', errors.error || 'Failed to delete roles');
                    setDeleteContext(null);
                }
            });
        }
    };

    const toggleRoleSelection = (roleId: number) => {
        setSelectedRoles(prev =>
            prev.includes(roleId)
                ? prev.filter(id => id !== roleId)
                : [...prev, roleId]
        );
    };

    const toggleSelectAll = () => {
        if (selectedRoles.length === roles.length) {
            setSelectedRoles([]);
        } else {
            setSelectedRoles(roles.map(r => r.id));
        }
    };

    // Helper for Dialog Description
    const getDeleteDescription = () => {
        if (!deleteContext) return '';
        if (deleteContext.type === 'single') {
            return `Are you sure you want to delete the role "${deleteContext.name}"?`;
        }
        return `Are you sure you want to delete ${deleteContext.ids.length} roles?`;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Permissions" />

            <BannerNotification notification={notification} onClose={() => setNotification(null)} />

            <ConfirmationDialog
                open={!!deleteContext}
                onOpenChange={(open) => !open && setDeleteContext(null)}
                title={deleteContext?.type === 'bulk' ? "Delete Roles" : "Delete Role"}
                description={getDeleteDescription()}
                onConfirm={handleConfirmDelete}
            />

            <div className="flex flex-col gap-6">
                {/* BREADCRUMB + FILTERS */}
                <div className="bg-white p-4 rounded border shadow-sm flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <IconAssets name="team" className="w-5 h-5 text-[#6C63FF]" />
                        <span className="text-gray-500">Teams</span>
                        <IconAssets name="chevron-left" className="w-4 h-4 text-gray-400" />
                        <span className="font-semibold text-gray-800">Permissions</span>
                    </div>

                    <div className="flex items-center gap-3">
                        <select className="border rounded-md py-2 px-3 text-sm">
                            <option>Branch: Kathmandu</option>
                        </select>

                        <div className="relative">
                            <IconAssets
                                name="calendar"
                                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                            />
                            <IconAssets
                                name="chevron-down"
                                className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                            />
                            <select
                                className="border rounded-md py-2 pl-10 pr-10 text-sm appearance-none"
                                defaultValue=""
                            >
                                <option value="" disabled hidden>Date</option>
                                <option value="today">Today</option>
                                <option value="yesterday">Yesterday</option>
                                <option value="last7">Last 7 Days</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* TABLE CONTAINER */}
                <div className="bg-white rounded border border-gray-200 shadow-sm overflow-hidden">
                    {/* NEW: FILTER ROW (Search & Export) */}
                    <div className="px-4 py-4 border-b border-gray-200">
                        <div className="relative w-full md:w-64">
                            <IconAssets
                                name="search"
                                className="absolute left-3 top-2.5 opacity-70"
                            />
                            <input
                                type="text"
                                placeholder="Search by Particular"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 border rounded-md text-sm focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    {/* Add New Role Button + Manage Permissions */}
                    <div className="border-b px-4 py-4 bg-gray-50 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setOpenAddRole(true)}
                                className="bg-[#4747A4] text-white px-4 py-2 rounded-md flex items-center gap-2 shadow hover:bg-[#3F3F94]"
                            >
                                <IconAssets name="plus" className="w-6 h-6" />
                                Add New Role
                            </button>

                            {/* NEW: Manage Permissions Button */}
                            <button
                                onClick={() => setOpenManagePermissions(true)}
                                className="bg-green-600 text-white px-4 py-2 rounded-md flex items-center gap-2 shadow hover:bg-green-700"
                            >
                                <IconAssets name="team" className="w-5 h-5 brightness-0 invert" />
                                Manage Permissions
                            </button>
                        </div>

                        {selectedRoles.length > 0 && (
                            <button
                                onClick={handleBulkDelete}
                                className="bg-red-600 text-white px-4 py-2 rounded-md flex items-center gap-2 shadow hover:bg-red-700"
                            >
                                <IconAssets name="Trash" className="w-5 h-5" />
                                Delete Selected ({selectedRoles.length})
                            </button>
                        )}
                    </div>

                    <div className="px-4 pb-4 mt-4">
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
                                            {/* Role Name - SORTABLE */}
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
                                            {/* Permission's Description - SORTABLE */}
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

                                            {/* No. of Permissions - SORTABLE */}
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

                                            {/* Actions - STATIC */}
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
                    </div>

                    {/* PAGINATION */}
                    {processedData.length > 0 && (
                        <div className="flex justify-between items-center border-t px-4 py-3 text-sm text-gray-600">
                            <button
                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Previous
                            </button>

                            <div className="flex items-center gap-1">
                                {generatePagination().map((page, index) => {
                                    if (page === '...') return <span key={`dots-${index}`} className="px-2">...</span>;
                                    return (
                                        <button
                                            key={page}
                                            onClick={() => setCurrentPage(page as number)}
                                            className={`px-3 py-1 border rounded ${currentPage === page
                                                ? 'bg-gray-200 font-bold border-gray-300'
                                                : 'hover:bg-gray-100'
                                                }`}
                                        >
                                            {page}
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <AddRoleModal
                open={openAddRole}
                onClose={() => setOpenAddRole(false)}
                allPermissions={allPermissions}
                existingRoles={roles}
                onSuccess={(msg) => {
                    showNotification('success', msg);
                    jumpToLastPageRef.current = true;
                }}
                onModuleAdded={(msg) => showNotification('success', msg)}
            />

            {selectedRole && (
                <EditRoleModal
                    open={openEditRole}
                    onClose={() => {
                        setOpenEditRole(false);
                        setSelectedRole(null);
                    }}
                    allPermissions={allPermissions}
                    existingRoles={roles}
                    editRole={selectedRole}
                    onSuccess={(msg) => showNotification('success', msg)}
                />
            )}

            {/* NEW: Manage Permissions Modal */}
            <ManagePermissionsModal
                open={openManagePermissions}
                onClose={() => setOpenManagePermissions(false)}
                permissions={allPermissions}
                onSuccess={(msg) => showNotification('success', msg)}
                onError={(msg) => showNotification('error', msg)}
            />
        </AppLayout>
    );
}