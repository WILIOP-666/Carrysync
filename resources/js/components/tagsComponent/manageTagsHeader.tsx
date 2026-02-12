import {
    Plus,
    Search,
    Check,
    ChevronDown
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ManageTagsHeaderProps {
    searchQuery: string;
    onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    globalExpand: string;
    setGlobalExpand: (val: string) => void;
    filterStatus: 'Active' | 'Inactive' | 'All';
    setFilterStatus: (val: 'Active' | 'Inactive' | 'All') => void;
    onAddType: () => void;
}

export default function ManageTagsHeader({
    searchQuery,
    onSearchChange,
    globalExpand,
    setGlobalExpand,
    filterStatus,
    setFilterStatus,
    onAddType
}: ManageTagsHeaderProps) {

    // Helper to display current selected view label
    const getDropdownLabel = () => {
        if (globalExpand === 'expand') return 'Expand All';
        if (globalExpand === 'collapse') return 'Collapse All';
        return 'Display View';
    };

    return (
        <>
            {/* BANNER SECTION */}
            <div className="px-6 py-6 bg-[#F4F4F8] border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-[#5c5c9a]">Tag Management</h2>
                    <p className="text-sm text-gray-500 mt-1">Add Custom Tags to Track Status</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative w-64 hidden md:block">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
                        <Input
                            type="search"
                            placeholder="Search"
                            className="pl-9 h-9 bg-white border-gray-200 focus:border-primary transition-all shadow-sm"
                            value={searchQuery}
                            onChange={onSearchChange}
                        />
                    </div>
                    {/* Dropdown Expand/Collapse Section */}
                    <div className="bg-white rounded-md shadow-sm">
                        <DropdownMenu modal={false}>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="w-[140px] h-9 border-gray-200 justify-between font-normal bg-white hover:bg-gray-50 text-gray-700 focus:ring-0"
                                >
                                    {getDropdownLabel()}
                                    <ChevronDown className="ml-2 size-4 opacity-50" />
                                </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end" className="w-[140px]">
                                <DropdownMenuItem
                                    onClick={() => setGlobalExpand('expand')}
                                    className="cursor-pointer justify-between"
                                >
                                    Expand All
                                    {globalExpand === 'expand' && <Check className="size-4" />}
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                    onClick={() => setGlobalExpand('collapse')}
                                    className="cursor-pointer justify-between"
                                >
                                    Collapse All
                                    {globalExpand === 'collapse' && <Check className="size-4" />}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </div>

            {/* ACTION BAR */}
            <div className="px-6 py-4 bg-white border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <Button onClick={onAddType} className="bg-[#5c5c9a] hover:bg-[#4a4a8a] text-white gap-2 shadow-sm">
                    <Plus className="size-4" />
                    Add Type
                </Button>
                <div className="flex items-center gap-6 text-sm font-medium">
                    {['Active', 'Inactive', 'All'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status as any)}
                            className={`pb-1 border-b-2 transition-colors ${filterStatus === status
                                ? status === 'Active' ? 'border-green-500 text-green-600 font-bold'
                                    : status === 'Inactive' ? 'border-red-500 text-red-600 font-bold'
                                        : 'border-gray-500 text-gray-900 font-bold'
                                : 'border-transparent text-gray-400 hover:text-gray-700'
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>
        </>
    );
}
