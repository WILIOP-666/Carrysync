import { useState } from "react";
import AppLayout from "@/layouts/app-layout";
import { Head } from "@inertiajs/react";
import { IconAssets } from "@/components/icon-assets";
import { type BreadcrumbItem } from '@/types';
import InviteUserModal, { type UserFormData } from "@/components/permissions/InviteUserModal";
import UserTable from "@/components/permissions/UserTable";
import MakeUserInactiveModal from "@/components/permissions/MakeUserInactiveModal";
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
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Pagination & Sorting State
  // const [currentPage, setCurrentPage] = useState(1); // REPLACED by pendingPage and registeredPage
  const ITEMS_PER_PAGE = 10;
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter State
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);

  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: 'Teams',
      href: '/team',
    },
    {
      title: 'User',
      href: '/team/user',
    },
  ];

  const badgeStyles: Record<string, string> = {
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
    orange: "bg-orange-100 text-orange-700",
    yellow: "bg-yellow-100 text-yellow-700",
    blue: "bg-blue-100 text-blue-700",
    purple: "bg-purple-100 text-purple-700",
    gray: "bg-gray-100 text-gray-700",
  };

  const statusColorMap: Record<string, string> = {
    'Active': 'green',
    'Pending': 'orange',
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
  const itemsPerPage = 10;
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);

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

    return matchesSearch && matchesRole && matchesBranch && matchesStatus;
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
  const totalPendingPages = Math.ceil(sortedPendingUsers.length / itemsPerPage);
  const paginatedPendingUsers = sortedPendingUsers.slice(
    (pendingPage - 1) * itemsPerPage,
    pendingPage * itemsPerPage
  );

  const totalRegisteredPages = Math.ceil(sortedRegisteredUsers.length / itemsPerPage);
  const paginatedRegisteredUsers = sortedRegisteredUsers.slice(
    (registeredPage - 1) * itemsPerPage,
    registeredPage * itemsPerPage
  );

  // Reset pages if filter changes reduce count
  if (totalPendingPages > 0 && pendingPage > totalPendingPages) setPendingPage(totalPendingPages);
  if (totalRegisteredPages > 0 && registeredPage > totalRegisteredPages) setRegisteredPage(totalRegisteredPages);

  // Handle modal submit
  const [isInviteProcessing, setIsInviteProcessing] = useState(false);

  const handleInviteUser = (userData: UserFormData) => {
    setIsInviteProcessing(true);
    router.post('/users', userData as any, {
      preserveScroll: true,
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

  const handleResendInvitation = (id: number) => {
    console.log("handleResendInvitation triggered for ID:", id); // DEBUG LOG
    router.post(`/users/${id}/resend`, {}, {
      preserveScroll: true,
      onSuccess: () => {
        console.log("Resend invitation success"); // DEBUG LOG
      },
      onError: (errors) => {
        console.error("Resend invitation error", errors); // DEBUG LOG
      }
    });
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
      onSuccess: () => {
        // Optional: Show notification
      }
    });
  };

  const handleConfirmInactive = (assigneeId: number | null) => {
    if (!userToDeactivate) return;

    // Here we would typically send the assigneeId to the backend
    // For now, we proceed with the status update to "Inactive"
    // You might want to pass 'assignee_id' in the payload if backend supports it

    router.put(`/users/${userToDeactivate.id}`, {
      field: 'status',
      value: 'Inactive',
      assignee_id: assigneeId // Send assignee ID if selected
    }, {
      preserveScroll: true,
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
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Users" />

      <div className="flex flex-col gap-6">
        {/* CONTAINER Breadcrumb */}
        <div className="bg-white p-4 rounded border shadow-sm flex justify-between items-center">
          {/* LEFT — Breadcrumb */}
          <div className="flex items-center gap-2">
            <IconAssets name="team" className="w-5 h-5 text-[#6C63FF]" />
            <span className="text-gray-500">Team</span>
            <IconAssets name="chevron-left" className="w-4 h-4 text-gray-400" />
            <span className="font-semibold text-gray-800">Users</span>
          </div>

          {/* RIGHT — Branch + Date */}
          <div className="flex items-center gap-3">
            <select className="border rounded-md py-2 px-3 text-sm">
              <option>Branch: Kathmandu</option>
            </select>

            <div className="relative">
              <IconAssets
                name="calendar"
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <IconAssets
                name="chevron-down"
                className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" />

              <select
                className="border rounded-md py-2 pl-10 pr-10 text-sm appearance-none"
                defaultValue="">
                <option value="" disabled hidden>
                  Date
                </option>
                <option value=""></option>
              </select>
            </div>
          </div>
        </div>

        {/* CONTAINER (Search, Select, Table) */}
        <div className="bg-white rounded border border-gray-200 shadow-sm overflow-hidden">
          {/* FILTER ROW */}
          <div className="px-4 py-4 flex flex-wrap justify-between items-center gap-3 border-b border-gray-200">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative w-full md:w-64">
                <IconAssets
                  name="search"
                  className="absolute left-3 top-2.5 opacity-70" />
                <input
                  type="text"
                  placeholder="Search Particular"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border rounded-md text-sm focus:ring-2 focus:ring-indigo-500" />
              </div>



              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className={`border rounded-md py-2 px-3 text-sm flex items-center gap-2 ${(selectedRoles.length + selectedBranches.length + selectedStatus.length) > 0
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'text-gray-600'
                    }`}>
                    {(selectedRoles.length + selectedBranches.length + selectedStatus.length) > 0 ? (
                      <span className="flex items-center justify-center bg-indigo-600 text-white text-[10px] w-5 h-5 rounded-full">
                        {selectedRoles.length + selectedBranches.length + selectedStatus.length}
                      </span>
                    ) : null}
                    Filter Options
                    <IconAssets name="chevron-down" className="w-4 h-4 opacity-70" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-[160px]">
                  <DropdownMenuLabel>Filter Users By</DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  {/* ROLE SUBMENU */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      Role
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="w-48" side="right" align="start">
                      <DropdownMenuLabel>Select Roles</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {sortedRoles.map((role: any) => (
                        <DropdownMenuItem
                          key={role.role_name}
                          onSelect={(e) => {
                            e.preventDefault();
                            const checked = selectedRoles.includes(role.role_name);
                            setSelectedRoles(prev =>
                              checked ? prev.filter(r => r !== role.role_name) : [...prev, role.role_name]
                            );
                          }}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <Checkbox
                            checked={selectedRoles.includes(role.role_name)}
                            onCheckedChange={(checked) => {
                              setSelectedRoles(prev =>
                                checked ? [...prev, role.role_name] : prev.filter(r => r !== role.role_name)
                              );
                            }}
                            className="border-gray-300 bg-white data-[state=checked]:bg-[#4747A4] data-[state=checked]:border-[#4747A4] [&_svg]:!stroke-white [&_svg]:!text-white"
                          />
                          <span className={`px-3 py-1 rounded-full text-xs ${badgeStyles[role.color] || "bg-gray-100 text-gray-700"} w-full text-center block`}>
                            {role.role_name}
                          </span>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  {/* BRANCH SUBMENU */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      Branch
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="w-48" side="right" align="start">
                      <DropdownMenuLabel>Select Branches</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {sortedBranches.map((branch: any) => (
                        <DropdownMenuItem
                          key={branch.office_name}
                          onSelect={(e) => {
                            e.preventDefault();
                            const checked = selectedBranches.includes(branch.office_name);
                            setSelectedBranches(prev =>
                              checked ? prev.filter(b => b !== branch.office_name) : [...prev, branch.office_name]
                            );
                          }}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <Checkbox
                            checked={selectedBranches.includes(branch.office_name)}
                            onCheckedChange={(checked) => {
                              setSelectedBranches(prev =>
                                checked ? [...prev, branch.office_name] : prev.filter(b => b !== branch.office_name)
                              );
                            }}
                            className="border-gray-300 bg-white data-[state=checked]:bg-[#4747A4] data-[state=checked]:border-[#4747A4] [&_svg]:!stroke-white [&_svg]:!text-white"
                          />
                          <span className={`px-3 py-1 rounded-full text-xs ${badgeStyles[branch.color] || "bg-gray-100 text-gray-700"} w-full text-center block`}>
                            {branch.office_name}
                          </span>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  {/* STATUS SUBMENU */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      Status
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="w-48" side="right" align="start">
                      <DropdownMenuLabel>Select Status</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {statusOptions.map((status) => {
                        const color = statusColorMap[status] || 'gray';
                        return (
                          <DropdownMenuItem
                            key={status}
                            onSelect={(e) => {
                              e.preventDefault();
                              const checked = selectedStatus.includes(status);
                              setSelectedStatus(prev =>
                                checked ? prev.filter(s => s !== status) : [...prev, status]
                              );
                            }}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <Checkbox
                              checked={selectedStatus.includes(status)}
                              onCheckedChange={(checked) => {
                                setSelectedStatus(prev =>
                                  checked ? [...prev, status] : prev.filter(s => s !== status)
                                );
                              }}
                              className="border-gray-300 bg-white data-[state=checked]:bg-[#4747A4] data-[state=checked]:border-[#4747A4] [&_svg]:!stroke-white [&_svg]:!text-white"
                            />
                            <span className={`px-3 py-1 rounded-full text-xs ${badgeStyles[color] || "bg-gray-100 text-gray-700"} w-full text-center block`}>
                              {status}
                            </span>
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>

                  {(selectedRoles.length > 0 || selectedBranches.length > 0 || selectedStatus.length > 0) && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onSelect={() => {
                          setSelectedRoles([]);
                          setSelectedBranches([]);
                          setSelectedStatus([]);
                        }}
                        className="text-red-600 justify-center font-medium cursor-pointer focus:bg-red-50"
                      >
                        Clear All Filters
                      </DropdownMenuItem>
                    </>
                  )}

                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <button
              onClick={() => setIsExportDialogOpen(true)}
              className="border border-gray-300 rounded-md py-2 px-4 flex items-center gap-2 hover:bg-gray-100 transition"
            >
              <IconAssets name="download_export" className="w-4 h-4" /> Export
            </button>
          </div>

          {/* INVITE USER */}
          <div className="border-b px-4 py-4 bg-gray-50">
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-[#4747A4] text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-[#3F3F94] transition">
              <IconAssets name="send-01" className="w-4 h-4" /> Invite New User
            </button>
          </div>

          {/* TABLES */}
          <div className="px-4 pb-4 mt-4 space-y-8">
            {/* PENDING USERS TABLE */}
            {sortedPendingUsers.length > 0 && (
              <div className="border border-orange-100 rounded-t-lg overflow-hidden">
                <div className="bg-orange-50 px-4 py-2 border-b border-orange-100 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                  <h3 className="font-semibold text-orange-900">Pending & Expired Users</h3>
                  <span className="text-xs bg-white text-orange-700 px-2 py-0.5 rounded-full border border-orange-200">
                    {sortedPendingUsers.length}
                  </span>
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
                  currentPage={pendingPage}
                  totalPages={totalPendingPages}
                  onPageChange={setPendingPage}
                />
              </div>
            )}

            {/* REGISTERED USERS TABLE */}
            <div className="border border-gray-200 rounded-t-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                <h3 className="font-semibold text-gray-800">Registered Users</h3>
                <span className="text-xs bg-white text-gray-600 px-2 py-0.5 rounded-full border border-gray-200">
                  {sortedRegisteredUsers.length}
                </span>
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
                currentPage={registeredPage}
                totalPages={totalRegisteredPages}
                onPageChange={setRegisteredPage}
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

      {/* MAKE USER INACTIVE MODAL */}
      <MakeUserInactiveModal
        isOpen={isInactiveModalOpen}
        onClose={() => setIsInactiveModalOpen(false)}
        onConfirm={handleConfirmInactive}
        users={users} // Pass all users potentially, or filter in the parent
        userToDeactivate={userToDeactivate}
        isLoading={false}
      />
    </AppLayout >
  );
}