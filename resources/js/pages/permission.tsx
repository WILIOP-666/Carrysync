import AppLayout from "@/layouts/app-layout";
import { Head } from "@inertiajs/react";
import { IconAssets } from "@/components/icon-assets";
import { useState } from "react";
import AddRoleModal from "@/components/permissions/AddRoleModal";

export default function Permissions() {
  const roles = [
    { name: "Super Admin", desc: "Test Description", count: 100 },
    { name: "Administrator", desc: "Test Description", count: 50 },
    { name: "Manager", desc: "Test Description", count: 45 },
    { name: "Staff", desc: "Test Description", count: 5 },
    { name: "Editor", desc: "Test Description...", count: 2 },
    { name: "Custom", desc: "Test Description", count: 60 },
  ];

  const [openAddRole, setOpenAddRole] = useState(false);

  return (
    <AppLayout>
      <Head title="Permissions" />

      <div className="flex flex-col gap-6">

        {/* BREADCRUMB + FILTERS                                 */}
        <div className="bg-white p-4 rounded border shadow-sm flex justify-between items-center">
          {/* LEFT — Breadcrumb */}
          <div className="flex items-center gap-2">
            <IconAssets name="team" className="w-5 h-5 text-[#6C63FF]" />
            <span className="text-gray-500">Teams</span>
            <IconAssets name="chevron-left" className="w-4 h-4 text-gray-400" />
            <span className="font-semibold text-gray-800">Permissions</span>
          </div>

          {/* RIGHT — Branch + Date */}
          <div className="flex items-center gap-3">
            <select className="border rounded-md py-2 px-3 text-sm">
              <option>Branch: Kathmandu</option>
            </select>

            <div className="relative">
              <IconAssets
                name="calendar"
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"/>
              <IconAssets
                name="chevron-down"
                className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"/>

              <select
                className="border rounded-md py-2 pl-10 pr-10 text-sm appearance-none"
                defaultValue="" >
                <option value="" disabled hidden>
                  Date
                </option>
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="last7">Last 7 Days</option>
              </select>
            </div>
          </div>
        </div>

        {/* TABLE CONTAINER                                      */}
        <div className="bg-white rounded border border-gray-200 shadow-sm overflow-hidden">

          {/* === Add New Role === */}
          <div className="border-b px-4 py-4 bg-gray-50">
            <button
                onClick={() => setOpenAddRole(true)}
                className="bg-[#4747A4] text-white px-4 py-2 rounded-md flex items-center gap-2 shadow">
                <IconAssets name="plus" className="w-6 h-6" />
                Add New Role
            </button>
          </div>

          {/* SPACING BETWEEN BUTTON & TABLE */}
          <div className="px-4 pb-4 mt-4">

            {/* === TABLE WRAPPER (Rounded + Border) === */}
            <div className="rounded-xl overflow-hidden border border-gray-200">
              <div className="overflow-x-auto">

                <table className="w-full text-sm border-collapse">

                  {/* TABLE HEADER */}
                    <thead className="bg-gray-50">
                        <tr className="divide-x divide-gray-200 border-b border-gray-200">
                            {/* Checkbox */}
                            <th className="px-4 py-3 w-12 text-center">
                            <input type="checkbox" />
                            </th>

                            {[
                            "Role Name",
                            "Permission’s Description",
                            "No. of Permissions",
                            "Actions",
                            ].map((col) => (
                            <th
                                key={col}
                                className="px-4 py-3 font-medium text-gray-600"
                            >
                                <div className="flex items-center justify-between gap-2">
                                <span>{col}</span>

                                {/* Dots / Dropdown icon */}
                                <IconAssets
                                    name="dots-vertical"
                                    className="w-4 h-4 text-gray-400 hover:text-gray-700 cursor-pointer"
                                />
                                </div>
                            </th>
                            ))}
                        </tr>
                    </thead>

                  {/* TABLE BODY */}
                  <tbody>
                    {roles.map((role, index) => (
                      <tr
                        key={index}
                        className="divide-x divide-gray-200 border-b border-gray-200 hover:bg-gray-50 align-top" >
                        {/* Checkbox */}
                        <td className="px-4 py-3 text-center">
                          <input type="checkbox" />
                        </td>
                        {/* Role Name */}
                        <td className="px-4 py-3">{role.name}</td>
                        {/* Description */}
                        <td className="px-4 py-3">{role.desc}</td>
                        {/* Count */}
                        <td className="px-4 py-3">{role.count}</td>
                        {/* Actions */}
                        <td className="px-4 py-3 flex items-center gap-3">
                          <IconAssets
                            name="Trash"
                            className="w-5 h-5 text-gray-600 hover:text-red-600 cursor-pointer" />
                          <IconAssets
                            name="menu 16px"
                            className="w-5 h-5 text-gray-600 hover:text-gray-900 cursor-pointer"/>
                        </td>
                      </tr>
                    ))}

                    {/* Add Details Row */}
                    <tr className="divide-x divide-gray-200 border-b border-gray-200 hover:bg-gray-50 align-top">
                      <td className="px-4 py-3 text-center">
                        <input type="checkbox" disabled />
                      </td>
                      <td className="px-4 py-3 text-gray-400">Add Details</td>
                      <td></td>
                      <td></td>
                      <td></td>
                    </tr>
                  </tbody>

                </table>
              </div>
            </div>
          </div>

          {/* PAGINATION*/}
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

        </div>
      </div>
        <AddRoleModal
        open={openAddRole}
        onClose={() => setOpenAddRole(false)}
        />
    </AppLayout>
  );
}
