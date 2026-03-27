import { useEffect, useState } from "react";
import AppLayout from "@/layouts/app-layout";
import { Head } from "@inertiajs/react";
import { IconAssets } from "@/components/icon-assets";
import { type BreadcrumbItem } from '@/types';
import InviteUserModal, { type UserFormData } from "@/components/team/users/InviteUserModal";
import EditUserModal from "@/components/team/users/EditUserModal";
import UserTable from "@/components/team/users/UserTable";
import MakeUserInactiveModal from "@/components/team/users/MakeUserInactiveModal";
import HeaderContent from '@/components/ui/header-content';
import type { DateFilterValue, DateRange } from '@/components/ui/header-content';
import UserFilterDropdown from "@/components/team/users/UserFilterDropdown";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";

interface UsersProps {
  users: any[];
  roles: any[];
  branches: any[];
  flash?: {
    new_user_id?: number;
  };
}

import { router } from '@inertiajs/react';

export default function Users({ users, roles: initialRoles, branches: initialBranches, flash }: UsersProps) {
  const DEFAULT_ITEMS_PER_PAGE = 10;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<any>(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<any>(null);

  // Pagination & Sorting State
  // const [currentPage, setCurrentPage] = useState(1); // REPLACED by pendingPage and registeredPage
  const [searchQuery, setSearchQuery] = useState('');

  // Filter State
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);

  // ── Header Content Filter State ──────────────────────────────────────────────
  const [selectedBranch, setSelectedBranch] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<DateFilterValue | null>(null);
  const [dateRange, setDateRange] = useState<DateRange | null>(null);

  const handleBranchChange = (branchId: string) => {
    setSelectedBranch(branchId);
    setPendingPage(1);
    setRegisteredPage(1);
  };

  const handleDateChange = (val: DateFilterValue) => {
    setSelectedDate(val);
    if (val !== 'custom') {
      setDateRange(null);
    }
    setPendingPage(1);
    setRegisteredPage(1);
  };

  const handleDateRangeChange = (range: DateRange) => {
    setDateRange(range);
    setPendingPage(1);
    setRegisteredPage(1);
  };

  const badgeStyles: Record<string, string> = {
    green: "bg-crm-success-25 text-crm-success-600 border border-crm-success-100",
    red: "bg-crm-danger-25 text-crm-danger-600 border border-crm-danger-100",
    yellow: "bg-crm-warning-25 text-crm-warning-600 border border-crm-warning-100",
    blue: "bg-crm-hover-table-selection text-crm-primary-normal border border-crm-stroke-hard",
    gray: "bg-crm-grey-input text-crm-grey-h2 border border-crm-stroke-light",
    purple: "bg-crm-purple-25 text-crm-purple-600 border border-crm-purple-100",
  };

  const statusColorMap: Record<string, string> = {
    'Active': 'green',
    'Pending': 'yellow',
    'Inactive': 'red',
    'Expired': 'red'
  };

  // 3. Sort Logic - SPLIT STATE
  const [pendingSortConfig, setPendingSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [registeredSortConfig, setRegisteredSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  const handlePendingSort = (key: string) => {
    setPendingSortConfig((current) => {
      if (current?.key === key) {
        if (current.direction === 'asc') return { key, direction: 'desc' };
        if (current.direction === 'desc') return null;
      }
      return { key, direction: 'asc' };
    });
  };

  const handleRegisteredSort = (key: string) => {
    setRegisteredSortConfig((current) => {
      if (current?.key === key) {
        if (current.direction === 'asc') return { key, direction: 'desc' };
        if (current.direction === 'desc') return null;
      }
      return { key, direction: 'asc' };
    });
  };

  const [pendingPage, setPendingPage] = useState(1);
  const [registeredPage, setRegisteredPage] = useState(1);
  const [pendingItemsPerPage, setPendingItemsPerPage] = useState(DEFAULT_ITEMS_PER_PAGE);
  const [registeredItemsPerPage, setRegisteredItemsPerPage] = useState(DEFAULT_ITEMS_PER_PAGE);
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);

  const handlePendingItemsPerPageChange = (items: number) => {
    setPendingItemsPerPage(items);
    setPendingPage(1);
  };

  const handleRegisteredItemsPerPageChange = (items: number) => {
    setRegisteredItemsPerPage(items);
    setRegisteredPage(1);
  };

  // 1. Filter Users (Search & Dropdown Filters)
  const filteredUsers = users.filter((user) => {
    const lowerQuery = searchQuery.toLowerCase();
    const matchesSearch = (
      user.name.toLowerCase().includes(lowerQuery) ||
      user.email.toLowerCase().includes(lowerQuery) ||
      (user.title || '').toLowerCase().includes(lowerQuery)
    );

    const matchesRole =
      selectedRoles.length === 0 ||
      user.roles.some((r: any) => selectedRoles.includes(r.role_name || r.label)); // Handle both structures if needed

    const matchesBranch =
      selectedBranches.length === 0 ||
      selectedBranches.includes(user.branch?.office_name || user.branch?.label);

    const matchesStatus =
      selectedStatus.length === 0 ||
      selectedStatus.includes(user.status?.label);

    let matchesDate = true;
    if (selectedDate && selectedDate !== 'custom') {
      if (!user.created_at) { matchesDate = true; }
      else {
        const userDate = new Date(user.created_at);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);

        switch (selectedDate as any) {
          case 'today':
            matchesDate = userDate.toDateString() === today.toDateString();
            break;
          case 'yesterday':
            matchesDate = userDate.toDateString() === yesterday.toDateString();
            break;
          case 'last_7_days':
            const last7Days = new Date(today);
            last7Days.setDate(today.getDate() - 7);
            matchesDate = userDate >= last7Days && userDate <= today;
            break;
          case 'last_30_days':
            const last30Days = new Date(today);
            last30Days.setDate(today.getDate() - 30);
            matchesDate = userDate >= last30Days && userDate <= today;
            break;
          case 'this_month':
            matchesDate = userDate.getMonth() === today.getMonth() && userDate.getFullYear() === today.getFullYear();
            break;
          case 'last_month':
            const lastMonth = new Date(today);
            lastMonth.setMonth(today.getMonth() - 1);
            matchesDate = userDate.getMonth() === lastMonth.getMonth() && userDate.getFullYear() === lastMonth.getFullYear();
            break;
          case 'this_year':
            matchesDate = userDate.getFullYear() === today.getFullYear();
            break;
          case 'last_year':
            matchesDate = userDate.getFullYear() === today.getFullYear() - 1;
            break;
        }
      }
    } else if (selectedDate === 'custom' && dateRange?.from) {
      if (!user.created_at) { matchesDate = true; }
      else {
        const userDate = new Date(user.created_at);
        const fromDate = new Date(dateRange.from);
        fromDate.setHours(0, 0, 0, 0);

        if (dateRange.to) {
          const toDate = new Date(dateRange.to);
          toDate.setHours(23, 59, 59, 999);
          matchesDate = userDate >= fromDate && userDate <= toDate;
        } else {
          matchesDate = userDate >= fromDate;
        }
      }
    }

    return matchesSearch && matchesRole && matchesBranch && matchesStatus && matchesDate;
  });

  // 2. Split into Pending and Registered
  const pendingUsersList = filteredUsers.filter(u => u.status?.label === 'Pending' || u.status?.label === 'Expired');
  const registeredUsersList = filteredUsers.filter(u => u.status?.label !== 'Pending' && u.status?.label !== 'Expired');

  // 3. Sort Logic
  const roleOrder = [
    'Super Admin', 'Admin', 'Manager', 'Agent', 'Editor', 'Staff', 'Viewer'
  ];

  const sortUsers = (list: any[], config: { key: string; direction: 'asc' | 'desc' } | null) => {
    if (!config) return list;
    return [...list].sort((a, b) => {
      const { key, direction } = config;
      let aValue: any = "";
      let bValue: any = "";

      if (key === 'role') {
        const getHighestRoleIndex = (roles: any[]) => {
          if (!roles || roles.length === 0) return 999;
          const indices = roles.map((r: any) => {
            const label = r.role_name || r.label;
            const idx = roleOrder.indexOf(label);
            return idx === -1 ? 999 : idx;
          });
          return Math.min(...indices);
        };
        aValue = getHighestRoleIndex(a.roles);
        bValue = getHighestRoleIndex(b.roles);
      } else if (key === 'branch') {
        aValue = (a.branch?.office_name || a.branch?.label || "").toLowerCase();
        bValue = (b.branch?.office_name || b.branch?.label || "").toLowerCase();
        if (aValue === 'head office') return direction === 'asc' ? -1 : 1;
        if (bValue === 'head office') return direction === 'asc' ? 1 : -1;
      } else if (key === 'status') {
        const statusPriority: Record<string, number> = { 'active': 1, 'pending': 2, 'expired': 3, 'inactive': 4 };
        aValue = statusPriority[(a.status?.label || "").toLowerCase()] || 99;
        bValue = statusPriority[(b.status?.label || "").toLowerCase()] || 99;
      } else {
        aValue = (a[key] || "").toString().toLowerCase();
        bValue = (b[key] || "").toString().toLowerCase();
      }

      if (aValue < bValue) return direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  };

  const sortedPendingUsers = sortUsers(pendingUsersList, pendingSortConfig);
  const sortedRegisteredUsers = sortUsers(registeredUsersList, registeredSortConfig);

  // 4. Pagination
  const totalPendingPages = Math.ceil(sortedPendingUsers.length / pendingItemsPerPage);
  const paginatedPendingUsers = sortedPendingUsers.slice(
    (pendingPage - 1) * pendingItemsPerPage,
    pendingPage * pendingItemsPerPage
  );

  const totalRegisteredPages = Math.ceil(sortedRegisteredUsers.length / registeredItemsPerPage);
  const paginatedRegisteredUsers = sortedRegisteredUsers.slice(
    (registeredPage - 1) * registeredItemsPerPage,
    registeredPage * registeredItemsPerPage
  );

  useEffect(() => {
    setPendingPage((current) => {
      if (totalPendingPages === 0) return 1;
      return current > totalPendingPages ? totalPendingPages : current;
    });
  }, [totalPendingPages]);

  useEffect(() => {
    setRegisteredPage((current) => {
      if (totalRegisteredPages === 0) return 1;
      return current > totalRegisteredPages ? totalRegisteredPages : current;
    });
  }, [totalRegisteredPages]);

  // Handle modal submit
  const [isInviteProcessing, setIsInviteProcessing] = useState(false);

  const handleInviteUser = (userData: UserFormData) => {
    setIsInviteProcessing(true);
    router.post('/users', userData as any, {
      preserveScroll: true,
      replace: true,
      onSuccess: () => {
        setIsModalOpen(false);
        setIsInviteProcessing(false);
      },
      onError: () => {
        setIsInviteProcessing(false);
      },
      onFinish: () => {
        setIsInviteProcessing(false);
      }
    });
  };

  const [isEditProcessing, setIsEditProcessing] = useState(false);
  const [deactivationCallbacks, setDeactivationCallbacks] = useState<{
    onConfirm: (assigneeId: number | null) => void;
    onCancel: () => void;
  } | null>(null);

  const handleEditUserSubmit = (userData: any) => {
    if (!userToEdit) return;

    setIsEditProcessing(true);
    router.put(`/users/${userToEdit.id}`, userData as any, {
      preserveScroll: true,
      replace: true,
      onSuccess: () => {
        setIsEditModalOpen(false);
        setUserToEdit(null);
        setIsEditProcessing(false);
      },
      onError: () => {
        setIsEditProcessing(false);
      },
      onFinish: () => {
        setIsEditProcessing(false);
      }
    });
  };

  const handleEditUser = (user: any) => {
    setUserToEdit(user);
    setIsEditModalOpen(true);
  };

  const handleDeleteUserClick = (user: any) => {
    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!userToDelete) return;
    router.delete(`/users/${userToDelete.id}`, {
      preserveScroll: true,
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        setUserToDelete(null);
      }
    });
  };

  const handleResendInvitation = (id: number) => {
    console.log("handleResendInvitation triggered for ID:", id); // DEBUG LOG
    router.post(`/users/${id}/resend`, {}, {
      preserveScroll: true,
      replace: true,
      onSuccess: () => {
        console.log("Resend invitation success"); // DEBUG LOG
      },
      onError: (errors) => {
        console.error("Resend invitation error", errors); // DEBUG LOG
      }
    });
  };

  // Helper to prevent TypeScript error on route() if Ziggy is used
  // declare function route(name: string, params?: any): string;

  const handleViewUser = (user: any) => {
    if (!user || !user.id) return;
    // Using named route is more robust
    try {
      // @ts-ignore - route() is likely global via Ziggy
      router.get(route('team.user-detail', { id: user.id }));
    } catch (e) {
      // Fallback to literal URL if route() fails
      router.get(`/team/user-detail`, { id: user.id });
    }
  };

  // Sort Options for Dropdowns
  const sortedRoles = [...initialRoles].sort((a, b) => {
    const idxA = roleOrder.indexOf(a.role_name); // Assuming role_name is the key
    const idxB = roleOrder.indexOf(b.role_name);
    return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
  });

  const sortedBranches = [...initialBranches].sort((a, b) => {
    const nameA = a.office_name.toLowerCase();
    const nameB = b.office_name.toLowerCase();
    if (nameA === 'head office') return -1;
    if (nameB === 'head office') return 1;
    return nameA.localeCompare(nameB);
  });

  const statusOptions = ['Active', 'Inactive'];

  // Inactive User Modal State
  const [isInactiveModalOpen, setIsInactiveModalOpen] = useState(false);
  const [userToDeactivate, setUserToDeactivate] = useState<any>(null);

  const handleTriggerDeactivation = (onConfirm: (id: number | null) => void, onCancel: () => void) => {
    if (!userToEdit) return;
    setDeactivationCallbacks({ onConfirm, onCancel });
    setUserToDeactivate(userToEdit);
    setIsInactiveModalOpen(true);
  };

  const handleUpdateUser = (id: number, field: string, value: string) => {
    // Intercept "Inactive" status change
    if (field === 'status' && value === 'Inactive') {
      const user = users.find(u => u.id === id);
      if (user) {
        setUserToDeactivate(user);
        setIsInactiveModalOpen(true);
        return; // Stop immediate update
      }
    }

    // Normal update for other fields/statuses
    router.put(`/users/${id}`, {
      field,
      value
    }, {
      preserveScroll: true,
      replace: true,
      onSuccess: () => {
        // Optional: Show notification
      }
    });
  };

  const handleConfirmInactive = (assigneeId: number | null) => {
    if (deactivationCallbacks) {
      deactivationCallbacks.onConfirm(assigneeId);
      setIsInactiveModalOpen(false);
      setUserToDeactivate(null);
      setDeactivationCallbacks(null);
      return;
    }

    if (!userToDeactivate) return;

    router.put(`/users/${userToDeactivate.id}`, { field: 'status', value: 'Inactive', assignee_id: assigneeId } as any, {
      preserveScroll: true,
      replace: true,
      onSuccess: () => {
        setIsInactiveModalOpen(false);
        setUserToDeactivate(null);
      },
      onError: () => {
        // Handle error
      }
    });
  };

  return (
    <AppLayout breadcrumbs={[]}>
      <Head title="Users" />
      <HeaderContent
        title="Users"
        iconName="team-bold"
        branches={sortedBranches}
        selectedBranch={selectedBranch}
        onBranchChange={handleBranchChange}
        selectedDate={selectedDate}
        onDateChange={handleDateChange}
        dateRange={dateRange}
        onDateRangeChange={handleDateRangeChange}
      />

      <div className="flex flex-col h-full px-6">
        {/* CONTAINER (Search, Select, Table) */}
        <div className="flex flex-col">
          {/* FILTER ROW */}
          <div className="py-4 flex flex-wrap justify-between items-center gap-3 border-b border-crm-stroke-hard">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative w-full md:w-64">
                <IconAssets
                  name="search"
                  className="absolute left-3 top-2.5 text-crm-grey-muted-text" />
                <input
                  type="text"
                  placeholder="Search Particular"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-crm-stroke-hard bg-crm-grey-input rounded-md text-sm focus:ring-2 focus:ring-crm-primary-normal focus:border-crm-primary-normal focus:outline-none" />
              </div>



              <UserFilterDropdown
                selectedRoles={selectedRoles}
                setSelectedRoles={setSelectedRoles}
                selectedBranches={selectedBranches}
                setSelectedBranches={setSelectedBranches}
                selectedStatus={selectedStatus}
                setSelectedStatus={setSelectedStatus}
                sortedRoles={sortedRoles}
                sortedBranches={sortedBranches}
                statusOptions={statusOptions}
                badgeStyles={badgeStyles}
                statusColorMap={statusColorMap}
              />
            </div>

            <button
              onClick={() => setIsExportDialogOpen(true)}
              className="border border-crm-stroke-hard rounded-md py-2 px-4 text-sm flex items-center gap-2 hover:bg-crm-grey-backdrop text-crm-grey-h2 transition"
            >
              <IconAssets name="download_export" className="w-4 h-4" /> Export
            </button>
          </div>

          {/* INVITE USER */}
          <div className="py-4 flex justify-start">
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-crm-primary-normal text-white px-4 py-2 text-sm rounded-md flex items-center gap-2 hover:bg-crm-primary-dark-hover transition">
              <IconAssets name="send-01" className="w-4 h-4" /> Invite New User
            </button>
          </div>

          {/* TABLES */}
          <div className="space-y-8 pb-10">
            {/* PENDING USERS TABLE */}
            <div className="bg-white rounded-xl border border-crm-stroke-hard shadow-sm overflow-hidden">
              <div className="bg-crm-warning-50 px-4 py-2 border-b border-crm-warning-100 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-crm-warning-500"></div>
                <h3 className="text-sm font-semibold text-crm-warning-700">Pending & Expired Users</h3>
                {sortedPendingUsers.length > 0 && (
                  <span className="text-xs leading-none flex items-center justify-center min-h-6 h-6 px-1 bg-white text-crm-warning-600 rounded-full border border-crm-warning-200">
                    {sortedPendingUsers.length}
                  </span>
                )}
              </div>
              <UserTable
                users={paginatedPendingUsers}
                newUserId={flash?.new_user_id}
                badgeStyles={badgeStyles}
                sortConfig={pendingSortConfig}
                onSort={handlePendingSort}
                roles={sortedRoles}
                branches={sortedBranches}
                statusOptions={statusOptions}
                onUpdateUser={handleUpdateUser}
                onResendInvitation={handleResendInvitation}
                onView={handleViewUser}
                onEdit={handleEditUser}
                onDeleteUser={handleDeleteUserClick}
                currentPage={pendingPage}
                totalPages={totalPendingPages}
                itemsPerPage={pendingItemsPerPage}
                onItemsPerPageChange={handlePendingItemsPerPageChange}
                onPageChange={setPendingPage}
                emptyStateVariant={searchQuery ? 'search' : 'pending'}
              />
            </div>

            {/* REGISTERED USERS TABLE */}
            <div className="bg-white rounded-xl border border-crm-stroke-hard shadow-sm overflow-hidden">
              <div className="bg-crm-selected-table px-4 py-2 border-b border-crm-stroke-hard flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-crm-primary-normal"></div>
                <h3 className="text-sm font-semibold text-crm-grey-h1">Registered Users</h3>
                {sortedRegisteredUsers.length > 0 && (
                  <span className="text-xs leading-none flex items-center justify-center min-w-6 h-6 px-1 bg-white text-crm-grey-muted-text rounded-full border border-crm-stroke-hard">
                    {sortedRegisteredUsers.length}
                  </span>
                )}
              </div>
              <UserTable
                users={paginatedRegisteredUsers}
                newUserId={flash?.new_user_id} // Should only highlight if in registered? Logic might need tweak but ok for now
                badgeStyles={badgeStyles}
                sortConfig={registeredSortConfig}
                onSort={handleRegisteredSort}
                roles={sortedRoles}
                branches={sortedBranches}
                statusOptions={statusOptions}
                onUpdateUser={handleUpdateUser}
                onResendInvitation={handleResendInvitation}
                onView={handleViewUser}
                onEdit={handleEditUser}
                onDeleteUser={handleDeleteUserClick}
                currentPage={registeredPage}
                totalPages={totalRegisteredPages}
                itemsPerPage={registeredItemsPerPage}
                onItemsPerPageChange={handleRegisteredItemsPerPageChange}
                onPageChange={setRegisteredPage}
                emptyStateVariant={searchQuery ? 'search' : 'registered'}
              />
            </div>
          </div>
        </div>
      </div>

      {/* INVITE USER MODAL */}
      <InviteUserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleInviteUser}
        roles={sortedRoles}
        branches={sortedBranches}
        badgeStyles={badgeStyles}
        isLoading={isInviteProcessing}
      />

      {/* EXPORT CONFIRMATION DIALOG */}
      <ConfirmationDialog
        open={isExportDialogOpen}
        onOpenChange={setIsExportDialogOpen}
        title="Export Users"
        description="Are you sure you want to export all users to a CSV file?"
        confirmText="Export"
        cancelText="Cancel"
        variant="default"
        onConfirm={() => {
          window.location.href = '/users/export';
          setIsExportDialogOpen(false);
        }}
      />

      {/* DELETE CONFIRMATION DIALOG */}
      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="Delete User"
        description={`Are you sure you want to delete ${userToDelete?.name}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
        onConfirm={handleConfirmDelete}
      />

      {/* EDIT USER MODAL */}
      <EditUserModal
        key={`edit-modal-${userToEdit?.id || 'empty'}`}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setUserToEdit(null);
        }}
        onSubmit={handleEditUserSubmit}
        onTriggerDeactivation={handleTriggerDeactivation}
        roles={sortedRoles}
        branches={sortedBranches}
        badgeStyles={badgeStyles}
        isLoading={isEditProcessing}
        initialData={userToEdit ? {
          name: userToEdit.name,
          email: userToEdit.email,
          title: userToEdit.title || "",
          role: userToEdit.roles?.[0]?.label || userToEdit.roles?.[0]?.role_name || "",
          branch: userToEdit.branch?.label || userToEdit.branch?.office_name || "",
          status: userToEdit.status?.label || "Active",
        } : null}
      />

      {/* MAKE USER INACTIVE MODAL */}
      {isInactiveModalOpen && (
        <MakeUserInactiveModal
          isOpen={isInactiveModalOpen}
          onClose={() => {
            if (deactivationCallbacks) {
              deactivationCallbacks.onCancel();
            }
            setIsInactiveModalOpen(false);
            setUserToDeactivate(null);
            setDeactivationCallbacks(null);
          }}
          onConfirm={handleConfirmInactive}
          users={users}
          userToDeactivate={userToDeactivate}
          isLoading={false}
        />
      )}
    </AppLayout >
  );
}
