import AppLayout from '@/layouts/app-layout';
import applications from '@/routes/applications';
import clients from '@/routes/clients';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import ActivityFeed from '../../components/client/activityFeeds';
import AddApplicationModal from '../../components/client/applicationComponent/addApplication';
import ApplicationsTable from '../../components/client/applicationComponent/application';
import ApplicationDetail from '../../components/client/applicationComponent/applicationDetailComponent/detail';
import DeleteConfirmationDialog from '../../components/client/applicationComponent/deleteConfirmationDialog';
import EditApplicationModal from '../../components/client/applicationComponent/editApplication';
import FilterBar from '../../components/client/filterBar';
import Header from '../../components/client/header';
import Profile from '../../components/client/profileComponent/profile';
import tasks from '@/routes/tasks';
import {FileText, Plus} from 'lucide-react';
import CreateTaskForm from '@/components/client/applicationComponent/applicationDetailComponent/taskComponent/createTaskForm';
import CreateNoteForm from '@/components/client/applicationComponent/applicationDetailComponent/notesComponent/createNotes';

import InterestedServices from './interestedService';
import DocumentsTab from './documentsTab';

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
}

interface Props {
    client: Client;
    applications: Application[];
    workflows: Workflow[];
    partners: Partner[];
    products: Product[];
}

