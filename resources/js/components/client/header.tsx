import { Mail, MoreHorizontal, Maximize2, X } from "lucide-react";
import { useState } from "react";

const TABS = [
  "Activities",
  "Applications",
  "Interested Services",
  "Documents",
  "Appointments",
  "Notes & Terms",
  "Quotations",
  "Accounts",
  "Profile",
  "Conversations",
  "Tasks",
  "Education",
  "Other Information",
  "Check-in Logs",
];

interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function Header({ activeTab, onTabChange }: HeaderProps) {
  const [scrollPosition, setScrollPosition] = useState(0);

  return (
    <div className="bg-app-bg border-b border-app-border-light shadow-sm">
      {/* User Info Section */}
      <div className="flex items-center gap-6 px-6 py-4 border-b border-app-border-light">
        {/* Left: User Avatar and Info */}
        <div className="flex items-center gap-3 flex-1">
          <img
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Nisha"
            alt="User"
            className="w-10 h-10 rounded-full border-2 border-app-bg-light"
          />
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-app-text truncate">
                Nisha Giri Puri
              </span>
              <svg
                className="w-4 h-4 text-app-text-muted flex-shrink-0"
                viewBox="0 0 18 18"
                fill="none"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M10.5744 1.79332C11.7155 0.652227 13.5656 0.652227 14.7067 1.79332C15.8478 2.93441 15.8478 4.78449 14.7067 5.92558L9.01119 11.6211C8.69019 11.9421 8.49415 12.1382 8.27566 12.3086C8.01824 12.5094 7.73971 12.6815 7.445 12.822C7.19486 12.9412 6.93183 13.0288 6.50113 13.1724L4.49665 13.8405L4.0154 14.001C3.58464 14.1446 3.10972 14.0324 2.78865 13.7114C2.46757 13.3903 2.35546 12.9154 2.49905 12.4846L3.32763 9.99889C3.47117 9.56818 3.55883 9.30516 3.67804 9.05502C3.81849 8.76031 3.99063 8.48177 4.19142 8.22435C4.36184 8.00586 4.55789 7.80982 4.87893 7.48882L10.5744 1.79332Z"
                  fill="#979797"
                />
              </svg>
            </div>
            <div className="flex items-center gap-1 text-xs">
              <span className="text-app-link font-medium truncate">
                example@gmail.com
              </span>
              <span className="text-app-text-muted">•</span>
              <span className="text-app-text-muted">+977 1234567898</span>
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs text-app-text-secondary">
            <span>Assignee :</span>
            <img
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Assignee"
              alt="Assignee"
              className="w-6 h-6 rounded-full"
            />
          </div>

          {/* Send Email Button */}
          <button className="flex items-center gap-2 px-4 h-9 rounded-lg bg-app-primary text-white text-xs font-medium hover:opacity-90 transition-opacity">
            <Mail className="w-5 h-5" />
            <span>Send Email</span>
          </button>

          {/* Dropdown button */}
          <button className="flex items-center justify-center h-9 px-3 rounded-lg bg-app-primary text-white hover:opacity-90 transition-opacity border-l border-[#EBEBF8]">
            <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
              <path
                d="M4.99902 7.5L9.99902 12.5L14.999 7.5"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* More options */}
          <button className="text-app-text-muted hover:text-app-text transition-colors">
            <MoreHorizontal className="w-6 h-6" />
          </button>

          {/* Expand */}
          <button className="text-app-text-muted hover:text-app-text transition-colors">
            <Maximize2 className="w-6 h-6" />
          </button>

          {/* Close */}
          <button className="text-app-text-muted hover:text-app-text transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="overflow-x-auto">
        <div className="flex min-w-max px-6">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => onTabChange(tab)}
              className={`px-3 h-14 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? "border-app-success text-app-text"
                  : "border-transparent text-app-text-secondary hover:text-app-text"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
