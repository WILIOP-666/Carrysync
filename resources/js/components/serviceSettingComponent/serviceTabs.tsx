import { TabType } from './types';

interface ServiceTabsProps {
    activeTab: TabType;
    setActiveTab: (tab: TabType) => void;
}

const ServiceTabs = ({ activeTab, setActiveTab }: ServiceTabsProps) => {
    return (
        <div className="px-8 pt-8 pb-4">
            <div className="inline-flex border border-crm-stroke-light rounded-lg overflow-hidden shadow-sm">
                {(['Products', 'Partners', 'Discontinue'] as const).map((tab, index, arr) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as TabType)}
                        className={`px-6 py-2.5 text-sm font-medium transition-colors focus:outline-none min-w-[120px] cursor-pointer
                            ${activeTab === tab ? 'bg-crm-grey-backdrop text-crm-grey-h1 font-semibold' : 'bg-white text-crm-grey-muted-text hover:bg-crm-hover-table-selection'}
                            ${index !== arr.length - 1 ? 'border-r border-crm-stroke-light' : ''}`}
                    >
                        {tab === 'Discontinue' ? 'Discontinue Reasons' : tab}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ServiceTabs;
