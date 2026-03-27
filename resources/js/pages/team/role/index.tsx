import AppLayout from "@/layouts/app-layout";
import { Head, router } from "@inertiajs/react";
import { IconAssets } from "@/components/icon-assets";
import { Trash2 } from "lucide-react";
import { useState, useMemo, useRef, useEffect } from "react";
import AddRoleModal from "@/components/team/permissions/AddRoleModal";
import EditRoleModal from "@/components/team/permissions/EditRoleModal";
import ManagePermissionsModal from "@/components/team/permissions/ManagePermissionsModal";
import { useNotification } from '@/contexts/NotificationContext';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';
import { type BreadcrumbItem } from '@/types';
import HeaderContent from '@/components/ui/header-content';
import type { DateFilterValue, DateRange } from '@/components/ui/header-content';
import RoleTable from "@/components/team/permissions/RoleTable";
import Pagination from '@/components/ui/pagination';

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
    branches?: any[];
}

type DeleteContext =
    | { type: 'single'; id: number; name: string }
    | { type: 'bulk'; ids: number[] };

function PermissionsContent({ roles, allPermissions, branches = [] }: PageProps) {
    const DEFAULT_ITEMS_PER_PAGE = 10;
    const [openAddRole, setOpenAddRole] = useState(false);
    const [openEditRole, setOpenEditRole] = useState(false);
    const [openManagePermissions, setOpenManagePermissions] = useState(false);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
    const [selectedRoles, setSelectedRoles] = useState<number[]>([]);
    const { showNotification } = useNotification();
    const [deleteContext, setDeleteContext] = useState<DeleteContext | null>(null);

    // Sorting & Pagination State
    const [sortConfig, setSortConfig] = useState<{ key: keyof Role; direction: 'asc' | 'desc' } | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_ITEMS_PER_PAGE);

    // Header Content Filter State
    const [selectedBranch, setSelectedBranch] = useState<string>('all');
    const [selectedDate, setSelectedDate] = useState<DateFilterValue | null>(null);
    const [dateRange, setDateRange] = useState<DateRange | null>(null);

    const handleBranchChange = (branchId: string) => {
        setSelectedBranch(branchId);
        setCurrentPage(1);
    };

    const handleDateChange = (val: DateFilterValue) => {
        setSelectedDate(val);
        if (val !== 'custom') {
            setDateRange(null);
        }
        setCurrentPage(1);
    };

    const handleDateRangeChange = (range: DateRange) => {
        setDateRange(range);
        setCurrentPage(1);
    };

    const handleItemsPerPageChange = (items: number) => {
        setItemsPerPage(items);
        setCurrentPage(1);
    };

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

        // 1. FILTERING (Search Query & Date)
        if (searchQuery || selectedDate || dateRange) {
            data = roles.filter((role: any) => {
                const matchesSearch = role.name.toLowerCase().includes(searchQuery.toLowerCase());

                let matchesDate = true;
                if (selectedDate && selectedDate !== 'custom') {
                    if (!role.created_at) { matchesDate = true; }
                    else {
                        const roleDate = new Date(role.created_at);
                        const today = new Date();
                        const yesterday = new Date(today);
                        yesterday.setDate(today.getDate() - 1);

                        switch (selectedDate) {
                            case 'today':
                                matchesDate = roleDate.toDateString() === today.toDateString();
                                break;
                            case 'yesterday':
                                matchesDate = roleDate.toDateString() === yesterday.toDateString();
                                break;
                            case 'last_7_days':
                                const last7Days = new Date(today);
                                last7Days.setDate(today.getDate() - 7);
                                matchesDate = roleDate >= last7Days && roleDate <= today;
                                break;
                            case 'last_30_days':
                                const last30Days = new Date(today);
                                last30Days.setDate(today.getDate() - 30);
                                matchesDate = roleDate >= last30Days && roleDate <= today;
                                break;
                            case 'this_month':
                                matchesDate = roleDate.getMonth() === today.getMonth() && roleDate.getFullYear() === today.getFullYear();
                                break;
                            case 'last_month':
                                const lastMonth = new Date(today);
                                lastMonth.setMonth(today.getMonth() - 1);
                                matchesDate = roleDate.getMonth() === lastMonth.getMonth() && roleDate.getFullYear() === lastMonth.getFullYear();
                                break;
                            case 'this_year':
                                matchesDate = roleDate.getFullYear() === today.getFullYear();
                                break;
                            case 'last_year':
                                matchesDate = roleDate.getFullYear() === today.getFullYear() - 1;
                                break;
                        }
                    }
                } else if (selectedDate === 'custom' && dateRange?.from) {
                    if (!role.created_at) { matchesDate = true; }
                    else {
                        const roleDate = new Date(role.created_at);
                        const fromDate = new Date(dateRange.from);
                        fromDate.setHours(0, 0, 0, 0);

                        if (dateRange.to) {
                            const toDate = new Date(dateRange.to);
                            toDate.setHours(23, 59, 59, 999);
                            matchesDate = roleDate >= fromDate && roleDate <= toDate;
                        } else {
                            matchesDate = roleDate >= fromDate;
                        }
                    }
                }

                return matchesSearch && matchesDate;
            });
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

    const totalPages = Math.ceil(processedData.length / itemsPerPage);
    const paginatedData = processedData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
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
        for (const i of range) {
            if (l) {
                if (i - l === 2) rangeWithDots.push(l + 1);
                else if (i - l !== 1) rangeWithDots.push('...');
            }
            rangeWithDots.push(i);
            l = i;
        }
        return rangeWithDots;
    };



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
                const deletedRoleId = deleteContext.id;

                router.delete(`/roles/${deletedRoleId}`, {
                    preserveScroll: true,
                    replace: true,
                    onSuccess: () => {
                        showNotification('success', 'Role deleted successfully!');
                        setSelectedRoles((currentSelectedRoles) =>
                            currentSelectedRoles.filter((roleId) => roleId !== deletedRoleId)
                        );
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
                replace: true,
                onSuccess: () => {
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
        <>
            <Head title="Permissions" />
            <HeaderContent
                title="Permissions"
                iconName="team-bold"
                branches={branches}
                selectedBranch={selectedBranch}
                onBranchChange={handleBranchChange}
                selectedDate={selectedDate}
                onDateChange={handleDateChange}
                dateRange={dateRange}
                onDateRangeChange={handleDateRangeChange}
            />

            <ConfirmationDialog
                open={!!deleteContext}
                onOpenChange={(open) => !open && setDeleteContext(null)}
                title={deleteContext?.type === 'bulk' ? "Delete Roles" : "Delete Role"}
                description={getDeleteDescription()}
                onConfirm={handleConfirmDelete}
            />

            <div className="flex flex-col gap-6 px-6 pt-6">
                {/* TABLE CONTAINER */}
                <div className="bg-white rounded border border-crm-stroke-hard shadow-sm overflow-hidden">
                    {/* NEW: FILTER ROW (Search & Export) */}
                    <div className="px-4 py-4 border-b border-crm-stroke-hard">
                        <div className="relative w-full md:w-64">
                            <IconAssets
                                name="search"
                                className="absolute left-3 top-2.5 text-crm-grey-muted-text"
                            />
                            <input
                                type="text"
                                placeholder="Search by Particular"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 border border-crm-stroke-hard bg-crm-grey-input rounded-md text-sm focus:ring-2 focus:ring-crm-primary-normal focus:border-crm-primary-normal focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Add New Role Button + Manage Permissions */}
                    <div className="border-b border-crm-stroke-light px-4 py-4 bg-crm-selected-table flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setOpenAddRole(true)}
                                className="bg-crm-primary-normal text-white px-4 py-2 text-sm rounded-md flex items-center gap-2 shadow hover:bg-crm-primary-dark-hover"
                            >
                                <IconAssets name="plus" className="w-6 h-6" />
                                Add New Role
                            </button>

                            {/* NEW: Manage Permissions Button */}
                            <button
                                onClick={() => setOpenManagePermissions(true)}
                                className="bg-crm-success-600 text-white px-4 py-2 text-sm rounded-md flex items-center gap-2 shadow hover:bg-crm-success-700"
                            >
                                <IconAssets name="team" className="w-5 h-5 brightness-0 invert" />
                                Manage Permissions
                            </button>
                        </div>

                        {selectedRoles.length > 0 && (
                            <button
                                onClick={handleBulkDelete}
                                className="bg-crm-danger-500 text-white px-4 py-2 text-sm rounded-md flex items-center gap-2 shadow hover:bg-crm-danger-700"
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
                            ITEMS_PER_PAGE={itemsPerPage}
                        />
                    </div>

                    {/* PAGINATION */}
                    <div className="bg-white">
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            itemsPerPage={itemsPerPage}
                            onItemsPerPageChange={handleItemsPerPageChange}
                            onPageChange={setCurrentPage}
                        />
                    </div>
                </div>
            </div>

            <AddRoleModal
                open={openAddRole}
                onClose={() => setOpenAddRole(false)}
                allPermissions={allPermissions}
                existingRoles={roles}
                onSuccess={(msg) => {
                    showNotification('success', msg);
                    setCurrentPage(1);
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
        </>
    );
}

export default function Permissions(props: PageProps) {
    return (
        <AppLayout breadcrumbs={[]}>
            <PermissionsContent {...props} />
        </AppLayout>
    );
}
