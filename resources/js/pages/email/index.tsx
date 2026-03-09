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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { Head, router, usePage } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';

interface EmailAccountWithStatus extends EmailAccount {
    status: 'active' | 'inactive';
    emailSignature?: string;
    sharedUsers?: Array<{
        id: number;
        name: string;
        avatar?: string;
    }>;
}

interface EmailSettingsPageProps {
    accounts?: EmailAccountWithStatus[];
    availableUsers?: Array<{ id: number; name: string }>;
}

export default function EmailSettings() {
    const { accounts: accountsFromServer, availableUsers = [] } =
        usePage<EmailSettingsPageProps>().props;
    const initialAccounts = accountsFromServer ?? [];
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [selectedEmailAccount, setSelectedEmailAccount] =
        useState<EmailAccountWithStatus | null>(null);
    const [accounts, setAccounts] =
        useState<EmailAccountWithStatus[]>(initialAccounts);
    const [selectedTab, setSelectedTab] = useState<
        'all' | 'active' | 'inactive'
    >('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [copiedId, setCopiedId] = useState<number | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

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

    const handleItemsPerPageChange = (newLimit: number) => {
        setItemsPerPage(newLimit);
        setCurrentPage(1);
    };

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
                emailSignature: account.emailSignature || '',
                attachments: [],
            });
            setEditDialogOpen(true);
        }
    };

    const handleToggleStatus = (id: number) => {
        router.patch(`/settings/email/${id}/toggle-status`, undefined, {
            preserveScroll: true,
        });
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
        if (!selectedEmailAccount) {
            return;
        }

        router.put(
            `/settings/email/${selectedEmailAccount.id}`,
            {
                emailId: formData.emailId,
                displayName: formData.displayName,
                enableEmailStatus: formData.enableEmailStatus,
                incomingEmailsRule: formData.incomingEmailsRule,
                selectedUsers: formData.selectedUsers,
                emailSignature: formData.emailSignature,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setEditDialogOpen(false);
                },
            },
        );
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
        router.post(
            '/settings/email',
            {
                emailId: formData.emailId,
                displayName: formData.displayName,
                enableEmailStatus: formData.enableEmailStatus,
                incomingEmailsRule: formData.incomingEmailsRule,
                selectedUsers: formData.selectedUsers,
                emailSignature: formData.emailSignature,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setAddDialogOpen(false);
                    setFormData({
                        emailId: '',
                        displayName: '',
                        enableEmailStatus: false,
                        incomingEmailsRule: 'all',
                        selectedUsers: [],
                        emailSignature: '',
                        attachments: [],
                    });
                },
            },
        );
    };

    const handleDelete = (id: number) => {
        router.delete(`/settings/email/${id}`, {
            preserveScroll: true,
        });
    };

    useEffect(() => {
        setAccounts(initialAccounts);
    }, [initialAccounts]);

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
                <div>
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
                    <div className="flex items-center justify-between bg-white rounded-sm border-b px-6 py-4">
                        <Button variant="default"

                            onClick={handleAddEmailAccount}
                            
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
                    <div className="bg-white h-full px-6 overflow-hidden">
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
                            onDelete={handleDelete}
                            currentPage={currentPage}
                            totalPages={totalPages}
                            startIndex={startIndex}
                            itemsPerPage={itemsPerPage}
                            totalItems={filteredAccounts.length}
                            onPageChange={setCurrentPage}
                            onItemsPerPageChange={handleItemsPerPageChange}
                        />
                    )}
                    </div>
                </div>
            </div>

            <EditEmailAccountDialog
                open={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                emailAccount={selectedEmailAccount}
                formData={formData}
                onFormDataChange={setFormData}
                onSave={handleSave}
                availableUsers={availableUsers}
            />
            <AddEmailAccountDialog
                open={addDialogOpen}
                onOpenChange={setAddDialogOpen}
                formData={formData}
                onFormDataChange={setFormData}
                onSave={handleSaveNewEmailAccount}
                availableUsers={availableUsers}
            />
        </AppLayout>
    );
}
