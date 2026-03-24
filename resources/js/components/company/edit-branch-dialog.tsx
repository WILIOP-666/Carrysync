import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { type Branch } from '@/types/branch';
import { useState } from 'react';
import { BranchForm, type BranchFormData } from './branch-form';

interface EditBranchDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    branch: Branch | null;
    onSave: (formData: BranchFormData) => void;
}

function createEmptyFormData(): BranchFormData {
    return {
        files: [],
        office_name: '',
        website: '',
        branch_type: '',
        registered_business_name: '',
        registration_number: '',
        is_active: true,
        profile_url: '',
        address_type: '',
        is_default: true,
        address: '',
        country: '',
        state: '',
        city: '',
        zipcode: '',
        phones: [
            {
                contact_type: '',
                phone_code: '',
                phone_number: '',
                is_prefered: true,
            },
        ],
        emails: [
            {
                email_type: '',
                email_address: '',
                is_prefered: true,
            },
        ],
    };
}

function branchToFormData(branch: Branch | null): BranchFormData {
    if (!branch) {
        return createEmptyFormData();
    }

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
        is_default: branch.is_default ?? true,
        address: branch.address || '',
        country: branch.country || '',
        state: branch.state || '',
        city: branch.city || '',
        zipcode: branch.zipcode || '',
        phones:
            branch.phones && branch.phones.length > 0
                ? branch.phones.map((phone) => ({
                      contact_type: phone.contact_type || '',
                      phone_code: phone.phone_code || '',
                      phone_number: phone.phone_number || '',
                      is_prefered: phone.is_prefered ?? true,
                  }))
                : [
                      {
                          contact_type: branch.contact_type || '',
                          phone_code: branch.phone_code || '',
                          phone_number: branch.phone_number || '',
                          is_prefered: branch.is_prefered_number ?? true,
                      },
                  ],
        emails:
            branch.emails && branch.emails.length > 0
                ? branch.emails.map((email) => ({
                      email_type: email.email_type || '',
                      email_address: email.email_address || '',
                      is_prefered: email.is_prefered ?? true,
                  }))
                : [
                      {
                          email_type: branch.email_type || '',
                          email_address: branch.email_address || '',
                          is_prefered: branch.is_prefered_email ?? true,
                      },
                  ],
    };
}

export function EditBranchDialog({
    open,
    onOpenChange,
    branch,
    onSave,
}: EditBranchDialogProps) {
    const [formData, setFormData] = useState<BranchFormData>(() =>
        branchToFormData(branch),
    );

    const handleDialogOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            setFormData(branchToFormData(branch));
        }

        onOpenChange(nextOpen);
    };

    const handleSave = () => {
        onSave(formData);
    };

    const handleCancel = () => {
        handleDialogOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleDialogOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[800px]">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            {branch && (
                                <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                                    <span>All Branches</span>
                                    <span>/</span>
                                    <span>My Branch</span>
                                    <span>/</span>
                                    <span className="text-foreground">
                                        {branch.office_name}
                                    </span>
                                </div>
                            )}
                            <DialogTitle>
                                Edit Branch - {branch?.office_name}
                            </DialogTitle>
                        </div>
                    </div>
                </DialogHeader>

                <div className="py-4">
                    <BranchForm
                        formData={formData}
                        onFormDataChange={setFormData}
                        idPrefix="edit-"
                    />
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleCancel}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} className="bg-primary">
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
