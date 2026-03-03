import { useState, useEffect, useCallback } from 'react';
import Activities from './activities';
import Documents from './document';
import Notes from './notes';
import Tasks from './task';
import CreateNoteModal from '../../../../components/client/applicationComponent/applicationDetailComponent/activitiesComponent/createNoteModal';
import UploadDocumentsModal from '../../../../components/client/applicationComponent/applicationDetailComponent/activitiesComponent/uploadDocumentModal';
import Timeline from '../../../../components/client/applicationComponent/applicationDetailComponent/timeline';

interface ClientInfo {
    id: string;
    name: string;
    email: string;
}

interface Application {
    id: string;
    application_id?: string;
    workflow: string;
    workflow_id?: number;
    product: string;
    product_id?: number;
    partner: string;
    partner_id?: number;
    partnerSubtext?: string;
    salesForecast?: string;
    status: 'In Progress' | 'At halt' | 'Discontinued' | 'Completed';
    raw_status?: string;
    startedDate: string;
    lastUpdated?: string;
    createdAt: string;
    updatedAt: string;
    partnerClientId?: string;
    client?: ClientInfo;
    currentStage?: any;
}

interface ApplicationDetailPageProps {
    application: Application;
    /** Active sub-tab id, read from URL ?appTab=, passed down from parent */
    activeAppTab?: string;
    /** Called when user switches sub-tabs so the parent can sync the URL */
    onAppTabChange?: (tabId: string) => void;
    /** Increment this to force all tabs to re-fetch their data (e.g. after a stage change) */
    refreshTrigger?: number;
}

const TABS = [
    { id: 'activities',       label: 'Activities'       },
    { id: 'documents',        label: 'Documents'        },
    { id: 'task',             label: 'Task'             },
    { id: 'notes',            label: 'Notes'            },
    { id: 'schedule-payment', label: 'Schedule Payment' },
];

const TABS_WITH_TIMELINE = ['activities', 'task'];

export default function ApplicationDetailPage({
    application,
    activeAppTab,
    onAppTabChange,
    refreshTrigger = 0,
}: ApplicationDetailPageProps) {
    const [showNoteModal,   setShowNoteModal]   = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [refreshKey,      setRefreshKey]      = useState(0);

    // Internal state is the source of truth when no parent control is provided,
    // otherwise the parent-controlled `activeAppTab` wins.
    const [internalTab, setInternalTab] = useState<string>(() => {
        // On mount read from URL ?appTab= so the tab survives a page refresh
        const params = new URLSearchParams(window.location.search);
        return params.get('appTab') ?? 'activities';
    });

    const activeTab = activeAppTab ?? internalTab;

    const handleTabChange = useCallback((tabId: string) => {
        setInternalTab(tabId);
        onAppTabChange?.(tabId);
    }, [onAppTabChange]);

    // Keep internal tab in sync when parent pushes a new value (e.g. browser back)
    useEffect(() => {
        if (activeAppTab !== undefined && activeAppTab !== internalTab) {
            setInternalTab(activeAppTab);
        }
    }, [activeAppTab]);

    const handleRefresh = () => setRefreshKey(k => k + 1);

    const appId = application.id || application.application_id || '';
    const showTimeline = TABS_WITH_TIMELINE.includes(activeTab);

    return (
        <div className="">
            <div className="mx-auto">
                <div className="flex gap-6">
                    {/* Main Content — min-w-0 is critical: without it flex children can't shrink below their content size */}
                    <div className={`min-w-0 ${showTimeline ? 'flex-1' : 'w-full'}`}>
                        {/* Tab Navigation */}
                        <div className="rounded-t-lg border border-b-0 border-gray-200 bg-white px-4 py-3">
                            <div className="flex gap-1">
                                {TABS.map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => handleTabChange(tab.id)}
                                        className={`rounded-md px-4 py-2 text-sm transition-colors ${
                                            activeTab === tab.id
                                                ? 'bg-gray-100 font-medium text-gray-900'
                                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                        }`}>
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Tab Content */}
                        <div className="rounded-b-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
                            {activeTab === 'activities' && (
                                <div className="p-6">
                                    <Activities
                                        key={`activities-${refreshKey}-${refreshTrigger}`}
                                        applicationId={appId}
                                        onAddNote={() => setShowNoteModal(true)}
                                        onUpload={() => setShowUploadModal(true)}
                                    />
                                </div>

                            )}

                            {activeTab === 'documents' && (
                                <div className="p-0">
                                    <Documents key={`documents-${refreshTrigger}`} applicationId={appId} />
                                </div>
                            )}

                            {activeTab === 'task' && (
                                <div className="p-0">
                                    <Tasks key={`tasks-${refreshTrigger}`} applicationId={appId} />
                                </div>
                            )}

                            {activeTab === 'notes' && (
                                <div className="p-6 text-gray-600">
                                    <Notes key={`notes-${refreshTrigger}`} applicationId={appId} />
                                </div>
                            )}

                            {activeTab === 'schedule-payment' && (
                                <div className="p-6 text-gray-500 text-sm">
                                    Schedule Payment — coming soon.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Timeline sidebar */}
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