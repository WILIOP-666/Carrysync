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
import FilterPanel from '@/components/client/filterPanel';
import ClientSearchAutocomplete from '@/components/client/ClientSearchAutocomplete';
import type { FilterColumn, SavedFilter } from '@/types/filter';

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
    filterColumns?: FilterColumn[];
    savedFilters?: SavedFilter[];
}

export default function ClientIndexPage({ clients, assignees, branches, filterColumns = [], savedFilters = [] }: Props) {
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
                {/* Filters and Search Area - Single horizontal row like Figma */}
                <div className="flex items-center gap-3 py-5 flex-wrap">
                    {/* Search Bar */}
                    <ClientSearchAutocomplete
                        value={searchQuery}
                        onChange={setSearchQuery}
                        onSearch={(q) => setSearchQuery(q)}
                        className="pl-10 w-56 h-9 text-sm border-[#D0D5DD] rounded-full focus:ring-[#5555B6] focus:border-[#5555B6]"
                    />

                    {/* Smart Filter Panel (renders Saved Filters, badges, Add New Filters, Save Filter, Clear inline) */}
                    {filterColumns.length > 0 && (
                        <FilterPanel
                            columns={filterColumns}
                            savedFilters={savedFilters}
                        />
                    )}

                    {/* Spacer to push Add Prospect to right */}
                    <div className="flex-1" />

                    {/* Add Prospect Button */}
                    <Button
                        variant="default"
                        className="h-9 text-xs flex-shrink-0 bg-[#5555B6] hover:bg-[#4444A0]"
                        onClick={() => setIsProspectModalOpen(true)}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        New Prospects
                    </Button>

                    <AddProspectModal
                        open={isProspectModalOpen}
                        onOpenChange={setIsProspectModalOpen}
                        assignees={assignees}
                        branches={branches}
                    />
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
