interface NavigationProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const tabs = [
  "Applications",
  "Products",
  "Branches",
  "Agreements",
  "Contacts",
  "Notes & Terms",
  "Documents",
  "Appointments",
  "Accounts",
  "Conversations",
  "Tasks",
  "Other Information",
  "Promotions",
];

export function Navigation({ activeTab = "Applications", onTabChange }: NavigationProps) {
  return (
    <div className="bg-white border-b border-design-border-light sticky top-0 z-40">
      <div className="flex h-14 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange?.(tab)}
            className={`px-4 py-3 text-xs font-medium whitespace-nowrap transition-all border-b-2 ${
              activeTab === tab
                ? "text-design-text-secondary border-design-success"
                : "text-design-text-secondary border-transparent hover:text-design-text-dark"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}
