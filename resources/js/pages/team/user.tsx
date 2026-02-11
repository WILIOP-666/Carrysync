import { useState } from "react";
import AppLayout from "@/layouts/app-layout";
import { Head } from "@inertiajs/react";
import { IconAssets } from "@/components/icon-assets";
import { type BreadcrumbItem } from '@/types';
import InviteUserModal, { type UserFormData } from "@/components/permissions/InviteUserModal";
import UserTable from "@/components/team/UserTable";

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
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 8;
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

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

  const handleSort = (key: string) => {
    setSortConfig((current) => {
      if (current?.key === key) {
        if (current.direction === 'asc') return { key, direction: 'desc' };
        if (current.direction === 'desc') return null;
      }
      return { key, direction: 'asc' };
    });
  };

  // Role Hierarchy (Lower index = Higher rank)
  const roleOrder = [
    'Super Admin',
    'Admin',
    'Manager',
    'Agent',
    'Editor',
    'Staff',
    'Viewer'
  ];

  // Process Data: Filter -> Sort
  const processedData = [...(users as any[])].filter(user => {
    if (!searchQuery) return true;
    const lowerQuery = searchQuery.toLowerCase();
    return (
      user.name.toLowerCase().includes(lowerQuery) ||
      user.email.toLowerCase().includes(lowerQuery) ||
      (user.title || '').toLowerCase().includes(lowerQuery)
    );
  }).sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;

    let aValue: any = "";
    let bValue: any = "";

    if (key === 'role') {
      const getHighestRoleIndex = (roles: any[]) => {
        if (!roles || roles.length === 0) return 999;
        const indices = roles.map((r: any) => {
          const idx = roleOrder.indexOf(r.label);
          return idx === -1 ? 999 : idx; // Unknown roles go to bottom
        });
        return Math.min(...indices);
      };

      const aIndex = getHighestRoleIndex(a.roles);
      const bIndex = getHighestRoleIndex(b.roles);

      if (aIndex < bIndex) return direction === 'asc' ? -1 : 1;
      if (aIndex > bIndex) return direction === 'asc' ? 1 : -1;
      return 0;

    } else if (key === 'branch') {
      const aLabel = (a.branch?.label || "").toLowerCase();
      const bLabel = (b.branch?.label || "").toLowerCase();
      const headOffice = "head office";

      // "Head Office" always on top
      if (aLabel === headOffice && bLabel !== headOffice) return direction === 'asc' ? -1 : 1;
      if (bLabel === headOffice && aLabel !== headOffice) return direction === 'asc' ? 1 : -1;

      aValue = aLabel;
      bValue = bLabel;
    } else if (key === 'status') {
      const aStatus = (a.status?.label || "").toLowerCase();
      const bStatus = (b.status?.label || "").toLowerCase();

      const statusPriority: Record<string, number> = {
        'active': 1,
        'pending': 2,
        'inactive': 3
      };

      const aPrio = statusPriority[aStatus] || 99;
      const bPrio = statusPriority[bStatus] || 99;

      if (aPrio < bPrio) return direction === 'asc' ? -1 : 1;
      if (aPrio > bPrio) return direction === 'asc' ? 1 : -1;
      return 0;
    } else {
      aValue = (a[key] || "").toString().toLowerCase();
      bValue = (b[key] || "").toString().toLowerCase();
    }

    if (aValue < bValue) return direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination Logic
  const totalPages = Math.ceil(processedData.length / ITEMS_PER_PAGE);
  const paginatedData = processedData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Validate current page if data shrinks (e.g. search)
  if (totalPages > 0 && currentPage > totalPages) {
    setCurrentPage(totalPages);
  } else if (totalPages === 0 && currentPage !== 1) {
    setCurrentPage(1);
  }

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

  const statusOptions = ['Active', 'Pending', 'Inactive'];

  const handleUpdateUser = (id: number, field: string, value: string) => {
    // Optimistic update could be handled here or rely on Inertia reload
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

              <select className="border rounded-md py-2 px-3 text-sm">
                <option>Select Users</option>
              </select>
            </div>

            <button className="border border-gray-300 rounded-md py-2 px-4 flex items-center gap-2 hover:bg-gray-100">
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

          {/* TABLE */}
          <div className="px-4 pb-4 mt-4">
            <UserTable
              users={paginatedData}
              newUserId={flash?.new_user_id}
              badgeStyles={badgeStyles}
              sortConfig={sortConfig}
              onSort={handleSort}
              roles={sortedRoles}
              branches={sortedBranches}
              statusOptions={statusOptions}
              onUpdateUser={handleUpdateUser}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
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
    </AppLayout>
  );
}