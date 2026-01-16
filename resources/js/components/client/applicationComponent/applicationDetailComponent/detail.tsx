import { useState } from 'react';
import Activities from './activities';
import Documents from './documentComponent/document';
import Notes from './notesComponent/notes';
import { WorkflowTabs } from './taskComponent/workflowTabs';
import Timeline from './timeline';

interface Application {
    id: string;
    workflow: string;
    product: string;
    partner: string;
    partnerSubtext: string;
    salesForecast: string;
    status: 'In Progress' | 'At halt' | 'Discontinued' | 'Completed';
    startedDate: string;
    lastUpdated?: string;
}

interface ApplicationDetailProps {
    application: Application;
}

export default function ApplicationDetail({
    application,
}: ApplicationDetailProps) {
    const [activeTab, setActiveTab] = useState('activities');

    const tabs = [
        { id: 'activities', label: 'Activities' },
        { id: 'documents', label: 'Documents' },
        { id: 'task', label: 'Task' },
        { id: 'notes', label: 'Notes' },
        { id: 'schedule-payment', label: 'Schedule Payment' },
        { id: 'other-details', label: 'Other Details' },
    ];

    // Tabs that should show timeline
    const tabsWithTimeline = ['activities', 'task'];
    const showTimeline = tabsWithTimeline.includes(activeTab);

    return (
        <div className="flex gap-6">
            {/* Main Content Area */}
            <div className={showTimeline ? 'flex-1' : 'w-full'}>
                {/* Second-Level Tab Navigation */}
                <div className="rounded-t-lg border border-b-0 border-gray-200 bg-white px-4 py-3">
                    <div className="flex gap-1">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`rounded-md px-4 py-2 text-sm transition-colors ${
                                    activeTab === tab.id
                                        ? 'bg-gray-100 font-medium text-gray-900'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tab Content */}
                <div className="rounded-b-lg border border-gray-200 bg-white shadow-sm">
                    {activeTab === 'activities' && (
                        <div className="p-6">
                            <Activities />
                        </div>
                    )}

                    {activeTab === 'documents' && (
                        <div className="p-0">
                            <Documents />
                        </div>
                    )}

                    {activeTab === 'task' && (
                        <div className="p-0">
                            <WorkflowTabs
                                activeTab={activeTab}
                                setActiveTab={setActiveTab}
                            />
                        </div>
                    )}

                    {activeTab === 'notes' && (
                        <div className="p-6">
                            <Notes />
                        </div>
                    )}

                    {activeTab === 'schedule-payment' && (
                        <div className="p-6 text-gray-600">
                            Schedule Payment tab - Coming soon...
                        </div>
                    )}

                    {activeTab === 'other-details' && (
                        <div className="p-6 text-gray-600">
                            Other Details tab - Coming soon...
                        </div>
                    )}
                </div>
            </div>

            {/* Timeline Sidebar - Only visible for specific tabs */}
            {showTimeline && <Timeline />}
        </div>
    );
}
