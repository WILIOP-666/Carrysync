import {
    AddEmailAccountDialog,
    ContentEmail,
    EditEmailAccountDialog,
    EmailBreadcrumb,
    type EmailAccount,
    type FormData,
} from '@/components/email';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Settings',
        href: '/settings',
    },
    {
        title: 'Email',
        href: '/settings/email',
    },
];

interface EmailAccountWithStatus extends EmailAccount {
    status: 'active' | 'inactive';
    sharedUsers?: Array<{
        id: number;
        name: string;
        avatar?: string;
    }>;
}

const emailAccounts: EmailAccountWithStatus[] = [
    {
        id: 1,
        name: 'Support Team',
        location: 'Gandaki, Pokhara Nepal-33700',
        email: 'support@nipunasewa.com',
        phone: '(977) 1234567878',
        status: 'active',
        sharedUsers: [
            { id: 1, name: 'John Doe', avatar: '' },
            { id: 2, name: 'Jane Smith', avatar: '' },
            { id: 3, name: 'Bob Johnson', avatar: '' },
        ],
        tags: [
            { label: 'Head Office', variant: 'warning' },
            { label: 'Home Branch', variant: 'secondary' },
        ],
    },
    {
        id: 2,
        name: 'Sales Team',
        location: 'Gandaki, Pokhara Nepal-33700',
        email: 'sales@nipunasewa.com',
        phone: '(977) 1234567878',
        status: 'active',
        sharedUsers: [
            { id: 4, name: 'Alice Brown', avatar: '' },
            { id: 5, name: 'Charlie Wilson', avatar: '' },
        ],
        tags: [{ label: 'Birgunj', variant: 'info' }],
    },
    {
        id: 3,
        name: 'Marketing Team',
        location: 'Gandaki, Pokhara Nepal-33700',
        email: 'marketing@nipunasewa.com',
        phone: '(977) 1234567878',
        status: 'inactive',
        sharedUsers: [{ id: 6, name: 'David Lee', avatar: '' }],
        tags: [{ label: 'Pokhara', variant: 'outline' }],
    },
    {
        id: 4,
        name: 'HR Department',
        location: 'Gandaki, Pokhara Nepal-33700',
        email: 'hr@nipunasewa.com',
        phone: '(977) 1234567878',
        status: 'active',
        sharedUsers: [
            { id: 7, name: 'Emma Davis', avatar: '' },
            { id: 8, name: 'Frank Miller', avatar: '' },
            { id: 9, name: 'Grace Taylor', avatar: '' },
            { id: 10, name: 'Henry Anderson', avatar: '' },
        ],
        tags: [{ label: 'Pokhara', variant: 'outline' }],
    },
    {
        id: 5,
        name: 'Finance Team',
        location: 'Gandaki, Pokhara Nepal-33700',
        email: 'finance@nipunasewa.com',
        phone: '(977) 1234567878',
        status: 'inactive',
        sharedUsers: [],
        tags: [{ label: 'Nepalgunj', variant: 'destructive' }],
    },
    {
        id: 6,
        name: 'IT Support',
        location: 'Gandaki, Pokhara Nepal-33700',
        email: 'it@nipunasewa.com',
        phone: '(977) 1234567878',
        status: 'active',
        sharedUsers: [
            { id: 11, name: 'Ivy Martinez', avatar: '' },
            { id: 12, name: 'Jack Robinson', avatar: '' },
        ],
        tags: [{ label: 'Kathmandu', variant: 'warning' }],
    },
];

