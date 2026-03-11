import { TabType } from './types';

interface ServiceHeaderProps {
    activeTab: TabType;
    selectedCount?: number;
    onBulkDelete?: () => void;
}

const ServiceHeader = ({ activeTab, selectedCount, onBulkDelete }: ServiceHeaderProps) => {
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
        <div className="w-full bg-crm-grey-backdrop px-8 py-6 border-y border-crm-stroke-light flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
                <h2 className="text-base font-bold text-crm-primary-normal">
                    {title}
                </h2>
                <p className="text-xs text-crm-grey-muted-text mt-1">{description}</p>
            </div>

            {selectedCount !== undefined && selectedCount > 0 && onBulkDelete && activeTab !== 'Discontinue' && (
                <button
                    onClick={onBulkDelete}
                    className="bg-crm-danger-500 text-white px-3 py-1.5 text-xs rounded-md flex items-center gap-2 shadow hover:bg-crm-danger-700"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Delete Selected ({selectedCount})
                </button>
            )}
        </div>
    );
};

export default ServiceHeader;