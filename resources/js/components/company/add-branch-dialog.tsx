import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useState } from 'react';
import { BranchForm, type BranchFormData } from './branch-form';

interface AddBranchDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (formData: BranchFormData) => void;
}

const createInitialFormData = (): BranchFormData => ({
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
});

export function AddBranchDialog({
    open,
    onOpenChange,
    onSave,
}: AddBranchDialogProps) {
    const [formData, setFormData] = useState<BranchFormData>(() =>
        createInitialFormData(),
    );
    const [validationDialogOpen, setValidationDialogOpen] = useState(false);

    const handleDialogOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            setFormData(createInitialFormData());
            setValidationDialogOpen(false);
        }

        onOpenChange(nextOpen);
    };

    // const handleDialogOpenChange = (nextOpen: boolean) => {
    //     if (!nextOpen) {
    //         setFormData(initialFormData);
    //     }

    //     onOpenChange(nextOpen);
    // };

    const handleSave = () => {
        if (!formData.office_name.trim() || !formData.branch_type) {
            setValidationDialogOpen(true);
            return;
        }

        onSave(formData);
    };

    const handleCancel = () => {
        handleDialogOpenChange(false);
    };

    return (
        <>
            <Dialog open={open} onOpenChange={handleDialogOpenChange}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[800px]">
                    <DialogHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <DialogTitle>Add New Branch</DialogTitle>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    Create a comprehensive branch profile with all
                                    essential information
                                </p>
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="py-4">
                        <BranchForm
                            formData={formData}
                            onFormDataChange={setFormData}
                            idPrefix="new-"
                        />
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={handleCancel}>
                            Cancel
                        </Button>
                        <Button onClick={handleSave} className="bg-primary">
                            Add Branch
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={validationDialogOpen}
                onOpenChange={setValidationDialogOpen}
            >
                <DialogContent
                    showCloseButton={false}
                    className="top-[10%] translate-y-0 bg-white sm:max-w-[425px]"
                >
                    <DialogHeader>
                        <DialogTitle>Required fields missing</DialogTitle>
                        <DialogDescription>
                            Please fill in all required fields (Company Name and
                            Branch Type).
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button">OK</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
