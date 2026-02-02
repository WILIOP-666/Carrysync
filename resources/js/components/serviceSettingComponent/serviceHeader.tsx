import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { TabType } from './types';

interface ServiceHeaderProps {
    activeTab: TabType;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
}

const ServiceHeader = ({ activeTab, searchQuery, setSearchQuery }: ServiceHeaderProps) => {
    // Determine Title and Description based on Tab
    let title = 'Products & Partners Details';
    let description = 'Manage your Products and Partners Details here.';

    if (activeTab === 'Partners') {
        title = 'Products & Partners Details';
    } else if (activeTab === 'Discontinue') {
        title = 'Discontinued Reasons for Applications'; // Matches the Image
        description = 'Mention reasons to select reasons while discontinuing an application.';
    }

    return (
        <div className="w-full bg-[#F8F8FA] px-8 py-6 border-y border-gray-100 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
                <h2 className="text-xl font-bold text-[#5c5c9a]">
                    {title}
                </h2>
                <p className="text-sm text-gray-500 mt-1">{description}</p>
            </div>
            <div className="relative w-full md:w-[320px]">
                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
                <Input
                    type="search"
                    placeholder="Search..."
                    className="pl-10 h-10 bg-white border-gray-200 focus:border-[#5c5c9a] rounded-lg shadow-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
        </div>
    );
};

export default ServiceHeader;