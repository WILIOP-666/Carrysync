import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { EmailAccountForm, type FormData } from './email-account-form';

interface AddEmailAccountDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    formData: FormData;
    onFormDataChange: (data: FormData) => void;
    onSave: () => void;
    availableUsers?: Array<{ id: number; name: string }>;
}

export function AddEmailAccountDialog({
    open,
    onOpenChange,
    formData,
    onFormDataChange,
    onSave,
    availableUsers = [],
}: AddEmailAccountDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <DialogTitle>Add Company Email Settings</DialogTitle>
                        </div>
                    </div>
                </DialogHeader>
                
                <div className="py-4">
                    <EmailAccountForm
                        formData={formData}
                        onFormDataChange={onFormDataChange}
                        idPrefix="new-"
                        availableUsers={availableUsers}
                    />
                </div>
                
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button onClick={onSave} className="bg-primary">
                        Add Email
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
