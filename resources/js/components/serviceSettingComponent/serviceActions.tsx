import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FilterStatusType } from './types';

interface ServiceActionsProps {
    setIsAdding: (val: boolean) => void;
    filterStatus: FilterStatusType;
    setFilterStatus: (status: FilterStatusType) => void;
    selectedCount?: number;
    onBulkDelete?: () => void;
}

const ServiceActions = ({ setIsAdding, filterStatus, setFilterStatus, selectedCount, onBulkDelete }: ServiceActionsProps) => {
    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex gap-4 items-center">
                <Button onClick={() => setIsAdding(true)} className="bg-crm-primary-normal hover:bg-crm-primary-dark-hover text-white shadow-sm font-medium px-6 rounded-md h-10">
                    <Plus className="size-5 mr-2" /> Add New
                </Button>
                {selectedCount !== undefined && selectedCount > 0 && onBulkDelete && (
                    <button
                        onClick={onBulkDelete}
                        className="bg-crm-danger-500 text-white px-4 py-2 rounded-md flex items-center gap-2 shadow hover:bg-crm-danger-700 h-10"
                    >
                        {/* Use Lucide Trash instead of IconAssets for standard component import */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg>
                        Delete Selected ({selectedCount})
                    </button>
                )}
            </div>
            <div className="flex items-center gap-6 text-sm">
                {(['Active', 'Inactive', 'All'] as const).map((status) => (
                    <button
                        key={status}
                        onClick={() => setFilterStatus(status)}
                        className={`pb-1 border-b-2 transition-colors ${filterStatus === status
                            ? status === 'Active' ? 'border-crm-success-500 text-crm-success-600 font-bold'
                                : status === 'Inactive' ? 'border-crm-danger-500 text-crm-danger-600 font-bold'
                                    : 'border-crm-stroke-hard text-crm-grey-h1 font-bold'
                            : 'border-transparent text-crm-grey-muted-text hover:text-crm-grey-h2'
                            }`}
                    >
                        {status}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ServiceActions;