export default function Detail({
    client,
    applications: initialApplications,
    workflows,
    partners,
    products,
}: Props) {
    const [isTaskPanelOpen, setIsTaskPanelOpen] = useState(false);
    const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('Activities');
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedApplication, setSelectedApplication] =
        useState<Application | null>(null);
    const [applicationToDelete, setApplicationToDelete] = useState<
        string | null
    >(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [viewingApplicationDetail, setViewingApplicationDetail] =
        useState(false);

    const [isAddServiceModalOpen, setIsAddServiceModalOpen] = useState(false);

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
        router.delete(applications.destroy(Number(applicationToDelete)).url, {
            onSuccess: () => {
                setIsDeleteDialogOpen(false);
                setApplicationToDelete(null);
            },
            onFinish: () => {
                setIsDeleting(false);
            },
        });
    };

    const handleAddService = () => {
        setIsAddServiceModalOpen(true);
        // Nanti disini logika untuk membuka Modal Add Service
        console.log("Open Add Service Modal");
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
                            {/* Application Details Header Card */}
                            <div className="mb-6 rounded-lg border border-gray-200 bg-white shadow-sm">
                                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                                    <div>
                                        <h2 className="mb-1 text-sm font-semibold text-gray-900">
                                            Application details
                                        </h2>
                                        <div className="flex items-center gap-2 text-sm">
                                            <span className="font-medium text-blue-600">
                                                {selectedApplication.product}
                                            </span>
                                            <span className="text-gray-400">
                                                •
                                            </span>
                                            <span className="font-medium text-blue-600">
                                                {selectedApplication.partner}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={
                                                handleBackToApplicationsList
                                            }
                                            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                        >
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 16 16"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path
                                                    d="M12.6668 8H3.3335M3.3335 8L8.00016 12.6667M3.3335 8L8.00016 3.33333"
                                                    stroke="#667085"
                                                    strokeWidth="1.5"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                            Back
                                        </button>
                                        <button className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                                            Previous
                                        </button>
                                        <button className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700">
                                            Next Stage
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 16 16"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path
                                                    d="M3.3335 8H12.6668M12.6668 8L8.00016 3.33333M12.6668 8L8.00016 12.6667"
                                                    stroke="white"
                                                    strokeWidth="1.5"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </button>
                                        <button className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
                                            Discontinue
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-8 px-6 py-3 text-xs">
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-500">
                                            Workflow:
                                        </span>
                                        <span className="font-medium text-gray-900">
                                            {selectedApplication.workflow}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-500">
                                            Application ID:
                                        </span>
                                        <span className="font-medium text-gray-900">
                                            {selectedApplication.id}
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
                                        <span className="text-gray-500">
                                            Last Updated:
                                        </span>
                                        <span className="font-medium text-gray-900">
                                            {selectedApplication.lastUpdated ||
                                                'N/A'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-500">
                                            Started at:
                                        </span>
                                        <span className="font-medium text-gray-900">
                                            {selectedApplication.startedDate}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Application Detail Component with Second-Level Tabs */}
                            <ApplicationDetail
                                application={selectedApplication}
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
                    // Tidak perlu props onAdd lagi karena sudah dihandle di dalam komponen
                    <InterestedServices services={[]} />
                );
            case 'Documents':
                // Ganti div placeholder lama dengan komponen baru
                return <DocumentsTab />;
            case 'Appointments':
                return (
                    <div className="p-6">
                        Appointments content coming soon...
                    </div>
                );
            case 'Notes & Terms':
                return (
                    <div className="flex justify-center items-center h-90">
                        <div className="text-center">
                            <FileText className="mx-auto mb-4 text-4xl text-grey-400" />
                            <p className="text-xl text-grey-400">No notes & terms available.</p>
                        </div>
                    </div>
                );
            case 'Quotations':
                return (
                    <div className="p-6">Quotations content coming soon...</div>
                );
            case 'Accounts':
                return (
                    <div className="p-6">Accounts content coming soon...</div>
                );
            case 'Profile':
                return <Profile />;
            case 'Conversations':
                return (
                    <div className="p-6">
                        Conversations content coming soon...
                    </div>
                );
            case 'Tasks':
                return (
                <div className="flex justify-center items-center h-90">
                    <div className="text-center">
                        <FileText className="mx-auto mb-4 text-4xl text-grey-400" />
                        <p className="text-xl text-grey-400">No tasks available.</p>
                    </div>
                </div>
                );
            case 'Education':
                return (
                    <div className="p-6">Education content coming soon...</div>
                );
            case 'Other Information':
                return (
                    <div className="p-6">
                        Other Information content coming soon...
                    </div>
                );
            case 'Check-in Logs':
                return (
                    <div className="p-6">
                        Check-in Logs content coming soon...
                    </div>
                );
            default:
                return <div className="p-6">Select a tab to view content</div>;
        }
    };

    return (
        <AppLayout breadcrumbs={[]}>
        <Head title={`${client.name} - Client Details`} />
        <div className="bg-app-bg min-h-screen">
            <Header activeTab={activeTab} onTabChange={setActiveTab} />
            <div className="flex items-center justify-between bg-white border-b border-gray-200">
            {/* FilterBar mengambil sisa ruang yang ada */}
            <div className="flex-1 min-w-0">
                <FilterBar onSearch={setSearchQuery} />
            </div>

            {/* Tombol Add New muncul di sebelah kanan FilterBar */}
            {(activeTab === 'Notes & Terms' || activeTab === 'Tasks') && (
            <div className="pr-6 flex-shrink-0">
                <button 
                    onClick={() => {
                        // Logika langsung di dalam onClick agar lebih aman
                        if (activeTab === 'Tasks') setIsTaskPanelOpen(true);
                        if (activeTab === 'Notes & Terms') setIsNoteModalOpen(true);
                    }}
                    className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 transition-all"
                >
                    <Plus size={18} />
                    <span>Add New</span>
                </button>
            </div>
            )}
        </div>

        <div className="max-w-7xl">{renderTabContent()}</div>
        </div>
        {isTaskPanelOpen && (
            <div className="fixed inset-0 z-[100] flex justify-end">
                {/* Backdrop Gelap */}
                <div 
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" 
                    onClick={() => setIsTaskPanelOpen(false)} 
                />
                
                {/* Panel Konten (Setengah Halaman) */}
                <div className="relative w-[50%] bg-[#EDEDF3] shadow-2xl p-6 h-screen overflow-y-auto animate-in slide-in-from-right duration-300">
                    <CreateTaskForm open={isTaskPanelOpen} onClose={() => setIsTaskPanelOpen(false)} />
                </div>
            </div>
        )}

        {/* 2. Modal Note (Tengah Halaman) */}
        {isNoteModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                {/* Backdrop Gelap */}
                <div 
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" 
                    onClick={() => setIsNoteModalOpen(false)} 
                />
                
                {/* Card Konten (Tengah) */}
                <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-8 animate-in zoom-in-95 duration-200">
                    <CreateNoteForm onClose={() => setIsNoteModalOpen(false)} />
                </div>
            </div>
        )}
    

            {/* Add Application Modal */}
            <AddApplicationModal
                open={isAddModalOpen}
                onOpenChange={setIsAddModalOpen}
                clientId={client.id}
                workflows={workflows}
                partners={partners}
                products={products}
                clients={[client]}
            />

            {/* Edit Application Modal */}
            <EditApplicationModal
                open={isEditModalOpen}
                onOpenChange={setIsEditModalOpen}
                application={selectedApplication}
                workflows={workflows}
                partners={partners}
                products={products}
            />

            {/* Delete Confirmation Dialog */}
            <DeleteConfirmationDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                onConfirm={handleConfirmDelete}
                isDeleting={isDeleting}
            />
        </AppLayout>
    );
}
