import {
  Search,
  Filter,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import { Button } from "../../components/ui/button";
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
      return "bg-[#ABEFC6] text-[#101828]";
    case "At halt":
      return "bg-[#ABEFC6] text-[#101828]";
    case "Discontinued":
      return "bg-[#FFEAF0] text-[#101828]";
  }
};

export function ApplicationsTable() {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;
  const totalPages = Math.ceil(mockApplications.length / itemsPerPage);

  const paginatedData = mockApplications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Filters Section */}
      <div className="border-b border-[#D0D5DD] p-4 md:p-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 md:gap-4">
          {/* Search */}
          <div className="flex-1 min-w-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#979797]" />
              <input
                type="text"
                placeholder="Search Particular"
                className="w-full pl-9 pr-3 py-2 text-xs md:text-sm border border-[#D0D5DD] rounded-lg bg-[#FBFBFB] text-[#606078] placeholder-[#979797]"
              />
            </div>
          </div>

          {/* Filter Buttons */}
          <div className="flex gap-2 flex-wrap md:flex-nowrap">
            <Button
              variant="outline"
              className="text-xs md:text-sm h-9 px-2 md:px-3 gap-1.5 border-[#D0D5DD] bg-white text-[#344054] hover:bg-gray-50"
            >
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">Saved Filters</span>
            </Button>

            <Button
              variant="outline"
              className="text-xs md:text-sm h-9 px-2 md:px-3 gap-1.5 border-[#D0D5DD] bg-white text-[#344054] hover:bg-gray-50"
            >
              <Filter className="w-4 h-4" />
              <span className="hidden sm:inline">Add New Filters</span>
              <ChevronDown className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* New Application Button */}
        <div className="flex gap-2">
          <Button className="bg-[#6363AE] hover:bg-[#6363AE] text-white text-xs md:text-sm h-9 px-2 md:px-3 gap-1.5">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Application</span>
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-x-auto">
        <table className="w-full border-collapse text-xs md:text-sm">
          <thead>
            <tr className="border-b border-[#EAECF0]">
              <th className="px-3 md:px-6 py-3 text-left border-r border-[#EAECF0]">
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded border-[#D0D5DD]"
                />
              </th>
              <th className="px-3 md:px-6 py-3 text-left border-r border-[#EAECF0] font-normal text-[#475467] whitespace-nowrap">
                Workflow
              </th>
              <th className="px-3 md:px-6 py-3 text-left border-r border-[#EAECF0] font-normal text-[#475467] whitespace-nowrap">
                Product
              </th>
              <th className="px-3 md:px-6 py-3 text-left border-r border-[#EAECF0] font-normal text-[#475467] whitespace-nowrap">
                Partner
              </th>
              <th className="px-3 md:px-6 py-3 text-left border-r border-[#EAECF0] font-normal text-[#475467] whitespace-nowrap">
                Sales Forecast
              </th>
              <th className="px-3 md:px-6 py-3 text-left border-r border-[#EAECF0] font-normal text-[#475467] whitespace-nowrap">
                Status
              </th>
              <th className="px-3 md:px-6 py-3 text-left border-r border-[#EAECF0] font-normal text-[#475467] whitespace-nowrap">
                Started Date
              </th>
              <th className="px-3 md:px-6 py-3 text-left font-normal text-[#475467] whitespace-nowrap">
                Last Updated
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((app, index) => (
              <tr
                key={app.id}
                className="border-b border-[#EAECF0] hover:bg-gray-50 bg-white"
              >
                <td className="px-3 md:px-6 py-3 border-r border-[#EAECF0]">
                  <input
                    type="checkbox"
                    className="w-5 h-5 rounded border-[#D0D5DD]"
                  />
                </td>
                <td className="px-3 md:px-6 py-3 border-r border-[#EAECF0] text-[#101828] font-medium whitespace-nowrap">
                  {app.workflow}
                </td>
                <td className="px-3 md:px-6 py-3 border-r border-[#EAECF0] text-[#101828]">
                  {app.product}
                </td>
                <td className="px-3 md:px-6 py-3 border-r border-[#EAECF0]">
                  <div className="text-[#475467] font-medium">
                    {app.partner}
                  </div>
                  <div className="text-xs text-[#475467]">
                    {app.partnerSubtext}
                  </div>
                </td>
                <td className="px-3 md:px-6 py-3 border-r border-[#EAECF0] text-[#101828]">
                  {app.salesForecast}
                </td>
                <td className="px-3 md:px-6 py-3 border-r border-[#EAECF0]">
                  <button
                    className={`flex items-center gap-2 px-3 py-2 rounded text-xs font-medium ${getStatusColor(
                      app.status
                    )}`}
                  >
                    {app.status}
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </td>
                <td className="px-3 md:px-6 py-3 border-r border-[#EAECF0] text-center text-[#101828]">
                  {app.startedDate}
                </td>
                <td className="px-3 md:px-6 py-3 text-center text-[#101828]">
                  {app.startedDate}
                </td>
                <td className="px-3 md:px-6 py-3 text-[#979797]">
                  <button className="p-1 hover:bg-gray-100 rounded">
                    <MessageCircle className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="border-t border-[#EAECF0] px-4 md:px-6 py-4 flex items-center justify-between gap-4 bg-white flex-wrap md:flex-nowrap">
        <button className="flex items-center gap-2 px-3 py-2 border border-[#D0D5DD] rounded-lg text-xs md:text-sm text-[#344054] hover:bg-gray-50 whitespace-nowrap">
          <ChevronLeft className="w-5 h-5" />
          Previous
        </button>

        <div className="flex gap-1">
          {Array.from({ length: Math.min(10, totalPages) }).map((_, i) => (
            <button
              key={i + 1}
              onClick={() => setCurrentPage(i + 1)}
              className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                currentPage === i + 1
                  ? "bg-[#6363AE] text-white"
                  : "text-[#101828] hover:bg-gray-100"
              }`}
            >
              {i + 1}
            </button>
          ))}
          {totalPages > 10 && (
            <>
              <span className="text-[#101828]">...</span>
              <button className="w-10 h-10 rounded-lg text-sm font-medium text-[#101828] hover:bg-gray-100">
                {totalPages}
              </button>
            </>
          )}
        </div>

        <button className="flex items-center gap-2 px-3 py-2 border border-[#D0D5DD] rounded-lg text-xs md:text-sm text-[#344054] hover:bg-gray-50 whitespace-nowrap">
          Next
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
