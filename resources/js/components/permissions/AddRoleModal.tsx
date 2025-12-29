import { useState } from "react";
import { IconAssets } from "@/components/icon-assets";

interface AddRoleModalProps {
  open: boolean;
  onClose: () => void;
}

const GRID =
  "grid-cols-[minmax(300px,2fr)_repeat(4,90px)]";
const CHECKBOX =
  "h-4 w-4 accent-[#6363AE] cursor-pointer";

export default function AddRoleModal({
  open,
  onClose,
}: AddRoleModalProps) {
  if (!open) return null;

  const [expandedCRM, setExpandedCRM] = useState(true);

  const crmPermissions = [
    "Clients",
    "Enquiries",
    "Office Check-ins",
    "Services",
    "Partners",
    "Products",
    "Accounts",
    "Invoices",
    "Payments",
  ];

  const otherModules = [
    { name: "HRMS", count: 24 },
    { name: "Accounting", count: 20 },
    { name: "Agrokart", count: 5 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* OVERLAY */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />

      {/* MODAL */}
      <div className="relative bg-white w-[96%] max-w-7xl rounded-lg shadow-lg overflow-hidden">
        {/* HEADER */}
        <div className="flex justify-between items-center px-6 py-4 bg-gray-100 border-b">
          <h2 className="font-semibold text-lg">
            Define Roles & Permissions
          </h2>
          <button onClick={onClose}>
            <IconAssets
              name="Round close"
              className="w-5 h-5 text-gray-500"
            />
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 max-h-[72vh] overflow-y-auto">
          {/* FORM */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="text-sm font-medium">
                Role Name <span className="text-red-500">*</span>
              </label>
              <input className="mt-1 w-full border rounded-md px-3 py-2 text-sm" />
            </div>

            <div>
              <label className="text-sm font-medium">
                Copy Permission from
              </label>
              <select className="mt-1 w-full border rounded-md px-3 py-2 text-sm">
                <option>Select a Parent role</option>
              </select>
            </div>

            <div className="col-span-2">
              <label className="text-sm font-medium">
                Permission Description
              </label>
              <input className="mt-1 w-full border rounded-md px-3 py-2 text-sm" />
              <p className="text-xs text-gray-400 mt-1">
                * Max 10 words
              </p>
            </div>
          </div>

          {/* HEADER */}
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold">
              Select Permissions
            </h3>
            <button className="text-sm text-gray-500 border rounded px-3 py-1">
              Collapse All
            </button>
          </div>

          {/* TABLE */}
          <div className="border rounded-lg overflow-hidden">
            {/* TABLE HEAD */}
            <div
              className={`grid ${GRID} bg-gray-50 border-b px-4 py-2 text-sm font-medium text-gray-600`}
            >
              <span>Module</span>
              {["Read", "Create", "Update", "Delete"].map(
                (h) => (
                  <span
                    key={h}
                    className="flex items-center justify-center"
                  >
                    {h}
                  </span>
                )
              )}
            </div>

            {/* CRM */}
            <div className="border-b px-4 py-3">
              <div
                className={`grid ${GRID} items-center`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className={CHECKBOX}
                  />
                  <span className="font-medium">
                    CRM
                  </span>
                  <button
                    onClick={() =>
                      setExpandedCRM(!expandedCRM)
                    }
                    className="text-xs text-blue-500"
                  >
                    {expandedCRM
                      ? "Hide"
                      : "Show"}{" "}
                    {crmPermissions.length} Permissions
                  </button>
                </div>

                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-center"
                  >
                    <input
                      type="checkbox"
                      className={CHECKBOX}
                    />
                  </div>
                ))}
              </div>

              {/* CHILD */}
              {expandedCRM && (
                <div className="mt-2">
                  {crmPermissions.map((item) => (
                    <div
                      key={item}
                      className={`grid ${GRID} items-center px-4 py-2 text-sm`}
                    >
                      <div className="pl-10 text-gray-700">
                        {item}
                      </div>

                      {[0, 1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="flex items-center justify-center"
                        >
                          <input
                            type="checkbox"
                            className={CHECKBOX}
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* OTHER MODULES */}
            {otherModules.map((mod) => (
              <div
                key={mod.name}
                className={`grid ${GRID} items-center px-4 py-3 border-b text-sm`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className={CHECKBOX}
                  />
                  <span className="font-medium">
                    {mod.name}
                  </span>
                  <span className="text-xs text-blue-500">
                    Show {mod.count} Permissions
                  </span>
                </div>

                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-center"
                  >
                    <input
                      type="checkbox"
                      className={CHECKBOX}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t">
          <button
            onClick={onClose}
            className="text-sm text-gray-500"
          >
            Cancel
          </button>
          <button className="bg-[#4747A4] text-white px-5 py-2 rounded-md text-sm">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
