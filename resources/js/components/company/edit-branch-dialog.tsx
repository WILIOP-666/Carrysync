import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { type Branch } from '@/types/branch';
import { useEffect, useState } from 'react';
import { BranchForm, type BranchFormData } from './branch-form';

interface EditBranchDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    branch: Branch | null;
    onSave: (formData: BranchFormData) => void;
}

const initialFormData: BranchFormData = {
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
    phones: [{ contact_type: '', phone_code: '', phone_number: '', is_prefered: true }],
    emails: [{ email_type: '', email_address: '', is_prefered: true }],
};

export function EditBranchDialog({
    open,
    onOpenChange,
    branch,
    onSave,
}: EditBranchDialogProps) {
    const [formData, setFormData] = useState<BranchFormData>(initialFormData);

    // Populate form when branch changes
    useEffect(() => {
        if (branch && open) {
            setFormData({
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
                phones: branch.phones?.length
                    ? branch.phones.map((p: any) => ({
                        contact_type: p.contact_type || '',
                        phone_code: p.phone_code || '',
                        phone_number: p.phone_number || '',
                        is_prefered: p.is_prefered ?? true,
                    }))
                    : [{ contact_type: '', phone_code: '', phone_number: '', is_prefered: true }],
                emails: branch.emails?.length
                    ? branch.emails.map((e: any) => ({
                        email_type: e.email_type || '',
                        email_address: e.email_address || '',
                        is_prefered: e.is_prefered ?? true,
                    }))
                    : [{ email_type: '', email_address: '', is_prefered: true }],
            });
        }
    }, [branch, open]);

    const handleSave = () => {
        onSave(formData);
    };

    const handleCancel = () => {
        onOpenChange(false);
        setFormData(initialFormData);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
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
