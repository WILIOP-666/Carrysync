import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Building2 } from 'lucide-react';
import { BranchCard, BranchPagination } from '.';
import { Branch } from '@/types/branch';
import { BranchForm, type BranchFormData } from './branch-form';
import { router } from '@inertiajs/react';

const ITEMS_PER_PAGE = 6;

interface BranchTabsProps {
    branches: Branch[];
    myBranch: Branch | null;
    headOfficeBranch: Branch | null;
    onAddBranch: () => void;
    onEditBranch: (branch: Branch) => void;
}

/**
 * Convert a Branch (from DB) into BranchFormData (for the BranchForm component).
 */
function branchToFormData(branch: Branch): BranchFormData {
    // Build phones array from the branch's phones relation, falling back to legacy flat fields
    const phones =
        branch.phones && branch.phones.length > 0
            ? branch.phones.map((p) => ({
                contact_type: p.contact_type || '',
                phone_code: p.phone_code || '',
                phone_number: p.phone_number || '',
                is_prefered: p.is_prefered ?? false,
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

    // Build emails array from the branch's emails relation, falling back to legacy flat fields
    const emails =
        branch.emails && branch.emails.length > 0
            ? branch.emails.map((e) => ({
                email_type: e.email_type || '',
                email_address: e.email_address || '',
                is_prefered: e.is_prefered ?? false,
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

export function BranchTabs({ branches, myBranch, headOfficeBranch, onAddBranch, onEditBranch }: BranchTabsProps) {
    const [currentPage, setCurrentPage] = useState(1);

    // Reset ke halaman 1 setiap kali branches berubah (misal: saat search aktif)
    useEffect(() => {
        setCurrentPage(1);
    }, [branches]);

    const totalPages = Math.max(1, Math.ceil(branches.length / ITEMS_PER_PAGE));
    const pagedBranches = branches.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE,
    );

    return (
        <Tabs defaultValue="all" className="w-full">
            <div className="flex justify-between items-center px-6 py-4 border-b">
                <div>
                    <Button className="gap-2 bg-primary" onClick={onAddBranch}>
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

            <TabsContent value="all" className="">
                {/* Branches Grid */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 p-6 w-3/4">
                    {pagedBranches.map((branch) => (
                        <BranchCard
                            key={branch.office_branch_id}
                            branch={branch}
                            onEdit={onEditBranch}
                        />
                    ))}
                </div>

                <BranchPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={(page) => setCurrentPage(page)}
                />
            </TabsContent>

            <TabsContent value="my-branch" className="p-6">
                <MyBranchForm branch={myBranch} />
            </TabsContent>

            <TabsContent value="head-office" className="p-6">
                <HeadOfficeForm branch={headOfficeBranch} />
            </TabsContent>
        </Tabs>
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

function MyBranchForm({ branch }: { branch: Branch | null }) {
    const [formData, setFormData] = useState<BranchFormData | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (branch) {
            setFormData(branchToFormData(branch));
        }
    }, [branch]);

    if (!branch || !formData) {
        return <NoBranchAssigned message="No branch assigned to your account" />;
    }

    const handleSave = () => {
        setSaving(true);

        const submitData: Record<string, any> = {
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
            phones: formData.phones.map(p => ({
                contact_type: p.contact_type || '',
                phone_code: p.phone_code || '',
                phone_number: p.phone_number || '',
                is_prefered: p.is_prefered,
            })),
            emails: formData.emails.map(e => ({
                email_type: e.email_type || '',
                email_address: e.email_address || '',
                is_prefered: e.is_prefered,
            })),
        };

        if (formData.files && formData.files.length > 0) {
            submitData.files = formData.files;
        }

        router.post(
            `/companys/${branch.office_branch_id}`,
            submitData,
            {
                forceFormData: true,
                onSuccess: () => {
                    setSaving(false);
                },
                onError: (errors) => {
                    console.error('Update errors:', errors);
                    setSaving(false);
                },
                onFinish: () => {
                    setSaving(false);
                },
            },
        );
    };

    const handleCancel = () => {
        setFormData(branchToFormData(branch));
    };

    return (
        <div className="space-y-6">
            <BranchForm
                formData={formData}
                onFormDataChange={setFormData}
                idPrefix="my-"
            />

            {/* Save Buttons */}
            <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={handleCancel}>Cancel</Button>
                <Button className="bg-primary" onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>
        </div>
    );
}

function HeadOfficeForm({ branch }: { branch: Branch | null }) {
    const [formData, setFormData] = useState<BranchFormData | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (branch) {
            setFormData(branchToFormData(branch));
        }
    }, [branch]);

    if (!branch || !formData) {
        return <NoBranchAssigned message="No head office branch found" />;
    }

    const handleSave = () => {
        setSaving(true);

        const submitData: Record<string, any> = {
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
            phones: formData.phones.map(p => ({
                contact_type: p.contact_type || '',
                phone_code: p.phone_code || '',
                phone_number: p.phone_number || '',
                is_prefered: p.is_prefered,
            })),
            emails: formData.emails.map(e => ({
                email_type: e.email_type || '',
                email_address: e.email_address || '',
                is_prefered: e.is_prefered,
            })),
        };

        if (formData.files && formData.files.length > 0) {
            submitData.files = formData.files;
        }

        router.post(
            `/companys/${branch.office_branch_id}`,
            submitData,
            {
                forceFormData: true,
                onSuccess: () => {
                    setSaving(false);
                },
                onError: (errors) => {
                    console.error('Update errors:', errors);
                    setSaving(false);
                },
                onFinish: () => {
                    setSaving(false);
                },
            },
        );
    };

    const handleCancel = () => {
        setFormData(branchToFormData(branch));
    };

    return (
        <div className="space-y-6">
            <BranchForm
                formData={formData}
                onFormDataChange={setFormData}
                idPrefix="ho-"
            />

            {/* Save Buttons */}
            <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={handleCancel}>Cancel</Button>
                <Button className="bg-primary" onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>
        </div>
    );
}

