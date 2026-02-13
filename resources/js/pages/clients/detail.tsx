import AppLayout from '@/layouts/app-layout';
import ClientApplications from '@/routes/client-applications';
import clients from '@/routes/clients';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import ActivityFeed from '../../components/client/activityFeeds';
import AddApplicationModal from '../../components/client/applicationComponent/addApplication';
import ApplicationsTable from './applicationTab/application';
import ApplicationDetail from './applicationTab/applicationDetail/detail';
import DeleteConfirmationDialog from '../../components/client/applicationComponent/deleteConfirmationDialog';
import EditApplicationModal from '../../components/client/applicationComponent/editApplication';
import FilterBar from '../../components/client/filterBar';
import Header from '../../components/client/header';
import Profile from '../../components/client/profileComponent/profile';
import { FileText, Plus } from 'lucide-react';
import CreateTaskForm from '@/components/client/applicationComponent/applicationDetailComponent/taskComponent/createTaskForm';
import CreateNoteForm from '@/components/client/applicationComponent/applicationDetailComponent/notesComponent/createNotesModal';
import CreateAppointmentForm from '@/components/client/applicationComponent/applicationDetailComponent/appointmentComponent/createAppointment';
import AppointmentTable from '@/components/client/applicationComponent/applicationDetailComponent/appointmentComponent/appointmentTable';
import Notes from '@/components/client/applicationComponent/applicationDetailComponent/notesComponent/notesTable';
import Educate from '@/components/client/applicationComponent/applicationDetailComponent/educationComponent/educationTable';
import StageNavigation from '../../components/client/applicationComponent/applicationDetailComponent/activitiesComponent/stageNavigation';

import InterestedServices from './interestedService';
import DocumentsTab from './documentsTab';
import axios from 'axios';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Clients',
        href: clients.index().url,
    },
];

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
    workflow_id?: number;
    partner_id?: number;
    product_id?: number;
    client_id?: number;
    sales_forecast?: string;
    raw_status?: string;
    raw_started_date?: string;
}

interface Client {
    id: number;
    name: string;
    email: string;
    phone: string;
}

interface Workflow { id: number; name: string; }
interface Partner { id: number; name: string; }
interface Product { id: number; name: string; }

// --- INTERFACE UPDATED ---
interface Props {
    client: Client;
    applications: Application[];
    workflows: Workflow[];
    partners: Partner[];
    products: Product[];
    notes: any; 
    // GANTI baris educations: any[]; menjadi ini:
    educations: {
        data: any[];
        links: any[];
        current_page: number;
        last_page: number;
        total: number;
        from: number;
        to: number;
    }; 
    english_scores: any[];
    other_scores: any[];
    master_degree_levels: any[];
    master_institutions: any[];
    master_subject_areas: any[];
    master_english_tests: any[]; 
    master_other_tests: any[];
}

