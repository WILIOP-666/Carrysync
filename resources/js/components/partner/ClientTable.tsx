import { ChevronUp, ChevronDown, MoreVertical } from "lucide-react";

interface ClientRow {
  id: string;
  name: string;
  assignee: string;
  product: string;
  workflow: string[];
  currentStage: string;
  status: string[];
  addedOn: string;
  lastUpdate: string;
}

const clientData: ClientRow[] = [
  {
    id: "1",
    name: "Ram Goyal",
    assignee: "Ram Dhakal",
    product: "Foundation Studies",
    workflow: ["Education-Australia"],
    currentStage: "Visa Decision",
    status: ["2", "1", "2"],
    addedOn: "06-10-2001",
    lastUpdate: "01-15-2025",
  },
  {
    id: "2",
    name: "Hari Prasad",
    assignee: "Ram Dhakal",
    product: "English",
    workflow: ["Education-Australia"],
    currentStage: "Visa Decision",
    status: ["2", "1", "3"],
    addedOn: "07-15-2002",
    lastUpdate: "03-25-2025",
  },
  {
    id: "3",
    name: "Raja Swarnakar",
    assignee: "Ram Dhakal",
    product: "Name",
    workflow: ["Education-Australia"],
    currentStage: "Visa Decision",
    status: ["5", "1", "3"],
    addedOn: "08-20-2003",
    lastUpdate: "04-30-2025",
  },
  {
    id: "4",
    name: "John Cena",
    assignee: "Ram Dhakal",
    product: "Name",
    workflow: ["Offer Letter", "COE(offshore)"],
    currentStage: "Visa Decision",
    status: ["2", "1", "2"],
    addedOn: "09-25-2004",
    lastUpdate: "12-12-2025",
  },
  {
    id: "5",
    name: "Devi Prasad",
    assignee: "Ram Dhakal",
    product: "Name",
    workflow: ["Education-Australia"],
    currentStage: "Visa Decision",
    status: ["1", "1", "3"],
    addedOn: "10-30-2005",
    lastUpdate: "02-20-2025",
  },
  {
    id: "6",
    name: "Smith Aryal",
    assignee: "Ram Dhakal",
    product: "Name",
    workflow: ["Education-Australia"],
    currentStage: "Visa Decision",
    status: ["4", "1", "2"],
    addedOn: "11-04-2006",
    lastUpdate: "05-05-2025",
  },
];

const statusColors = {
  green: "#039855",
  orange: "#FFA43A",
  red: "#DE321A",
  yellow: "#E6DA3D",
};

export function ClientTable() {
  return (
    <div className="bg-white rounded-lg border border-design-border-dark overflow-hidden">
      <div className="px-6 py-4 border-b border-design-border-light">
        <h3 className="text-base font-semibold text-design-text-dark">Client List</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-white">
            <tr className="border-b border-design-border-light">
              <th className="px-6 py-4 text-left text-xs font-normal text-design-text-tertiary font-medium min-w-[150px]">
                <div className="flex items-center gap-1">
                  <span>Client Name</span>
                  <ChevronUp size={13} className="text-design-purple" />
                </div>
              </th>
              <th className="px-6 py-4 text-left text-xs font-normal text-design-text-tertiary font-medium min-w-[140px]">
                Assignee
              </th>
              <th className="px-6 py-4 text-left text-xs font-normal text-design-text-tertiary font-medium min-w-[130px]">
                <div className="flex items-center gap-1">
                  <span>Product</span>
                  <ChevronUp size={13} className="text-design-purple" />
                </div>
              </th>
              <th className="px-6 py-4 text-left text-xs font-normal text-design-text-tertiary font-medium min-w-[160px]">
                <div className="flex items-center gap-1">
                  <span>Workflow</span>
                  <ChevronUp size={13} className="text-design-purple" />
                </div>
              </th>
              <th className="px-6 py-4 text-left text-xs font-normal text-design-text-tertiary font-medium min-w-[140px]">
                <div className="flex items-center gap-1">
                  <span>Current Stage</span>
                  <ChevronUp size={13} className="text-design-purple" />
                </div>
              </th>
              <th className="px-6 py-4 text-left text-xs font-normal text-design-text-tertiary font-medium min-w-[100px]">
                Status
              </th>
              <th className="px-6 py-4 text-left text-xs font-normal text-design-text-tertiary font-medium min-w-[120px]">
                Added on
              </th>
              <th className="px-6 py-4 text-left text-xs font-normal text-design-text-tertiary font-medium min-w-[130px]">
                Last Update
              </th>
            </tr>
          </thead>
          <tbody>
            {clientData.map((row) => (
              <tr key={row.id} className="border-b border-design-border-light hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-design-text-dark font-medium text-sm">{row.name}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600" />
                    <span className="text-design-text-dark font-medium text-xs">{row.assignee}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-design-text-dark text-sm">{row.product}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-1 flex-wrap max-w-sm">
                    {row.workflow.map((w, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center px-2 py-1 rounded-md border border-design-border-dark bg-white text-xs text-design-text-secondary"
                      >
                        {w}
                        {i === 0 && <span className="ml-1">×</span>}
                      </span>
                    ))}
                    {row.workflow.length > 1 && (
                      <span className="text-xs text-design-text-secondary">+1</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-design-text-dark text-sm">{row.currentStage}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-1">
                    {row.status.map((s, i) => (
                      <div
                        key={i}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium border-2 border-white"
                        style={{
                          backgroundColor:
                            i === 0
                              ? statusColors.green
                              : i === 1
                                ? statusColors.orange
                                : statusColors.red,
                        }}
                      >
                        {s}
                      </div>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4 text-design-text-dark text-sm text-center">{row.addedOn}</td>
                <td className="px-6 py-4 text-design-text-dark text-sm text-center">{row.lastUpdate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
