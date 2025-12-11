import {
  Search,
  Filter,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Calendar,
  MoreHorizontal,
} from "lucide-react";
import { useState } from "react";

interface Application {
  id: string;
  workflow: string;
  product: string;
  partner: string;
  partnerSubtext: string;
  salesForecast: string;
  status: "In Progress" | "At halt" | "Discontinued";
  startedDate: string;
}

const mockApplications: Application[] = [
  {
    id: "1",
    workflow: "Visa Service",
    product: "Student Visa(Subclass 500)",
    partner: "Depart. of home affairs",
    partnerSubtext: "Doha",
    salesForecast: "0.00AUD",
    status: "In Progress",
    startedDate: "24-09-023",
  },
  {
    id: "2",
    workflow: "Visa Service",
    product: "Student Visa(Subclass 500)",
    partner: "Depart. of home affairs",
    partnerSubtext: "Branch",
    salesForecast: "0.00AUD",
    status: "At halt",
    startedDate: "24-09-023",
  },
  {
    id: "3",
    workflow: "Visa Service",
    product: "Student Visa(Subclass 500)",
    partner: "Depart. of home affairs",
    partnerSubtext: "Branch",
    salesForecast: "0.00AUD",
    status: "Discontinued",
    startedDate: "24-09-023",
  },
  {
    id: "4",
    workflow: "Visa Service",
    product: "Student Visa(Subclass 500)",
    partner: "Depart. of home affairs",
    partnerSubtext: "Branch",
    salesForecast: "0.00AUD",
    status: "In Progress",
    startedDate: "24-09-023",
  },
];

const getStatusColor = (status: Application["status"]) => {
  switch (status) {
    case "In Progress":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    case "At halt":
      return "bg-amber-50 text-amber-700 border border-amber-200";
    case "Discontinued":
      return "bg-rose-50 text-rose-700 border border-rose-200";
  }
};

export default function ApplicationsTable() {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const totalPages = Math.ceil(mockApplications.length / itemsPerPage);

  const paginatedData = mockApplications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      for (let i = 1; i <= Math.min(5, totalPages); i++) {
        pages.push(i);
      }
      if (totalPages > 5) {
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <>
      {/* Header Section */}
      <div className="border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-medium text-gray-700">
              Applications
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Branch: Kathmandu
              <ChevronDown className="h-4 w-4" />
            </button>
            <button className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              <Calendar className="h-4 w-4" />
              Date
              <ChevronDown className="h-4 w-4" />
            </button>
            <button className="text-gray-400 hover:text-gray-600">
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3 px-6 py-4">
          <div className="relative max-w-xs flex-1">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search Particular"
              className="w-full h-9 pl-9 pr-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <button className="inline-flex items-center gap-2 px-3 py-2 h-9 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="h-4 w-4" />
            Saved Filters
          </button>
          <button className="inline-flex items-center gap-2 px-3 py-2 h-9 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="h-4 w-4" />
            Add New Filters
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-gray-50 px-6 py-6">
        {/* New Application Button */}
        <div className="mb-4">
          <button className="inline-flex items-center gap-2 px-4 py-2 h-9 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors">
            <Plus className="h-4 w-4" />
            New Application
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-xs md:text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-white">
                <th className="px-3 py-3 text-left font-medium whitespace-nowrap text-gray-600 md:px-6">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-gray-300"
                  />
                </th>
                <th className="px-3 py-3 text-left font-medium whitespace-nowrap text-gray-600 md:px-6">
                  Workflow
                </th>
                <th className="px-3 py-3 text-left font-medium whitespace-nowrap text-gray-600 md:px-6 min-w-[200px]">
                  Product
                </th>
                <th className="px-3 py-3 text-left font-medium whitespace-nowrap text-gray-600 md:px-6 min-w-[180px]">
                  Partner
                </th>
                <th className="px-3 py-3 text-left font-medium whitespace-nowrap text-gray-600 md:px-6">
                  Sales Forecast
                </th>
                <th className="px-3 py-3 text-left font-medium whitespace-nowrap text-gray-600 md:px-6">
                  Status
                </th>
                <th className="px-3 py-3 text-left font-medium whitespace-nowrap text-gray-600 md:px-6">
                  Started Date
                </th>
                <th className="px-3 py-3 text-left font-medium whitespace-nowrap text-gray-600 md:px-6">
                  Last Updated
                </th>
                <th className="px-3 py-3 text-left font-medium whitespace-nowrap text-gray-600 md:px-6">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((app) => (
                  <tr
                    key={app.id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-3 py-3 whitespace-nowrap md:px-6">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-gray-300"
                      />
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap md:px-6">
                      <div className="text-sm font-medium text-gray-900">
                        {app.workflow}
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap md:px-6">
                      <div className="text-sm text-gray-900">{app.product}</div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap md:px-6">
                      <div className="text-sm font-medium text-gray-900">
                        {app.partner}
                      </div>
                      <div className="text-xs text-gray-500">
                        {app.partnerSubtext}
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap md:px-6">
                      <div className="text-sm text-gray-900">
                        {app.salesForecast}
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap md:px-6">
                      <button
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          app.status
                        )}`}
                      >
                        {app.status}
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap md:px-6">
                      <div className="text-sm text-gray-900">
                        {app.startedDate}
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap md:px-6">
                      <div className="text-sm text-gray-900">
                        {app.startedDate}
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-center md:px-6">
                      <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                        <MoreVertical className="w-5 h-5 text-gray-400" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={9}
                    className="h-24 px-3 py-3 text-center text-gray-500 md:px-6"
                  >
                    No applications found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 h-9 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors w-full sm:w-auto"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>

          <div className="flex flex-wrap justify-center gap-1">
            {getPageNumbers().map((pageNum, idx) =>
              pageNum === '...' ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="flex items-center px-1 text-gray-500"
                >
                  ...
                </span>
              ) : (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum as number)}
                  className={`h-10 w-10 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === pageNum
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                  }`}
                >
                  {pageNum}
                </button>
              )
            )}
          </div>

          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(totalPages, prev + 1))
            }
            disabled={currentPage === totalPages}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 h-9 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors w-full sm:w-auto"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </>
  );
}