export default function EmailSettings() {
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [selectedEmailAccount, setSelectedEmailAccount] =
        useState<EmailAccountWithStatus | null>(null);
    const [accounts, setAccounts] =
        useState<EmailAccountWithStatus[]>(emailAccounts);
    const [selectedTab, setSelectedTab] = useState<
        'all' | 'active' | 'inactive'
    >('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const [formData, setFormData] = useState<FormData>({
        emailId: '',
        displayName: '',
        enableEmailStatus: false,
        incomingEmailsRule: 'all',
        selectedUsers: [],
        emailSignature: '',
        attachments: [],
    });

    // Filter accounts based on tab and search
    const filteredAccounts = accounts.filter((account) => {
        const matchesTab =
            selectedTab === 'all' ||
            (selectedTab === 'active' && account.status === 'active') ||
            (selectedTab === 'inactive' && account.status === 'inactive');

        const matchesSearch =
            searchQuery === '' ||
            account.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            account.email.toLowerCase().includes(searchQuery.toLowerCase());

        return matchesTab && matchesSearch;
    });

    // Pagination
    const totalPages = Math.ceil(filteredAccounts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedAccounts = filteredAccounts.slice(
        startIndex,
        startIndex + itemsPerPage,
    );

    const handleEditClick = (emailAccount: EmailAccountWithStatus | any) => {
        const account = accounts.find((a) => a.id === emailAccount.id);
        if (account) {
            setSelectedEmailAccount(account);
            setFormData({
                emailId: account.email,
                displayName: account.name,
                enableEmailStatus: account.status === 'active',
                incomingEmailsRule: 'all',
                selectedUsers: account.sharedUsers || [],
                emailSignature: '',
                attachments: [],
            });
            setEditDialogOpen(true);
        }
    };

    const handleToggleStatus = (id: number) => {
        setAccounts(
            accounts.map((account) =>
                account.id === id
                    ? {
                          ...account,
                          status:
                              account.status === 'active'
                                  ? 'inactive'
                                  : 'active',
                      }
                    : account,
            ),
        );
    };

    const handleCopyEmail = (email: string, id: number) => {
        navigator.clipboard.writeText(email);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedIds(paginatedAccounts.map((account) => account.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id: number, checked: boolean) => {
        if (checked) {
            setSelectedIds([...selectedIds, id]);
        } else {
            setSelectedIds(
                selectedIds.filter((selectedId) => selectedId !== id),
            );
        }
    };

    const handleSave = () => {
        if (selectedEmailAccount) {
            setAccounts(
                accounts.map((account) =>
                    account.id === selectedEmailAccount.id
                        ? {
                              ...account,
                              name: formData.displayName || account.name,
                              email: formData.emailId,
                              status: formData.enableEmailStatus
                                  ? 'active'
                                  : 'inactive',
                              sharedUsers: formData.selectedUsers,
                          }
                        : account,
                ),
            );
        }
        setEditDialogOpen(false);
    };

    const handleAddEmailAccount = () => {
        setFormData({
            emailId: '',
            displayName: '',
            enableEmailStatus: false,
            incomingEmailsRule: 'all',
            selectedUsers: [],
            emailSignature: '',
            attachments: [],
        });
        setAddDialogOpen(true);
    };

    const handleSaveNewEmailAccount = () => {
        const newAccount: EmailAccountWithStatus = {
            id: accounts.length + 1,
            name: formData.displayName || 'New Email Account',
            location: '',
            email: formData.emailId,
            phone: '',
            status: formData.enableEmailStatus ? 'active' : 'inactive',
            sharedUsers: formData.selectedUsers,
            tags: [],
        };
        setAccounts([...accounts, newAccount]);
        setAddDialogOpen(false);
    };

    return (
        <AppLayout breadcrumbs={[]}>
            <Head title="Email Settings" />

            <div className="flex h-full flex-1 flex-col bg-gray-200 pt-2 pl-1">
                {/* Header */}
                <div className="flex justify-between rounded-sm border-b bg-white px-6 pt-2">
                    <EmailBreadcrumb />
                    <div className="relative w-64">
                        <Search className="absolute top-1/3 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search emails..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                </div>
                <div className="roundend-sm bg-white">
                    {/* Title and Actions */}
                    <div className="border-b bg-gray-200 px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold text-primary">
                                    Email Management
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Manage and configure email accounts for your
                                    organization
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Search and Filters */}
                    <div className="flex items-center justify-between rounded-sm border-b px-6 py-4">
                        <Button
                            onClick={handleAddEmailAccount}
                            className="gap-2 bg-cyan-700"
                        >
                            <Plus className="h-4 w-4" />
                            Add New
                        </Button>
                        <Tabs
                            value={selectedTab}
                            onValueChange={(value) =>
                                setSelectedTab(value as any)
                            }
                            className="w-auto"
                        >
                            <TabsList className="h-auto border-0 bg-transparent p-0">
                                <TabsTrigger
                                    value="all"
                                    className="rounded-none border-0 bg-transparent shadow-none data-[state=active]:border-b-2 data-[state=active]:border-b-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                                >
                                    All
                                </TabsTrigger>
                                <TabsTrigger
                                    value="active"
                                    className="rounded-none border-0 bg-transparent shadow-none data-[state=active]:border-b-2 data-[state=active]:border-b-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                                >
                                    Active
                                </TabsTrigger>
                                <TabsTrigger
                                    value="inactive"
                                    className="rounded-none border-0 bg-transparent shadow-none data-[state=active]:border-b-2 data-[state=active]:border-b-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                                >
                                    Inactive
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>

                    {/* Table */}
                    {paginatedAccounts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16">
                            <p className="mb-2 text-lg text-muted-foreground">
                                No email accounts found
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Try adjusting your search or filters
                            </p>
                        </div>
                    ) : (
                        <ContentEmail
                            accounts={paginatedAccounts}
                            selectedIds={selectedIds}
                            copiedId={copiedId}
                            onSelectAll={handleSelectAll}
                            onSelectOne={handleSelectOne}
                            onEditClick={handleEditClick}
                            onToggleStatus={handleToggleStatus}
                            onCopyEmail={handleCopyEmail}
                            currentPage={currentPage}
                            totalPages={totalPages}
                            startIndex={startIndex}
                            itemsPerPage={itemsPerPage}
                            totalItems={filteredAccounts.length}
                            onPageChange={setCurrentPage}
                        />
                    )}
                </div>
            </div>

            <EditEmailAccountDialog
                open={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                emailAccount={selectedEmailAccount}
                formData={formData}
                onFormDataChange={setFormData}
                onSave={handleSave}
            />
            <AddEmailAccountDialog
                open={addDialogOpen}
                onOpenChange={setAddDialogOpen}
                formData={formData}
                onFormDataChange={setFormData}
                onSave={handleSaveNewEmailAccount}
            />
        </AppLayout>
    );
}
