import AppLayout from '@/layouts/app-layout';
import clients from '@/routes/clients';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import ActivityFeed from '../../components/client/activityFeeds';
import ApplicationsTable from '../../components/client/application';
import FilterBar from '../../components/client/filterBar';
import Header from '../../components/client/header';
import Profile from '../../components/client/profile';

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
    lastUpdated: string;
}

interface Client {
    id: number;
    name: string;
    email: string;
    phone: string;
}

interface Props {
    client: Client;
    applications: Application[];
}

export default function Detail({ client, applications }: Props) {
    const [activeTab, setActiveTab] = useState('Activities');
    const [searchQuery, setSearchQuery] = useState('');

    // Function to render content based on active tab
    const renderTabContent = () => {
        switch (activeTab) {
            case 'Activities':
                return <ActivityFeed />;
            case 'Applications':
                return <ApplicationsTable applications={applications} />;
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
                return <Profile/>;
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
                <Header
                    activeTab={activeTab}
                    onTabChange={setActiveTab}
                />
                <FilterBar onSearch={setSearchQuery} />
                <div className="max-w-7xl">{renderTabContent()}</div>
            </div>
        </AppLayout>
    );
}
