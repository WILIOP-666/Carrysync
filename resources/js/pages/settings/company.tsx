import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import {
    CompanyBreadcrumb,
    BranchCard,
    BranchPagination,
    EditBranchDialog,
    AddBranchDialog,    BranchTabs,    type Branch,
    type FormData,
} from '@/components/company';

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

const branches: Branch[] = [
    {
        id: 1,
        name: 'NipunaPrabiddhiksewa',
        location: 'Gandaki, Pokhara Nepal-33700',
        email: 'info.nipuns@gmail.com',
        phone: '(977) 1234567878',
        tags: [
            { label: 'Head Office', variant: 'warning' },
            { label: 'Home Branch', variant: 'secondary' },
        ],
    },
    {
        id: 2,
        name: 'Lorem ipsum dolor sit',
        location: 'Gandaki, Pokhara Nepal-33700',
        email: 'info.nipuns@gmail.com',
        phone: '(977) 1234567878',
        tags: [{ label: 'Birgunj', variant: 'info' }],
    },
    {
        id: 3,
        name: 'Lorem ipsum dolor sit',
        location: 'Gandaki, Pokhara Nepal-33700',
        email: 'info.nipuns@gmail.com',
        phone: '(977) 1234567878',
        tags: [{ label: 'Pokhara', variant: 'outline' }],
    },
    {
        id: 4,
        name: 'Lorem ipsum dolor sit',
        location: 'Gandaki, Pokhara Nepal-33700',
        email: 'info.nipuns@gmail.com',
        phone: '(977) 1234567878',
        tags: [{ label: 'Pokhara', variant: 'outline' }],
    },
    {
        id: 5,
        name: 'Lorem ipsum dolor sit',
        location: 'Gandaki, Pokhara Nepal-33700',
        email: 'info.nipuns@gmail.com',
        phone: '(977) 1234567878',
        tags: [{ label: 'Nepalgunj', variant: 'destructive' }],
    },
    {
        id: 6,
        name: 'Lorem ipsum dolor sit',
        location: 'Gandaki, Pokhara Nepal-33700',
        email: 'info.nipuns@gmail.com',
        phone: '(977) 1234567878',
        tags: [{ label: 'Kathmandu', variant: 'warning' }],
    },
];

export default function Company() {
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
    const [formData, setFormData] = useState<FormData>({
        companyName: '',
        website: '',
        branchType: '',
        registeredBusinessName: '',
        registrationNumber: '',
        active: true,
        addressType: '',
        address: '',
        country: '',
        state: '',
        city: '',
        zipcode: '',
        contactType: '',
        phoneNumber: '',
        emailType: '',
        emailAddress: '',
    });

    const handleEditClick = (branch: Branch) => {
        setSelectedBranch(branch);
        setFormData({
            companyName: branch.name,
            website: 'Nipunasewa.com',
            branchType: 'Head Office',
            registeredBusinessName: branch.name,
            registrationNumber: '123456789',
            active: true,
            addressType: 'Registered',
            address: branch.location.split(',')[0] || '',
            country: 'Nepal',
            state: 'MADESH PROVINCE',
            city: 'Birgunj',
            zipcode: '44300',
            contactType: 'Phone (Landline)',
            phoneNumber: branch.phone,
            emailType: 'Business',
            emailAddress: branch.email,
        });
        setEditDialogOpen(true);
    };

    const handleSave = () => {
        // Handle save logic here
        console.log('Saving branch:', formData);
        setEditDialogOpen(false);
    };

    const handleAddBranch = () => {
        // Reset form data
        setFormData({
            companyName: '',
            website: '',
            branchType: '',
            registeredBusinessName: '',
            registrationNumber: '',
            active: true,
            addressType: '',
            address: '',
            country: '',
            state: '',
            city: '',
            zipcode: '',
            contactType: '',
            phoneNumber: '',
            emailType: '',
            emailAddress: '',
        });
        setAddDialogOpen(true);
    };

    const handleSaveNewBranch = () => {
        // Handle add new branch logic here
        console.log('Adding new branch:', formData);
        setAddDialogOpen(false);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Company Settings" />

            <div className="flex h-full flex-1 flex-col pl-1 pt-2 bg-gray-200">
                

                {/* Tabs */}
                <Tabs defaultValue="company" className="w-full">
                    <div className="bg-white px-6 py-4 rounded-s">
                        <div className="flex items-center justify-between "> 
                            <CompanyBreadcrumb />
                            <div className="relative w-64">
                                <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    type="search"
                                    placeholder="Search"
                                    className="pl-9"
                                />
                            </div>
                        </div>
                        <TabsList className="mt-4  p-1 rounded-lg h-auto inline-flex">
                            <TabsTrigger 
                                value="company" 
                                className="flex-1 rounded-l-sm border-r-gray-300 py-2.5 px-6 data-[state=active]:bg-white  data-[state=inactive]:bg-gray-200"
                            >
                                Company
                            </TabsTrigger>
                            <TabsTrigger 
                                value="domain" 
                                className="flex-1 rounded-r-sm border-l-gray-300 py-2.5 px-6 data-[state=active]:bg-white  data-[state=inactive]:bg-gray-200"
                            >
                                Domain
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="company" className="">
                        {/* Company Profile Header */}
                        <div className="space-y-2 justify-center px-6 py-4 ">
                            <h2 className="text-lg font-semibold text-primary">
                                Company Profile
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Update company's profile & details here.
                            </p>
                        </div>

                    <div className="flex flex-col gap-6 justify-between bg-white rounded-s ">
                        {/* Branch Filter Tabs */}
                        <BranchTabs
                            branches={branches}
                            onAddBranch={handleAddBranch}
                            onEditBranch={handleEditClick}
                        />
                        </div>
                    </TabsContent>
                    <TabsContent value="domain">
                        <div className="flex h-64 items-center justify-center rounded-lg border border-dashed">
                            <p className="text-muted-foreground">Domain settings coming soon...</p>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
            <EditBranchDialog
                open={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                branch={selectedBranch}
                formData={formData}
                onFormDataChange={setFormData}
                onSave={handleSave}
            />
            <AddBranchDialog
                open={addDialogOpen}
                onOpenChange={setAddDialogOpen}
                formData={formData}
                onFormDataChange={setFormData}
                onSave={handleSaveNewBranch}
            />
        </AppLayout>
    );
}
