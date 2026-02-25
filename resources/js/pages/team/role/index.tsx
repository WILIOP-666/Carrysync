import AppLayout from "@/layouts/app-layout";
import { Head, router } from "@inertiajs/react";
import { IconAssets } from "@/components/icon-assets";
import { Trash2 } from "lucide-react";
import { useState, useMemo, useRef, useEffect } from "react";
import AddRoleModal from "@/components/team/permissions/AddRoleModal";
import EditRoleModal from "@/components/team/permissions/EditRoleModal";
import ManagePermissionsModal from "@/components/team/permissions/ManagePermissionsModal";
import BannerNotification, { NotificationState } from '@/components/common/banner-notification';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';
import { type BreadcrumbItem } from '@/types';
import TeamPageHeader from "@/components/team/TeamPageHeader";
import RoleTable from "@/components/team/permissions/RoleTable";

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
                <TeamPageHeader title="Permissions" />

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
                        <RoleTable
                            roles={roles}
                            paginatedData={paginatedData}
                            selectedRoles={selectedRoles}
                            toggleSelectAll={toggleSelectAll}
                            toggleRoleSelection={toggleRoleSelection}
                            handleSort={handleSort}
                            sortConfig={sortConfig}
                            searchQuery={searchQuery}
                            setSearchQuery={setSearchQuery}
                            handleEdit={handleEdit}
                            handleDelete={handleDelete}
                            ITEMS_PER_PAGE={ITEMS_PER_PAGE}
                        />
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