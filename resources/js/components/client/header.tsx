import { Mail, Maximize2, MoreHorizontal, X } from 'lucide-react';

const TABS = [
    'Activities',
    'Applications',
    'Interested Services',
    'Documents',
    'Appointments',
    'Notes & Terms',
    'Quotations',
    'Accounts',
    'Profile',
    'Conversations',
    'Tasks',
    'Education',
    'Other Information',
    'Check-in Logs',
];

interface HeaderProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
}

export default function Header({ activeTab, onTabChange }: HeaderProps) {
    return (
        <div className="border-b border-gray-200 bg-white shadow-sm">
            {/* User Info Section */}
            <div className="flex items-center gap-4 border-b border-gray-200 px-4 py-3">
                {/* Left: User Avatar and Info */}
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <img
                        src="https://api.dicebear.com/7.x/avataaars/svg?seed=Nisha"
                        alt="User"
                        className="h-9 w-9 flex-shrink-0 rounded-full border-2 border-gray-100"
                    />
                    <div className="flex min-w-0 flex-col">
                        <div className="flex items-center gap-2">
                            <span className="truncate text-xs font-medium text-gray-900">
                                Nisha Giri Puri
                            </span>
                            <svg
                                className="h-3.5 w-3.5 flex-shrink-0 text-gray-400"
                                viewBox="0 0 18 18"
                                fill="none"
                            >
                                <path
                                    fillRule="evenodd"
                                    clipRule="evenodd"
                                    d="M10.5744 1.79332C11.7155 0.652227 13.5656 0.652227 14.7067 1.79332C15.8478 2.93441 15.8478 4.78449 14.7067 5.92558L9.01119 11.6211C8.69019 11.9421 8.49415 12.1382 8.27566 12.3086C8.01824 12.5094 7.73971 12.6815 7.445 12.822C7.19486 12.9412 6.93183 13.0288 6.50113 13.1724L4.49665 13.8405L4.0154 14.001C3.58464 14.1446 3.10972 14.0324 2.78865 13.7114C2.46757 13.3903 2.35546 12.9154 2.49905 12.4846L3.32763 9.99889C3.47117 9.56818 3.55883 9.30516 3.67804 9.05502C3.81849 8.76031 3.99063 8.48177 4.19142 8.22435C4.36184 8.00586 4.55789 7.80982 4.87893 7.48882L10.5744 1.79332Z"
                                    fill="currentColor"
                                />
                            </svg>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px]">
                            <span className="truncate font-medium text-blue-600">
                                example@gmail.com
                            </span>
                            <span className="text-gray-400">•</span>
                            <span className="whitespace-nowrap text-gray-600">
                                +977 1234567898
                            </span>
                        </div>
                    </div>
                </div>

                {/* Right: Actions */}
                <div className="flex flex-shrink-0 items-center gap-3">
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-600">
                        <span>Assignee:</span>
                        <img
                            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Assignee"
                            alt="Assignee"
                            className="h-5 w-5 rounded-full"
                        />
                    </div>

                    {/* Send Email Button */}
                    <button className="flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-[10px] font-medium text-white transition-colors hover:bg-indigo-700">
                        <Mail className="h-4 w-4" />
                        <span>Send Email</span>
                    </button>

                    {/* Dropdown button */}
                    <button className="flex h-8 items-center justify-center rounded-lg border-l border-indigo-500 bg-indigo-600 px-2 text-white transition-colors hover:bg-indigo-700">
                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 20 20"
                            fill="none"
                        >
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
                    <button className="text-gray-400 transition-colors hover:text-gray-600">
                        <MoreHorizontal className="h-5 w-5" />
                    </button>

                    {/* Expand */}
                    <button className="text-gray-400 transition-colors hover:text-gray-600">
                        <Maximize2 className="h-5 w-5" />
                    </button>

                    {/* Close */}
                    <button className="text-gray-400 transition-colors hover:text-gray-600">
                        <X className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Tabs Navigation - Fixed width with scroll */}
            <div className="overflow-x-auto">
                <div className="flex px-4">
                    {TABS.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => onTabChange(tab)}
                            className={`h-12 flex-shrink-0 border-b-2 px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                                activeTab === tab
                                    ? 'border-emerald-500 text-gray-900'
                                    : 'border-transparent text-gray-500 hover:text-gray-900'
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
