import {
    Plus,
    Check,
    ChevronDown
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ManageTagsHeaderProps {
    globalExpand: string;
    setGlobalExpand: (val: string) => void;
    filterStatus: 'Active' | 'Inactive' | 'All';
    setFilterStatus: (val: 'Active' | 'Inactive' | 'All') => void;
    onAddType: () => void;
}

export default function ManageTagsHeader({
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
            <div className="px-6 py-6 bg-crm-grey-backdrop border-b border-crm-stroke-light flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-base font-bold text-crm-primary-normal">Tag Management</h2>
                    <p className="text-xs text-crm-grey-muted-text mt-1">Add Custom Tags to Track Status</p>
                </div>
                <div className="flex items-center gap-3">
                    {/* Dropdown Expand/Collapse Section */}
                    <div className="bg-white rounded-md shadow-sm">
                        <DropdownMenu modal={false}>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="w-[140px] h-9 border-crm-stroke-hard justify-between font-normal bg-white hover:bg-crm-selected-table text-crm-grey-h2 focus:ring-0"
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
            <div className="px-6 py-4 bg-white border-b border-crm-stroke-light flex flex-col md:flex-row md:items-center justify-between gap-4">
                <Button onClick={onAddType} className="bg-crm-primary-normal hover:bg-crm-primary-dark-hover text-white gap-2 shadow-sm">
                    <Plus className="size-4" />
                    Add Type
                </Button>
                <div className="flex items-center gap-6 text-xs font-medium">
                    {['Active', 'Inactive', 'All'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status as any)}
                            className={`pb-1 border-b-2 transition-colors ${filterStatus === status
                                ? status === 'Active' ? 'border-crm-success-500 text-crm-success-600 font-bold'
                                    : status === 'Inactive' ? 'border-crm-danger-500 text-crm-danger-600 font-bold'
                                        : 'border-crm-grey-muted-text text-crm-grey-h1 font-bold'
                                : 'border-transparent text-crm-grey-h5 hover:text-crm-grey-h2'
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
