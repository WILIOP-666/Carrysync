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

    // Function to render content based on active tab
    const renderTabContent = () => {
        switch (activeTab) {
            case 'Activities':
                return <ActivityFeed />;
            case 'Applications':
                if (viewingApplicationDetail && selectedApplication) {
                    return (
                        <div>
                            <button
                                onClick={handleBackToApplicationsList}
                                className="mb-4 inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                            >
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M15.8346 10.0003H4.16797M4.16797 10.0003L10.0013 15.8337M4.16797 10.0003L10.0013 4.16699" stroke="currentColor" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                                Back to Applications
                            </button>
                            <ApplicationDetail />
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
                    <div className="p-6">
                        Interested Services coming soon...
                    </div>
                );
            case 'Documents':
                return (
                    <div className="p-6">Documents content coming soon...</div>
                );
            case 'Appointments':
                return (
                    <div className="p-6">
                        Appointments content coming soon...
                    </div>
                );
            case 'Notes & Terms':
                return (
                    <div className="p-6">
                        Notes & Terms content coming soon...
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
                return <div className="p-6">Tasks content coming soon...</div>;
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
                <FilterBar onSearch={setSearchQuery} />
                <div className="max-w-7xl">{renderTabContent()}</div>
            </div>

            {/* Add Application Modal */}
            <AddApplicationModal
                open={isAddModalOpen}
                onOpenChange={setIsAddModalOpen}
                clientId={client.id}
                workflows={workflows}
                partners={partners}
                products={products}
                clients={[client]} // Pass current client for display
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
