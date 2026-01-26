import {
    AddBranchDialog,
    BranchTabs,
    CompanyBreadcrumb,
    EditBranchDialog,
    type BranchFormData,
} from '@/components/company';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { type Branch } from '@/types/branch';
import { Head, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Settings',
        href: '/settings',
    },
    {
        title: 'Company',
        href: '/settings/company',
    },
];

interface Props {
    branches: Branch[];
}

export default function Company({ branches }: Props) {
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);

    const handleEditClick = (branch: Branch) => {
        setSelectedBranch(branch);
        setEditDialogOpen(true);
    };

    const handleSave = (formData: BranchFormData) => {
        if (selectedBranch) {
            console.log(
                'Updating branch:',
                selectedBranch.office_branch_id,
                formData,
            );

            const submitData: Record<string, any> = {
                _method: 'PUT', // Important for Laravel to recognize this as PUT request
                office_name: formData.office_name,
                website: formData.website || '',
                branch_type: formData.branch_type,
                registered_business_name:
                    formData.registered_business_name || '',
                registration_number: formData.registration_number || '',
                is_active: formData.is_active ? 1 : 0,
                profile_url: formData.profile_url || '',
                address_type: formData.address_type || '',
                is_default: formData.is_default ? 1 : 0,
                address: formData.address || '',
                country: formData.country || '',
                state: formData.state || '',
                city: formData.city || '',
                zipcode: formData.zipcode || '',
                contact_type: formData.contact_type || '',
                phone_number: formData.phone_number || '',
                is_prefered_number: formData.is_prefered_number ? 1 : 0,
                email_type: formData.email_type || '',
                email_address: formData.email_address || '',
                is_prefered_email: formData.is_prefered_email ? 1 : 0,
            };

            if (formData.files && formData.files.length > 0) {
                submitData.files = formData.files;
            }

            console.log('Submit data:', submitData);

            // Use POST with _method: PUT for file uploads
            router.post(
                `/companys/${selectedBranch.office_branch_id}`,
                submitData,
                {
                    forceFormData: true,
                    onSuccess: () => {
                        console.log('Branch updated successfully');
                        setEditDialogOpen(false);
                    },
                    onError: (errors) => {
                        console.error('Update errors:', errors);
                        alert(
                            'Failed to update branch. Check console for details.',
                        );
                    },
                },
            );
        }
    };

    const handleAddBranch = () => {
        setSelectedBranch(null);
        setAddDialogOpen(true);
    };

    const handleSaveNewBranch = (formData: BranchFormData) => {
        console.log('Creating new branch with data:', formData);

        // Validate required fields
        if (!formData.office_name || !formData.branch_type) {
            alert(
                'Please fill in all required fields (Company Name and Branch Type)',
            );
            return;
        }

        const submitData: Record<string, any> = {
            office_name: formData.office_name,
            website: formData.website || '',
            branch_type: formData.branch_type,
            registered_business_name: formData.registered_business_name || '',
            registration_number: formData.registration_number || '',
            is_active: formData.is_active ? 1 : 0,
            profile_url: formData.profile_url || '',
            address_type: formData.address_type || '',
            is_default: formData.is_default ? 1 : 0,
            address: formData.address || '',
            country: formData.country || '',
            state: formData.state || '',
            city: formData.city || '',
            zipcode: formData.zipcode || '',
            contact_type: formData.contact_type || '',
            phone_number: formData.phone_number || '',
            is_prefered_number: formData.is_prefered_number ? 1 : 0,
            email_type: formData.email_type || '',
            email_address: formData.email_address || '',
            is_prefered_email: formData.is_prefered_email ? 1 : 0,
        };

        if (formData.files && formData.files.length > 0) {
            submitData.files = formData.files;
        }

        console.log('Submitting data:', submitData);

        router.post('/companys', submitData, {
            forceFormData: true,
            onBefore: () => {
                console.log('Starting request...');
            },
            onSuccess: (page) => {
                console.log('Branch created successfully', page);
                setAddDialogOpen(false);
            },
            onError: (errors) => {
                console.error('Create errors:', errors);
                alert('Failed to create branch. Check console for details.');
            },
            onFinish: () => {
                console.log('Request finished');
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Company Settings" />

            <div className="flex h-full flex-1 flex-col bg-gray-200 pt-2 pl-1">
                <Tabs defaultValue="company" className="w-full">
                    <div className="rounded-s bg-white px-6 py-4">
                        <div className="flex items-center justify-between">
                            <CompanyBreadcrumb />
                            <div className="relative w-64">
                                <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    type="search"
                                    placeholder="Search"
                                    className="pl-9"
                                />
                            </div>
                        </div>
                        <TabsList className="mt-4 inline-flex h-auto rounded-lg p-1">
                            <TabsTrigger
                                value="company"
                                className="flex-1 rounded-l-sm border-r-gray-300 px-6 py-2.5 data-[state=active]:bg-white data-[state=inactive]:bg-gray-200"
                            >
                                Company
                            </TabsTrigger>
                            <TabsTrigger
                                value="domain"
                                className="flex-1 rounded-r-sm border-l-gray-300 px-6 py-2.5 data-[state=active]:bg-white data-[state=inactive]:bg-gray-200"
                            >
                                Domain
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="company" className="">
                        <div className="justify-center space-y-2 px-6 py-4">
                            <h2 className="text-lg font-semibold text-primary">
                                Company Profile
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Update company's profile & details here.
                            </p>
                        </div>

                        <div className="flex flex-col justify-between gap-6 rounded-s bg-white">
                            <BranchTabs
                                branches={branches}
                                onAddBranch={handleAddBranch}
                                onEditBranch={handleEditClick}
                            />
                        </div>
                    </TabsContent>

                    <TabsContent value="domain">
                        <div className="flex h-64 items-center justify-center rounded-lg border border-dashed">
                            <p className="text-muted-foreground">
                                Domain settings coming soon...
                            </p>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            <EditBranchDialog
                open={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                branch={selectedBranch}
                onSave={handleSave}
            />

            <AddBranchDialog
                open={addDialogOpen}
                onOpenChange={setAddDialogOpen}
                onSave={handleSaveNewBranch}
            />
        </AppLayout>
    );
}
