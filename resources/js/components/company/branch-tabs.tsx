import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Building2 } from 'lucide-react';
import { BranchCard, BranchPagination } from '.';
import { Branch } from '@/types/branch';
import { BranchForm, type BranchFormData } from './branch-form';
import { router } from '@inertiajs/react';

const ITEMS_PER_PAGE = 8;

interface BranchTabsProps {
    branches: Branch[];
    myBranch: Branch | null;
    headOfficeBranch: Branch | null;
    onAddBranch: () => void;
    onEditBranch: (branch: Branch) => void;
}

function branchToFormData(branch: Branch): BranchFormData {
    const phones =
        branch.phones && branch.phones.length > 0
            ? branch.phones.map((phone) => ({
                  contact_type: phone.contact_type || '',
                  phone_code: phone.phone_code || '',
                  phone_number: phone.phone_number || '',
                  is_prefered: phone.is_prefered ?? false,
              }))
            : branch.phone_number
              ? [
                    {
                        contact_type: branch.contact_type || '',
                        phone_code: branch.phone_code || '',
                        phone_number: branch.phone_number || '',
                        is_prefered: branch.is_prefered_number ?? false,
                    },
                ]
              : [{ contact_type: '', phone_code: '', phone_number: '', is_prefered: false }];

    const emails =
        branch.emails && branch.emails.length > 0
            ? branch.emails.map((email) => ({
                  email_type: email.email_type || '',
                  email_address: email.email_address || '',
                  is_prefered: email.is_prefered ?? false,
              }))
            : branch.email_address
              ? [
                    {
                        email_type: branch.email_type || '',
                        email_address: branch.email_address || '',
                        is_prefered: branch.is_prefered_email ?? false,
                    },
                ]
              : [{ email_type: '', email_address: '', is_prefered: false }];

    return {
        files: [],
        office_name: branch.office_name || '',
        website: branch.website || '',
        branch_type: branch.branch_type || '',
        registered_business_name: branch.registered_business_name || '',
        registration_number: branch.registration_number || '',
        is_active: branch.is_active ?? true,
        profile_url: branch.profile_url || '',
        address_type: branch.address_type || '',
        is_default: branch.is_default ?? false,
        address: branch.address || '',
        country: branch.country || '',
        state: branch.state || '',
        city: branch.city || '',
        zipcode: branch.zipcode || '',
        phones,
        emails,
    };
}

function buildSubmitData(formData: BranchFormData) {
    return {
        _method: 'PUT',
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
        phones: formData.phones.map((phone) => ({
            contact_type: phone.contact_type || '',
            phone_code: phone.phone_code || '',
            phone_number: phone.phone_number || '',
            is_prefered: phone.is_prefered,
        })),
        emails: formData.emails.map((email) => ({
            email_type: email.email_type || '',
            email_address: email.email_address || '',
            is_prefered: email.is_prefered,
        })),
        ...(formData.files.length > 0 ? { files: formData.files } : {}),
    };
}

function AllBranchesPanel({ branches, onEditBranch }: { branches: Branch[]; onEditBranch: (branch: Branch) => void }) {
    const [currentPage, setCurrentPage] = useState(1);
    const totalPages = Math.max(1, Math.ceil(branches.length / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const pagedBranches = branches.slice(
        (safePage - 1) * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE,
    );

    return (
        <>
            <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2 lg:grid-cols-4">
                {pagedBranches.map((branch) => (
                    <BranchCard
                        key={branch.office_branch_id}
                        branch={branch}
                        onEdit={onEditBranch}
                    />
                ))}
            </div>

            {totalPages > 1 && (
                <BranchPagination
                    currentPage={safePage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                />
            )}
        </>
    );
}

function NoBranchAssigned({ message }: { message: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 space-y-4">
            <div className="rounded-full bg-muted p-4">
                <Building2 className="size-8 text-muted-foreground" />
            </div>
            <div className="text-center space-y-1">
                <h3 className="font-semibold text-base text-foreground">{message}</h3>
                <p className="text-sm text-muted-foreground">
                    Please contact your administrator to assign a branch to your account.
                </p>
            </div>
        </div>
    );
}

interface EditableBranchFormProps {
    branch: Branch | null;
    idPrefix: string;
    emptyMessage: string;
}

function EditableBranchForm({ branch, idPrefix, emptyMessage }: EditableBranchFormProps) {
    const [formData, setFormData] = useState<BranchFormData | null>(() =>
        branch ? branchToFormData(branch) : null,
    );
    const [saving, setSaving] = useState(false);

    if (!branch || !formData) {
        return <NoBranchAssigned message={emptyMessage} />;
    }

    const handleSave = () => {
        setSaving(true);

        router.post(`/companys/${branch.office_branch_id}`, buildSubmitData(formData), {
            forceFormData: true,
            onError: (errors) => {
                console.error('Update errors:', errors);
            },
            onFinish: () => {
                setSaving(false);
            },
        });
    };

    const handleCancel = () => {
        setFormData(branchToFormData(branch));
    };

    return (
        <div className="space-y-6">
            <BranchForm
                formData={formData}
                onFormDataChange={setFormData}
                idPrefix={idPrefix}
            />

            <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={handleCancel}>Cancel</Button>
                <Button className="bg-primary" onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>
        </div>
    );
}

export function BranchTabs({ branches, myBranch, headOfficeBranch, onAddBranch, onEditBranch }: BranchTabsProps) {
    return (
        <Tabs defaultValue="all" className="w-full">
            <div className="flex items-center justify-between border-b px-6 py-4">
                <div>
                    <Button
                        className="gap-2 bg-crm-primary-normal text-white hover:bg-crm-primary-dark-hover"
                        onClick={onAddBranch}
                    >
                        <Plus className="size-3" />
                        Add Branch
                    </Button>
                </div>
                <div>
                    <TabsList variant="default" className="gap-4">
                        <TabsTrigger value="all" variant="underline">
                            All Branches
                        </TabsTrigger>
                        <TabsTrigger value="my-branch" variant="underline">
                            My Branch
                        </TabsTrigger>
                        <TabsTrigger value="head-office" variant="underline">
                            Head Office
                        </TabsTrigger>
                    </TabsList>
                </div>
            </div>

            <TabsContent value="all">
                <AllBranchesPanel
                    key={branches.map((branch) => branch.office_branch_id).join('-') || 'empty-branches'}
                    branches={branches}
                    onEditBranch={onEditBranch}
                />
            </TabsContent>

            <TabsContent value="my-branch" className="p-6">
                <EditableBranchForm
                    key={`my-${myBranch?.office_branch_id ?? 'none'}`}
                    branch={myBranch}
                    idPrefix="my-"
                    emptyMessage="No branch assigned to your account"
                />
            </TabsContent>

            <TabsContent value="head-office" className="p-6">
                <EditableBranchForm
                    key={`head-office-${headOfficeBranch?.office_branch_id ?? 'none'}`}
                    branch={headOfficeBranch}
                    idPrefix="ho-"
                    emptyMessage="No head office branch found"
                />
            </TabsContent>
        </Tabs>
    );
}