export default function Detail({
    client,
    applications: initialApplications,
    workflows,
    partners,
    products,
    notes,
    educations,
    english_scores = [],
    other_scores = [],
    master_degree_levels = [],
    master_institutions = [],
    master_subject_areas = [],
    master_english_tests= [],
    master_other_tests= [],
    
}: Props) {
    const { url } = usePage();
    // Membaca parameter ?tab= dari URL
    const queryParams = new URLSearchParams(url.split('?')[1]);
    const tabFromUrl = queryParams.get('tab') || 'Activities';

    // State activeTab sekarang mengambil nilai dari URL
    const [activeTab, setActiveTab] = useState(tabFromUrl);

    // Jika URL berubah (misal user klik link pagination), update state tab
    useEffect(() => {
        if (tabFromUrl !== activeTab) {
            setActiveTab(tabFromUrl);
        }
    }, [tabFromUrl]);

    // Fungsi pengganti setActiveTab yang juga mengupdate URL
    const handleTabChange = (tab: string) => {
        setActiveTab(tab);
        router.get(url.split('?')[0], { tab: tab }, { 
            preserveState: true, 
            preserveScroll: true,
            replace: true 
        });
    };
    const [isTaskPanelOpen, setIsTaskPanelOpen] = useState(false);
    const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
    const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
    const [applicationToDelete, setApplicationToDelete] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [viewingApplicationDetail, setViewingApplicationDetail] = useState(false);
    const [isAddServiceModalOpen, setIsAddServiceModalOpen] = useState(false);

    // Stage navigation state
    const [currentStage, setCurrentStage] = useState<any>(null);
    const [canMoveNext, setCanMoveNext] = useState(false);
    const [canMovePrevious, setCanMovePrevious] = useState(false);
    const [stageLoading, setStageLoading] = useState(false);
    const [progress, setProgress] = useState(0);

    const handleEditApplication = (app: Application) => {
        setSelectedApplication(app);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (applicationId: string) => {
        setApplicationToDelete(applicationId);
        setIsDeleteDialogOpen(true);
    };

    const handleViewApplication = (app: Application) => {
        setSelectedApplication(app);
        setViewingApplicationDetail(true);
        setActiveTab('Applications');
    };

    const handleBackToApplicationsList = () => {
        setViewingApplicationDetail(false);
        setSelectedApplication(null);
    };

    const handleConfirmDelete = () => {
        if (!applicationToDelete) return;
        setIsDeleting(true);
        router.delete(`/client-applications/${applicationToDelete}`, {
            onSuccess: () => {
                setIsDeleteDialogOpen(false);
                setApplicationToDelete(null);
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    const handleAddService = () => {
        setIsAddServiceModalOpen(true);
        console.log("Open Add Service Modal");
    };

    // Handle stage changes from StageNavigation component
    const handleStageUpdate = (stageData: any) => {
        setCurrentStage(stageData.current_stage);
        setCanMoveNext(stageData.can_move_next);
        setCanMovePrevious(stageData.can_move_previous);

        // Calculate progress percentage
        if (stageData.stages && stageData.stages.length > 0) {
            const completedStages = stageData.stages.filter((s: any) => s.status === 'completed').length;
            const totalStages = stageData.stages.length;
            const progressPercent = Math.round((completedStages / totalStages) * 100);
            setProgress(progressPercent);
        }
    };

    // Handle next stage click
    const handleNextStage = async () => {
        if (!selectedApplication || stageLoading) return;

        if (!confirm('Are you sure you want to move to the next stage?')) return;

        try {
            setStageLoading(true);
            const response = await axios.post(`/client-applications/${selectedApplication.id}/stages/next`);
            // Success - the StageNavigation component will auto-refresh
        } catch (err: any) {
            console.error('Error moving to next stage:', err);
            alert(err.response?.data?.error || 'Failed to move to next stage');
        } finally {
            setStageLoading(false);
        }
    };

    // Handle previous stage click
    const handlePreviousStage = async () => {
        if (!selectedApplication || stageLoading) return;

        if (!confirm('Are you sure you want to go back to the previous stage?')) return;

        try {
            setStageLoading(true);
            const response = await axios.post(`/client-applications/${selectedApplication.id}/stages/previous`);
            // Success - the StageNavigation component will auto-refresh
        } catch (err: any) {
            console.error('Error moving to previous stage:', err);
            alert(err.response?.data?.error || 'Failed to move to previous stage');
        } finally {
            setStageLoading(false);
        }
    };

    // Function to render content based on active tab
    const renderTabContent = () => {
        switch (activeTab) {
            case 'Activities':
                return <ActivityFeed />;
            case 'Applications':
                if (viewingApplicationDetail && selectedApplication) {
                    return (
                        <div className="px-6 pb-6">
                            <div className="mb-6 rounded-lg border border-gray-200 bg-white shadow-sm">
                                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                                    <div>
                                        <h2 className="mb-1 text-sm font-semibold text-gray-900">Application details</h2>
                                        <div className="flex items-center gap-2 text-sm">
                                            <span className="font-medium text-blue-600">{selectedApplication.product}</span>
                                            <span className="text-gray-400">•</span>
                                            <span className="font-medium text-blue-600">{selectedApplication.partner}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {/* Progress Bar */}
                                        <div className="flex items-center gap-3 border-r border-gray-200 pr-4">
                                            <div className="text-right">
                                                <div className="text-xs text-gray-500">Progress</div>
                                                <div className="text-sm font-semibold text-purple-600">{progress}%</div>
                                            </div>
                                            <div className="h-2 w-32 rounded-full bg-gray-200">
                                                <div
                                                    className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 transition-all duration-300"
                                                    style={{ width: `${progress}%` }}
                                                ></div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={handleBackToApplicationsList}
                                            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                        >
                                            Back
                                        </button>
                                        <button
                                            onClick={handlePreviousStage}
                                            disabled={!canMovePrevious || stageLoading}
                                            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Previous
                                        </button>
                                        <button
                                            onClick={handleNextStage}
                                            disabled={!canMoveNext || stageLoading}
                                            className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {stageLoading ? 'Loading...' : 'Next Stage'}
                                        </button>
                                        <button className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
                                            Discontinue
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-8 px-6 py-3 text-xs">
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-500">Workflow:</span>
                                        <span className="font-medium text-gray-900">{selectedApplication.workflow}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-500">Application ID:</span>
                                        <span className="font-medium text-gray-900">{selectedApplication.id}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-500">Current Stage:</span>
                                        <span className="font-medium text-gray-900">
                                            {currentStage?.name || 'Loading...'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-500">
                                            Status:
                                        </span>
                                        <span
                                            className={`font-medium ${selectedApplication.status ===
                                                'Completed'
                                                ? 'text-green-600'
                                                : selectedApplication.status ===
                                                    'In Progress'
                                                    ? 'text-blue-600'
                                                    : selectedApplication.status ===
                                                        'At halt'
                                                        ? 'text-yellow-600'
                                                        : 'text-red-600'
                                                }`}
                                        >
                                            {selectedApplication.status}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-500">Last Updated:</span>
                                        <span className="font-medium text-gray-900">{selectedApplication.lastUpdated || 'N/A'}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-500">Started at:</span>
                                        <span className="font-medium text-gray-900">{selectedApplication.startedDate}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Hidden StageNavigation - only for state management */}
                            <div className="hidden">
                                <StageNavigation
                                    applicationId={selectedApplication.id}
                                    onStageChange={handleStageUpdate}
                                    headless={true}
                                />
                            </div>

                            <ApplicationDetail application={selectedApplication} />
                        </div>
                    );
                }
                return (
                    <ApplicationsTable
                        applications={initialApplications}
                        onAddApplication={() => setIsAddModalOpen(true)}
                        onEditApplication={handleEditApplication}
                        onDeleteApplication={handleDeleteClick}
                        onViewApplication={handleViewApplication}
                    />
                );
            case 'Interested Services':
                return <InterestedServices services={[]} />;
            case 'Documents':
                return <DocumentsTab />;
            case 'Appointments':
                const hasData = true;
                return hasData ? (
                    <AppointmentTable />
                ) : (
                    <div className="flex justify-center items-center h-96 bg-white">
                        <div className="text-center">
                            <FileText size={80} className="mx-auto mb-4 text-gray-400 stroke-[1.5]" />
                            <p className="text-xl text-gray-600">No appointment available.</p>
                        </div>
                    </div>
                );
            case 'Notes & Terms':
                // Mengikuti logika yang sama dengan Appointments
                const hasNotesData = true;
                return hasNotesData ? (
                    <Notes />
                ) : (
                    <div className="flex justify-center items-center h-96 bg-white">
                        <div className="text-center">
                            <FileText size={80} className="mx-auto mb-4 text-gray-400 stroke-[1.5]" />
                            <p className="text-xl text-gray-600">No notes & terms available.</p>
                        </div>
                    </div>
                );
            case 'Tasks':
                return (
                    <div className="flex justify-center items-center h-96">
                        <div className="text-center">
                            <FileText size={80} className="mx-auto mb-4 text-gray-400 stroke-[1.5]" />
                            <p className="text-xl text-gray-600">No tasks available.</p>
                        </div>
                    </div>
                );
            // --- EDUCATION TAB UPDATED ---
            case 'Education':
                return (
                    <Educate
                        clientId={client.id}
                        educations={educations} 
                        english_scores={english_scores} 
                        other_scores={other_scores} 
                        master_degree_levels={master_degree_levels}
                        master_institutions={master_institutions}
                        master_subject_areas={master_subject_areas}
                        master_english_tests={master_english_tests}
                        master_other_tests={master_other_tests}
                    />
                );
            case 'Profile':
                return <Profile />;
            default:
                return <div className="p-6">Select a tab to view content</div>;
        }
    };

    return (
        <AppLayout breadcrumbs={[]}>
            <Head title={`${client.name} - Client Details`} />
            <div className="bg-app-bg min-h-screen">
                <Header activeTab={activeTab} onTabChange={handleTabChange} />
                <div className="flex items-center justify-between bg-white border-b border-gray-200">
                    <div className="flex-1 min-w-0">
                        <FilterBar onSearch={setSearchQuery} />
                    </div>

                    {(activeTab === 'Notes & Terms' || activeTab === 'Tasks' || activeTab === 'Appointments') && (
                        <div className="pr-[125px] flex-shrink-0">
                            <button
                                onClick={() => {
                                    if (activeTab === 'Tasks') setIsTaskPanelOpen(true);
                                    if (activeTab === 'Notes & Terms') setIsNoteModalOpen(true);
                                    if (activeTab === 'Appointments') setIsAppointmentModalOpen(true);
                                }}
                                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-800 transition-all"
                            >
                                <Plus size={18} />
                                <span>Add New</span>
                            </button>
                        </div>
                    )}
                </div>

                <div className="max-w-7xl">{renderTabContent()}</div>
            </div>

            {/* Modals for Tasks, Notes, Appointments, and Applications */}
            {isTaskPanelOpen && (
                <div className="fixed inset-0 z-[100] flex justify-end">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={() => setIsTaskPanelOpen(false)} />
                    <div className="relative w-[50%] bg-[#EDEDF3] shadow-2xl p-6 h-screen overflow-y-auto animate-in slide-in-from-right duration-300">
                        <CreateTaskForm open={isTaskPanelOpen} onClose={() => setIsTaskPanelOpen(false)} />
                    </div>
                </div>
            )}

            {isNoteModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={() => setIsNoteModalOpen(false)} />
                    <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-8 animate-in zoom-in-95 duration-200">
                        <CreateNoteForm onClose={() => setIsNoteModalOpen(false)} />
                    </div>
                </div>
            )}

            {isAppointmentModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={() => setIsAppointmentModalOpen(false)} />
                    <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-8 animate-in zoom-in-95 duration-200">
                        <CreateAppointmentForm onClose={() => setIsAppointmentModalOpen(false)} />
                    </div>
                </div>
            )}

            <AddApplicationModal
                open={isAddModalOpen}
                onOpenChange={setIsAddModalOpen}
                clientId={client.id}
                workflows={workflows}
                partners={partners}
                products={products}
                clients={[client]}
            />

            <EditApplicationModal
                open={isEditModalOpen}
                onOpenChange={setIsEditModalOpen}
                application={selectedApplication}
                workflows={workflows}
                partners={partners}
                products={products}
            />

            <DeleteConfirmationDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                onConfirm={handleConfirmDelete}
                isDeleting={isDeleting}
            />
        </AppLayout>
    );
}