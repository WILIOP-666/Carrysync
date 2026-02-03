import { TabType } from './types';

interface ServiceTabsProps {
    activeTab: TabType;
    setActiveTab: (tab: TabType) => void;
}

const ServiceTabs = ({ activeTab, setActiveTab }: ServiceTabsProps) => {
    return (
        <div className="px-8 pt-8 pb-4">
            <div className="inline-flex border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                {(['Products', 'Partners', 'Discontinue'] as const).map((tab, index, arr) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as TabType)}
                        className={`px-6 py-2.5 text-sm font-medium transition-colors focus:outline-none min-w-[120px] cursor-pointer
                            ${activeTab === tab ? 'bg-gray-100 text-gray-900 font-semibold' : 'bg-white text-gray-600 hover:bg-gray-50'}
                            ${index !== arr.length - 1 ? 'border-r border-gray-200' : ''}`}
                    >
                        {tab === 'Discontinue' ? 'Discontinue Reasons' : tab}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ServiceTabs;
