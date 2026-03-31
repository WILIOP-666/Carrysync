import AppointmentTable from '@/components/client/applicationComponent/applicationDetailComponent/appointmentComponent/appointmentTable';
import CreateAppointmentForm from '@/components/client/applicationComponent/applicationDetailComponent/appointmentComponent/createAppointment';
import Educate from '@/components/client/applicationComponent/applicationDetailComponent/educationComponent/educationTable';
import CreateNoteForm from '@/components/client/applicationComponent/applicationDetailComponent/notesComponent/createNotesModal';
import Notes from '@/components/client/applicationComponent/applicationDetailComponent/notesComponent/notesTable';
import CreateTaskForm from '@/components/client/applicationComponent/applicationDetailComponent/taskComponent/createTaskForm';
import ApplicationDetailHeader from '@/components/client/applicationComponent/applicationDetailHeader';
import AppLayout from '@/layouts/app-layout';
import clients from '@/routes/clients';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { FileText, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import ActivityFeed from '../../components/client/activityFeeds';
import AddApplicationModal from '../../components/client/applicationComponent/addApplication';
import StageNavigation from '../../components/client/applicationComponent/applicationDetailComponent/activitiesComponent/stageNavigation';
import DeleteConfirmationDialog from '../../components/client/applicationComponent/deleteConfirmationDialog';
import EditApplicationModal from '../../components/client/applicationComponent/editApplication';
import Header from '../../components/client/header';
import Profile from '../../components/client/profileComponent/profile';
import ApplicationsTable from './applicationTab/application';
import ApplicationDetail from './applicationTab/applicationDetail/detail';
import DocumentsTab from './documentsTab';
import InterestedServices from './interestedService';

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
    partnerSubtext?: string;
    salesForecast?: string;
    status: 'In Progress' | 'At halt' | 'Discontinued' | 'Completed';
    startedDate: string;
    lastUpdated?: string;
    createdAt: string;
    updatedAt: string;
    partnerClientId?: string;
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

interface Workflow {
    id: number;
    name: string;
}
interface Partner {
    id: number;
    name: string;
}
interface Product {
    id: number;
    name: string;
    partner_id: number;
}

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
    master_subject_areas: any[];
    master_subjects: any[];
    master_score_types: any[];
    master_english_tests: any[]; 
    master_other_tests: any[];
    interestedServices: any[];
    officeBranches: any[];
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
    master_subject_areas = [],
    master_subjects = [],
    master_score_types = [],
    master_english_tests= [],
    master_other_tests= [],
    interestedServices = [],
    officeBranches = [],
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

    const [isTaskPanelOpen, setIsTaskPanelOpen] = useState(false);
    const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
    const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedApplication, setSelectedApplication] =
        useState<Application | null>(null);
    const [applicationToDelete, setApplicationToDelete] = useState<
        string | null
    >(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [viewingApplicationDetail, setViewingApplicationDetail] = useState(
        () => {
            const params = new URLSearchParams(window.location.search);
            return !!params.get('app');
        },
    );

    // Active sub-tab inside the application detail
    const [activeAppTab, setActiveAppTab] = useState<string>(() => {
        const params = new URLSearchParams(window.location.search);
        return params.get('appTab') ?? 'activities';
    });

    // Stage navigation state
    const [currentStage, setCurrentStage] = useState<any>(null);
    const [canMoveNext, setCanMoveNext] = useState(false);
    const [canMovePrevious, setCanMovePrevious] = useState(false);
    const [stageLoading, setStageLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    // Increment to force StageNavigation + all content tabs to re-fetch after a stage change
    const [refreshKey, setRefreshKey] = useState<number>(0);

    // Restore selectedApplication from URL on initial load
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const appId = params.get('app');
        if (appId && initialApplications.length > 0) {
            const found = initialApplications.find((a) => a.id === appId);
            if (found) setSelectedApplication(found);
        }
    }, [initialApplications]);

    // Listen to browser back/forward (popstate) to sync React state with URL
    useEffect(() => {
        const handlePopState = () => {
            const params = new URLSearchParams(window.location.search);
            const appId = params.get('app');
            const appTab = params.get('appTab') ?? 'activities';
            if (appId) {
                const found = initialApplications.find((a) => a.id === appId);
                setSelectedApplication(found ?? null);
                setViewingApplicationDetail(true);
                setActiveTab('Applications');
                setActiveAppTab(appTab);
            } else {
                setViewingApplicationDetail(false);
                setSelectedApplication(null);
                setActiveAppTab('activities');
            }
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, [initialApplications]);

    // Fungsi pengganti setActiveTab yang juga mengupdate URL
    const handleTabChange = (tab: string) => {
        setActiveTab(tab);
        // Jika pindah ke tab selain Applications, clear application detail state
        if (tab !== 'Applications') {
            setViewingApplicationDetail(false);
            setSelectedApplication(null);
            setActiveAppTab('activities');
        }
        router.get(
            url.split('?')[0],
            { tab },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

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
        setActiveAppTab('activities');
        const basePath = window.location.pathname;
        window.history.pushState(
            null,
            '',
            `${basePath}?tab=Applications&app=${app.id}&appTab=activities`,
        );
    };

    const handleBackToApplicationsList = () => {
        setViewingApplicationDetail(false);
        setSelectedApplication(null);
        setActiveAppTab('activities');
        const basePath = window.location.pathname;
        window.history.pushState(null, '', `${basePath}?tab=Applications`);
    };

    /** Called by ApplicationDetail when user switches its internal tabs */
    const handleAppTabChange = (tabId: string) => {
        setActiveAppTab(tabId);
        const basePath = window.location.pathname;
        const appId = selectedApplication?.id;
        window.history.pushState(
            null,
            '',
            `${basePath}?tab=Applications&app=${appId}&appTab=${tabId}`,
        );
    };

    const handleStageUpdate = (stageData: any) => {
        setCurrentStage(stageData.current_stage);
        setCanMoveNext(stageData.can_move_next);
        setCanMovePrevious(stageData.can_move_previous);
        if (stageData.stages?.length > 0) {
            const done = stageData.stages.filter(
                (s: any) => s.status === 'completed',
            ).length;
            setProgress(Math.round((done / stageData.stages.length) * 100));
        }
    };

    const handleNextStage = async () => {
        if (!selectedApplication || stageLoading) return;
        try {
            setStageLoading(true);
            await axios.post(
                `/client-applications/${selectedApplication.id}/stages/next`,
            );
            setRefreshKey((k) => k + 1); // re-fetch stage nav + all tab content
        } catch (err: any) {
            console.error(
                err.response?.data?.error ?? 'Failed to move to next stage',
            );
            throw err; // re-throw so the header can show error notification
        } finally {
            setStageLoading(false);
        }
    };

    const handlePreviousStage = async () => {
        if (!selectedApplication || stageLoading) return;
        try {
            setStageLoading(true);
            await axios.post(
                `/client-applications/${selectedApplication.id}/stages/previous`,
            );
            setRefreshKey((k) => k + 1); // re-fetch stage nav + all tab content
        } catch (err: any) {
            console.error(
                err.response?.data?.error ?? 'Failed to go to previous stage',
            );
            throw err; // re-throw so the header can show error notification
        } finally {
            setStageLoading(false);
        }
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

    const renderTabContent = () => {
        switch (activeTab) {
            case 'Activities':
                return <ActivityFeed />;
            case 'Applications':
                if (viewingApplicationDetail && selectedApplication) {
                    return (
                        <div className="min-h-screen bg-crm-main-fill-bg/50 px-6 pb-6">
                            {/* Application detail header card */}
                            <ApplicationDetailHeader
                                application={selectedApplication}
                                currentStage={currentStage}
                                progress={progress}
                                canMoveNext={canMoveNext}
                                canMovePrevious={canMovePrevious}
                                stageLoading={stageLoading}
                                onBack={handleBackToApplicationsList}
                                onNextStage={handleNextStage}
                                onPreviousStage={handlePreviousStage}
                            />

                            {/* Hidden stage navigation — key forces re-fetch after stage change */}
                            <div className="hidden">
                                <StageNavigation
                                    key={refreshKey}
                                    applicationId={selectedApplication.id}
                                    onStageChange={handleStageUpdate}
                                    headless={true}
                                />
                            </div>

                            <ApplicationDetail
                                application={selectedApplication}
                                activeAppTab={activeAppTab}
                                onAppTabChange={handleAppTabChange}
                                refreshTrigger={refreshKey}
                            />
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
                return (
                    <InterestedServices
                        services={interestedServices}
                        clientId={client.id}
                        workflows={workflows}
                        partners={partners}
                        products={products}
                        officeBranches={officeBranches}
                    />
                );
            case 'Documents':
                return <DocumentsTab />;
            case 'Appointments':
                const hasData = true;
                return hasData ? (
                    <AppointmentTable />
                ) : (
                    <div className="flex h-96 items-center justify-center bg-white">
                        <div className="text-center">
                            <FileText
                                size={80}
                                className="mx-auto mb-4 stroke-[1.5] text-gray-400"
                            />
                            <p className="text-xl text-gray-600">
                                No appointment available.
                            </p>
                        </div>
                    </div>
                );
            case 'Notes & Terms':
                // Mengikuti logika yang sama dengan Appointments
                const hasNotesData = true;
                return hasNotesData ? (
                    <Notes />
                ) : (
                    <div className="flex h-96 items-center justify-center bg-white">
                        <div className="text-center">
                            <FileText
                                size={80}
                                className="mx-auto mb-4 stroke-[1.5] text-gray-400"
                            />
                            <p className="text-xl text-gray-600">
                                No notes & terms available.
                            </p>
                        </div>
                    </div>
                );
            case 'Tasks':
                return (
                    <div className="flex h-96 items-center justify-center">
                        <div className="text-center">
                            <FileText
                                size={80}
                                className="mx-auto mb-4 stroke-[1.5] text-gray-400"
                            />
                            <p className="text-xl text-gray-600">
                                No tasks available.
                            </p>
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
                        master_subject_areas={master_subject_areas}
                        master_subjects={master_subjects}
                        master_score_types={master_score_types}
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
            <div className="bg-app-bg">
                <Header
                    activeTab={activeTab}
                    onTabChange={handleTabChange}
                    client={client}
                />

                <div className="flex items-center justify-between border-b border-gray-200 bg-white">
                    {(activeTab === 'Notes & Terms' ||
                        activeTab === 'Tasks' ||
                        activeTab === 'Appointments') && (
                        <div className="shrink-0 pr-[125px]">
                            <button
                                onClick={() => {
                                    if (activeTab === 'Tasks')
                                        setIsTaskPanelOpen(true);
                                    if (activeTab === 'Notes & Terms')
                                        setIsNoteModalOpen(true);
                                    if (activeTab === 'Appointments')
                                        setIsAppointmentModalOpen(true);
                                }}
                                className="flex items-center gap-2 rounded-md bg-crm-primary-normal px-4 py-2 text-sm font-medium text-white transition-all hover:bg-crm-primary-dark-hover"
                            >
                                <Plus size={18} />
                                <span>Add New</span>
                            </button>
                        </div>
                    )}
                </div>

                {renderTabContent()}
            </div>

            {/* Create Task Drawer */}
            <CreateTaskForm
                open={isTaskPanelOpen}
                onClose={() => setIsTaskPanelOpen(false)}
                applicationId={selectedApplication?.id ?? ''}
                stageId={currentStage?.id ?? 0}
                stageTitle={currentStage?.name ?? 'General'}
                users={[]}
                onSuccess={() => setIsTaskPanelOpen(false)}
            />

            {isNoteModalOpen && (
                <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                        onClick={() => setIsNoteModalOpen(false)}
                    />
                    <div className="relative w-full max-w-2xl animate-in rounded-2xl bg-white p-8 shadow-2xl duration-200 zoom-in-95">
                        <CreateNoteForm
                            onClose={() => setIsNoteModalOpen(false)}
                            applicationId={selectedApplication?.id ?? ''}
                            isOpen={isNoteModalOpen}
                            onSuccess={() => setIsNoteModalOpen(false)}
                            categories={[
                                'General',
                                'Meeting Notes',
                                'Document Review',
                                'Finance',
                                'Application',
                                'Requirements',
                                'Communication',
                            ]}
                        />
                    </div>
                </div>
            )}

            {isAppointmentModalOpen && (
                <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                        onClick={() => setIsAppointmentModalOpen(false)}
                    />
                    <div className="relative w-full max-w-2xl animate-in rounded-2xl bg-white p-8 shadow-2xl duration-200 zoom-in-95">
                        <CreateAppointmentForm
                            onClose={() => setIsAppointmentModalOpen(false)}
                        />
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
                clients={[client]}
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
