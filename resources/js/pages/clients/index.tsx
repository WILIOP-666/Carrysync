import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import React from 'react';
import AddProspectModal from '@/components/client/addProspectModal';
import EditProspectModal from '@/components/client/editProspectModal';
import HeaderContent from '@/components/ui/header-content';
import type { DateFilterValue, DateRange } from '@/components/ui/header-content';
import TableClient from '@/components/client/table-client';
import type { Client } from '@/components/client/table-client';
import { Button } from '@/components/ui/button';

interface Assignee {
    id: number;
    name: string;
    email: string;
}

interface Branch {
    id: number;
    name: string;
}

interface Props {
    clients: Client[];
    assignees: Assignee[];
    branches: Branch[];
}

export default function ClientIndexPage({ clients, assignees, branches }: Props) {
    const [isProspectModalOpen, setIsProspectModalOpen] = React.useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
    const [selectedClient, setSelectedClient] = React.useState<Client | null>(null);
    const [searchQuery, setSearchQuery] = React.useState('');
    const [selectedBranch, setSelectedBranch] = React.useState('all');
    const [selectedDate, setSelectedDate] = React.useState<DateFilterValue | null>(null);
    const [dateRange, setDateRange] = React.useState<DateRange | null>(null);

    const handleDelete = (clientId: string, clientName: string) => {
        if (confirm(`Are you sure you want to delete ${clientName}?`)) {
            router.delete(`/clients/${clientId}`, {
                onSuccess: () => {
                    console.log('Client deleted successfully');
                },
                onError: (errors) => {
                    console.error('Error deleting client:', errors);
                },
            });
        }
    };

    const handleEdit = (client: Client) => {
        setSelectedClient(client);
        setIsEditModalOpen(true);
    };

    const handleView = (clientId: string) => {
        router.visit(`/clients/${clientId}/detail`);
    };

    const handleBranchChange = (branchId: string) => {
        setSelectedBranch(branchId);
    };

    const handleDateChange = (val: DateFilterValue) => {
        setSelectedDate(val);
        if (val !== 'custom') setDateRange(null);
    };

    const handleDateRangeChange = (range: DateRange) => {
        setDateRange(range);
    };

    return (
        <AppLayout breadcrumbs={[]}>
            <Head title="Clients" />
            <HeaderContent
                title="Clients"
                iconName="client-bold"
                branches={branches?.map(b => ({ office_branch_id: b.id, office_name: b.name }))}
                selectedBranch={selectedBranch}
                onBranchChange={handleBranchChange}
                selectedDate={selectedDate}
                dateRange={dateRange}
                onDateChange={handleDateChange}
                onDateRangeChange={handleDateRangeChange}
            />

            {/* Main Content */}
            <div className="flex flex-col h-full px-6">
                {/* Filters and Search Area */}
                <div className="flex items-center justify-between py-5">
                    <div className="flex items-center justify-between w-full gap-4">
                        {/* Search Bar */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search client..."
                                className="pl-10 w-64 h-9 text-xs border-[#D0D5DD] focus:ring-[#5555B6] focus:border-[#5555B6]"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Button
                            variant="default"
                            className="h-9 text-xs border-[#D0D5DD] focus:ring-[#5555B6] focus:border-[#5555B6]"
                            onClick={() => setIsProspectModalOpen(true)}
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Add Prospect
                        </Button>
                    </div>

                    <div className="flex items-center gap-2">
                        <AddProspectModal
                            open={isProspectModalOpen}
                            onOpenChange={setIsProspectModalOpen}
                            assignees={assignees}
                            branches={branches}
                        />
                    </div>
                </div>

                {/* Table Container */}
                <TableClient 
                    clients={clients}
                    searchQuery={searchQuery}
                    onView={handleView}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            </div>

            {/* Edit Prospect Modal */}
            <EditProspectModal
                open={isEditModalOpen}
                onOpenChange={setIsEditModalOpen}
                client={selectedClient}
                assignees={assignees}
                branches={branches}
            />
        </AppLayout>
    );
}
