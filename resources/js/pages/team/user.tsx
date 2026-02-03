import { useState } from "react";
import AppLayout from "@/layouts/app-layout";
import { Head } from "@inertiajs/react";
import { IconAssets } from "@/components/icon-assets";
import { type BreadcrumbItem } from '@/types';
import InviteUserModal, { type UserFormData } from "@/components/permissions/InviteUserModal";

export default function Users() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // BADGE COLOR MAPPING (UI EXACT COLORS)
  const badgeStyles: Record<string, string> = {
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
    orange: "bg-orange-100 text-orange-700",
    yellow: "bg-yellow-100 text-yellow-700",
    blue: "bg-blue-100 text-blue-700",
    purple: "bg-purple-100 text-purple-700",
    gray: "bg-gray-100 text-gray-700",
  };

  // DUMMY DATA
  const [users, setUsers] = useState([
    {
      avatar: "/assets/Avatar1.svg",
      name: "Nisha Giri Puri",
      email: "nisha@nps.com",
      title: "Manager",
      role: { label: "Superadmin", color: "green" },
      branch: { label: "Head Office", color: "orange" },
      status: { label: "Inactive", color: "red" },
    },
    {
      avatar: "/assets/avatar2.svg",
      name: "Paityn Carder",
      email: "tclark@hotmail.com",
      title: "Clerk",
      role: { label: "Admin", color: "red" },
      branch: { label: "Home Branch", color: "yellow" },
      status: { label: "Active", color: "green" },
    },
    {
      avatar: "/assets/avatar3.svg",
      name: "Leo Septimus",
      email: "cgeorge@icloud.com",
      title: "Title",
      role: { label: "Manager", color: "yellow" },
      branch: { label: "Nepalgunj", color: "green" },
      status: { label: "Active", color: "green" },
    },
    {
      avatar: "/assets/avatar1.svg",
      name: "Cooper Aminoff",
      email: "khernandez@gmail.com",
      title: "Title",
      role: { label: "Staff", color: "blue" },
      branch: { label: "Birgunj", color: "yellow" },
      status: { label: "Pending", color: "orange" },
    },
    {
      avatar: "/assets/avatar2.svg",
      name: "Alena Press",
      email: "crobinson@yahoo.com",
      title: "Editor",
      role: { label: "Editor", color: "purple" },
      branch: { label: "Pokhara", color: "gray" },
      status: { label: "Active", color: "green" },
    },
    {
      avatar: "/assets/avatar3.svg",
      name: "Anika Mango",
      email: "nsanchez@yahoo.com",
      title: "Title",
      role: { label: "Viewer", color: "yellow" },
      branch: { label: "Kathmandu", color: "blue" },
      status: { label: "Pending", color: "yellow" },
    },
  ]);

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

  // Handle modal submit
  const handleInviteUser = (userData: UserFormData) => {
    // Map role and branch to colors based on your existing logic
    const roleColorMap: Record<string, string> = {
      Superadmin: "green",
      Admin: "red",
      Manager: "yellow",
      Staff: "blue",
      Editor: "purple",
      Viewer: "yellow",
    };

    const branchColorMap: Record<string, string> = {
      "Head Office": "orange",
      "Home Branch": "yellow",
      Kathmandu: "blue",
      Pokhara: "gray",
      Nepalgunj: "green",
      Birgunj: "yellow",
    };

    const statusColorMap: Record<string, string> = {
      Active: "green",
      Inactive: "red",
      Pending: "orange",
    };

    // Create new user object
    const newUser = {
      avatar: "/assets/avatar1.svg", // Default avatar
      name: userData.name,
      email: userData.email,
      title: userData.title,
      role: {
        label: userData.role,
        color: roleColorMap[userData.role] || "gray",
      },
      branch: {
        label: userData.branch,
        color: branchColorMap[userData.branch] || "gray",
      },
      status: {
        label: userData.status,
        color: statusColorMap[userData.status] || "gray",
      },
    };

    // Add to users list
    setUsers([...users, newUser]);

    // In a real app, you would send this data to your backend:
    // await axios.post('/api/users/invite', userData);

    console.log("New user invited:", userData);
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
            <div className="rounded-xl border border-gray-200 overflow-hidden max-w-full">
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      {[
                        "Name",
                        "Email",
                        "Title",
                        "Role",
                        "Branch",
                        "Status",
                        "Actions",
                      ].map((col) => (
                        <th
                          key={col}
                          className="text-left px-4 py-3 font-medium text-gray-600 whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((user, index) => (
                      <tr
                        key={index}
                        className="hover:bg-gray-50 border-b border-gray-200">
                        <td className="px-4 py-3 flex items-center gap-2">
                          <img
                            src={user.avatar}
                            className="w-8 h-8 rounded-full" />
                          {user.name}
                        </td>

                        <td className="px-4 py-3 text-blue-600">
                          {user.email}
                        </td>

                        <td className="px-4 py-3">{user.title}</td>

                        <td className="px-4 py-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs ${badgeStyles[user.role.color]}`}>
                            {user.role.label}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs ${badgeStyles[user.branch.color]}`}>
                            {user.branch.label}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs ${badgeStyles[user.status.color]}`}>
                            {user.status.label}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-center">
                          <IconAssets
                            name="Edit"
                            className="w-5 h-5 opacity-70 hover:opacity-100 cursor-pointer mx-auto" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* PAGINATION */}
          <div className="flex justify-between items-center border-t px-4 py-3 text-sm text-gray-600">
            <button className="px-3 py-1 border rounded hover:bg-gray-100">
              Previous
            </button>

            <div className="flex items-center gap-1">
              <button className="px-3 py-1 border rounded bg-gray-300">1</button>
              <button className="px-3 py-1 border rounded hover:bg-gray-100">
                2
              </button>
              <button className="px-3 py-1 border rounded hover:bg-gray-100">
                3
              </button>
            </div>

            <button className="px-3 py-1 border rounded hover:bg-gray-100">
              Next
            </button>
          </div>
        </div>
      </div>

      {/* INVITE USER MODAL */}
      <InviteUserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleInviteUser}
      />
    </AppLayout>
  );
}