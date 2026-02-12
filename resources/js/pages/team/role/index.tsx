import AppLayout from "@/layouts/app-layout";
import { Head, router } from "@inertiajs/react";
import { IconAssets } from "@/components/icon-assets";
import { useState } from "react";
import AddRoleModal from "@/components/permissions/AddRoleModal";
import EditRoleModal from "@/components/permissions/EditRoleModal";
import ManagePermissionsModal from "@/components/permissions/ManagePermissionsModal";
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

    const handleEdit = (role: Role) => {
        setSelectedRole(role);
        setOpenEditRole(true);
    };

    const handleDelete = (roleId: number) => {
        if (confirm('Are you sure you want to delete this role?')) {
            router.delete(`/roles/${roleId}`, {
                preserveScroll: true,
                onSuccess: () => {
                    alert('Role deleted successfully!');
                },
                onError: (errors) => {
                    alert(errors.error || 'Failed to delete role');
                },
            });
        }
    };

    const handleBulkDelete = () => {
        if (selectedRoles.length === 0) {
            alert('Please select roles to delete');
            return;
        }

        if (confirm(`Are you sure you want to delete ${selectedRoles.length} role(s)?`)) {
            selectedRoles.forEach(roleId => {
                router.delete(`/roles/${roleId}`, {
                    preserveScroll: true,
                });
            });
            setSelectedRoles([]);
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Permissions" />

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
                                <IconAssets name="team" className="w-5 h-5" />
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
                                <table className="w-full text-sm border-collapse">
                                    <thead className="bg-gray-50">
                                        <tr className="divide-x divide-gray-200 border-b border-gray-200">
                                            <th className="px-4 py-3 w-12 text-center">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedRoles.length === roles.length && roles.length > 0}
                                                    onChange={toggleSelectAll}
                                                    className="cursor-pointer"
                                                />
                                            </th>
                                            {[
                                                "Role Name",
                                                "Permission's Description",
                                                "No. of Permissions",
                                                "Actions",
                                            ].map((col) => (
                                                <th
                                                    key={col}
                                                    className="px-4 py-3 font-medium text-gray-600"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span>{col}</span>
                                                        <IconAssets
                                                            name="dots-vertical"
                                                            className="w-4 h-4 text-gray-400 hover:text-gray-700 cursor-pointer"
                                                        />
                                                    </div>
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {roles.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                                                    No roles found. Click "Add New Role" to create one.
                                                </td>
                                            </tr>
                                        ) : (
                                            roles.map((role) => (
                                                <tr
                                                    key={role.id}
                                                    className="divide-x divide-gray-200 border-b border-gray-200 hover:bg-gray-50"
                                                >
                                                    <td className="px-4 py-3 text-center">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedRoles.includes(role.id)}
                                                            onChange={() => toggleRoleSelection(role.id)}
                                                            className="cursor-pointer"
                                                        />
                                                    </td>
                                                    <td className="px-4 py-3 font-medium">{role.name}</td>
                                                    <td className="px-4 py-3 text-gray-600">
                                                        {role.desc || 'No description'}
                                                    </td>
                                                    <td className="px-4 py-3 text-center">{role.count}</td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-3">
                                                            <button
                                                                onClick={() => handleEdit(role)}
                                                                className="text-gray-600 hover:text-blue-600"
                                                                title="Edit Role"
                                                            >
                                                                <IconAssets
                                                                    name="menu 16px"
                                                                    className="w-5 h-5"
                                                                />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(role.id)}
                                                                className="text-gray-600 hover:text-red-600"
                                                                title="Delete Role"
                                                            >
                                                                <IconAssets
                                                                    name="Trash"
                                                                    className="w-5 h-5"
                                                                />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* PAGINATION */}
                    {roles.length > 0 && (
                        <div className="flex justify-between items-center border-t px-4 py-3 text-sm text-gray-600">
                            <button className="px-3 py-1 border rounded hover:bg-gray-100">
                                Previous
                            </button>

                            <div className="flex items-center gap-1">
                                <button className="px-3 py-1 border rounded bg-gray-300">1</button>
                                <button className="px-3 py-1 border rounded hover:bg-gray-100">2</button>
                                <button className="px-3 py-1 border rounded hover:bg-gray-100">3</button>
                                <span className="px-3 py-1">…</span>
                                <button className="px-3 py-1 border rounded hover:bg-gray-100">8</button>
                                <button className="px-3 py-1 border rounded hover:bg-gray-100">9</button>
                                <button className="px-3 py-1 border rounded hover:bg-gray-100">10</button>
                            </div>

                            <button className="px-3 py-1 border rounded hover:bg-gray-100">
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
                />
            )}

            {/* NEW: Manage Permissions Modal */}
            <ManagePermissionsModal
                open={openManagePermissions}
                onClose={() => setOpenManagePermissions(false)}
                permissions={allPermissions}
            />
        </AppLayout>
    );
}