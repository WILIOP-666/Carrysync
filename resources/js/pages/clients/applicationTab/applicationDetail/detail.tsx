import { useState } from 'react';
import Activities from './activities';
import Documents from './document';
import Notes from './notes';
import { WorkflowTabs } from '../../../../components/client/applicationComponent/applicationDetailComponent/taskComponent/workflowTabs';
import CreateNoteModal from '../../../../components/client/applicationComponent/applicationDetailComponent/activitiesComponent/createNoteModal';
import UploadDocumentsModal from '../../../../components/client/applicationComponent/applicationDetailComponent/activitiesComponent/uploadDocumentModal';
import Timeline from '../../../../components/client/applicationComponent/applicationDetailComponent/timeline';

interface Client {
    name: string;
}

interface Workflow {
    workflow_name: string;
}

interface Application {
    id: string;
    application_id?: string;
    client?: Client;
    workflow?: Workflow;
}

interface ApplicationDetailPageProps {
    application: Application;
}

export default function ApplicationDetailPage({ application }: ApplicationDetailPageProps) {
    const [showNoteModal, setShowNoteModal] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [activeTab, setActiveTab] = useState('activities');

    const tabs = [
        { id: 'activities', label: 'Activities' },
        { id: 'documents', label: 'Documents' },
        { id: 'task', label: 'Task' },
        { id: 'notes', label: 'Notes' },
        { id: 'schedule-payment', label: 'Schedule Payment' },
        { id: 'other-details', label: 'Other Details' },
    ];

    const tabsWithTimeline = ['activities', 'task'];
    const showTimeline = tabsWithTimeline.includes(activeTab);

    const handleRefresh = () => {
        setRefreshKey(prev => prev + 1);
    };

    const appId = application.id || application.application_id || '';

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">
                        Application Details
                    </h1>
                    <p className="text-gray-600">
                        Client: {application.client?.name} |
                        Workflow: {application.workflow?.workflow_name}
                    </p>
                </div>

                <div className="flex gap-6">
                    {/* Main Content Area */}
                    <div className={showTimeline ? 'flex-1' : 'w-full'}>
                        {/* Tab Navigation */}
                        <div className="rounded-t-lg border border-b-0 border-gray-200 bg-white px-4 py-3">
                            <div className="flex gap-1">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`rounded-md px-4 py-2 text-sm transition-colors ${activeTab === tab.id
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
                                <div className="p-0">
                                    {/* Activities Header with Action Buttons */}
                                    <div className="border-b border-gray-200 px-6 py-4">
                                        <div className="flex items-center justify-between">
                                            {/* Left side - Current Stage Display */}
                                            <div className="flex items-center gap-4">
                                                <div className="text-sm">
                                                    <span className="text-gray-500">Current Stage:</span>
                                                    <span className="ml-2 font-medium text-gray-900">Stage will show here</span>
                                                </div>
                                            </div>

                                            {/* Right side - Action Buttons */}
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => setShowNoteModal(true)}
                                                    className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-900"
                                                >
                                                    Add Notes
                                                </button>
                                                <button className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50">
                                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                                        <path d="M17.5 10.8333C17.9602 10.8333 18.3333 10.4602 18.3333 10C18.3333 9.53976 17.9602 9.16667 17.5 9.16667V10.8333ZM2.5 9.16667C2.03976 9.16667 1.66667 9.53976 1.66667 10C1.66667 10.4602 2.03976 10.8333 2.5 10.8333V9.16667ZM17.5 9.16667H2.5V10.8333H17.5V9.16667Z" fill="currentColor" />
                                                    </svg>
                                                </button>
                                                <button className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50">
                                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                                        <circle cx="10" cy="10" r="1.5" fill="currentColor" />
                                                        <circle cx="10" cy="4" r="1.5" fill="currentColor" />
                                                        <circle cx="10" cy="16" r="1.5" fill="currentColor" />
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={() => setShowUploadModal(true)}
                                                    className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50"
                                                >
                                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                                        <path d="M17.5 12.5V13.5C17.5 14.9001 17.5 15.6002 17.2275 16.135C16.9878 16.6054 16.6054 16.9878 16.135 17.2275C15.6002 17.5 14.9001 17.5 13.5 17.5H6.5C5.09987 17.5 4.3998 17.5 3.86502 17.2275C3.39462 16.9878 3.01217 16.6054 2.77248 16.135C2.5 15.6002 2.5 14.9001 2.5 13.5V12.5M14.1667 6.66667L10 2.5M10 2.5L5.83333 6.66667M10 2.5V12.5" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                </button>
                                                <button className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50">
                                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                                        <path d="M6.66667 10H13.3333M10 6.66667V13.3333" stroke="currentColor" strokeWidth="1.66667" strokeLinecap="round" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Activity Timeline Label */}
                                    <div className="border-b border-gray-200 px-6 py-3">
                                        <h3 className="text-sm font-semibold text-gray-900">Activity Timeline</h3>
                                    </div>

                                    {/* Activities Accordion - Full Width */}
                                    <div className="p-6">
                                        <Activities
                                            key={refreshKey}
                                            applicationId={appId}
                                        />
                                    </div>
                                </div>
                            )}

                            {activeTab === 'documents' && (
                                <div className="p-0">
                                    <Documents applicationId={appId} />
                                </div>
                            )}

                            {activeTab === 'task' && (
                                <div className="p-6 text-gray-600">
                                    <WorkflowTabs />
                                </div>
                            )}

                            {activeTab === 'notes' && (
                                <div className="p-6 text-gray-600">
                                    <Notes applicationId={appId} />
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
            </div>

            {/* Modals */}
            <CreateNoteModal
                applicationId={appId}
                isOpen={showNoteModal}
                onClose={() => setShowNoteModal(false)}
                onSuccess={handleRefresh}
            />

            <UploadDocumentsModal
                applicationId={appId}
                isOpen={showUploadModal}
                onClose={() => setShowUploadModal(false)}
                onSuccess={handleRefresh}
            />
        </div>
    );
}