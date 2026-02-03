import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FilterStatusType } from './types';

interface ServiceActionsProps {
    setIsAdding: (val: boolean) => void;
    filterStatus: FilterStatusType;
    setFilterStatus: (status: FilterStatusType) => void;
}

const ServiceActions = ({ setIsAdding, filterStatus, setFilterStatus }: ServiceActionsProps) => {
    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <Button onClick={() => setIsAdding(true)} className="bg-[#5c5c9a] hover:bg-[#4a4a8a] text-white shadow-sm font-medium px-6 rounded-md h-10">
                <Plus className="size-5 mr-2" /> Add New
            </Button>
            <div className="flex items-center gap-6 text-sm">
                {(['Active', 'Inactive', 'All'] as const).map((status) => (
                    <button key={status} onClick={() => setFilterStatus(status as FilterStatusType)} className={`font-medium border-b-2 pb-1 transition-colors ${filterStatus === status ? 'text-gray-900 border-gray-900' : 'text-gray-400 border-transparent hover:text-gray-600'}`}>{status}</button>
                ))}
            </div>
        </div>
    );
};

export default ServiceActions;
