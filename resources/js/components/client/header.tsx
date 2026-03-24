import { Mail, Maximize2, MoreHorizontal, X } from 'lucide-react';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useState } from 'react';
import ComposeEmailModal from './applicationComponent/applicationDetailComponent/activitiesComponent/email/ComposeEmailModal';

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

interface Client {
    id: number;
    name: string;
    email: string;
    phone: string;
}

interface HeaderProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
    client: Client;
}

export default function Header({ activeTab, onTabChange, client }: HeaderProps) {
    const [showEmailModal, setShowEmailModal] = useState(false);

    return (
        <div className="border-b border-gray-200 bg-white shadow-sm">
            {/* User Info Section */}
            <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-3">
                <SidebarTrigger className="-ml-4" />
                <div className="h-4 w-px bg-gray-200 mx-0.5" />
                {/* Left: User Avatar and Info */}
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <Avatar className="h-8 w-8 rounded-full">
                        <AvatarFallback>{client.name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-col">
                        <div className="flex items-center gap-2">
                            <span className="truncate text-xs font-medium text-gray-900">
                                {client.name}
                            </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px]">
                            <span className="truncate font-medium text-blue-600">
                                {client.email}
                            </span>
                            <span className="whitespace-nowrap text-gray-600">
                                {client.phone}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Right: Actions */}
                <div className="flex hrink-0 items-center gap-3">
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-600">
                        <span>Assignee:</span>
                        <img
                            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Assignee"
                            alt="Assignee"
                            className="h-5 w-5 rounded-full"
                        />
                    </div>

                    {/* Send Email Button */}
                    <button
                        onClick={() => setShowEmailModal(true)}
                        className="flex h-8 items-center gap-1.5 rounded-md bg-crm-primary-normal px-3 text-xs font-medium text-white transition-colors hover:bg-crm-primary-dark-hover"
                    >
                        <Mail className="h-4 w-4" />
                        <span>Send Email</span>
                    </button>

                </div>
            </div>

            {/* Tabs Navigation - Fixed width with scroll */}
            <div className="overflow-x-auto custom-scrollbar">
                <div className="flex px-4">
                    {TABS.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => onTabChange(tab)}
                            className={`h-12 shrink-0 border-b-2 px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors ${activeTab === tab
                                    ? 'border-crm-primary-normal text-crm-grey-h1'
                                    : 'border-transparent text-crm-grey-h3 hover:text-crm-grey-h1'
                                }`}>
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Compose Email Modal */}
            <ComposeEmailModal
                applicationId="" // Optional for generic client header or pass related ID if available
                isOpen={showEmailModal}
                onClose={() => setShowEmailModal(false)}
            />
        </div>
    );
}
