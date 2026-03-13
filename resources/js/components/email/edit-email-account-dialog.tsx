import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { EmailAccountForm, type FormData } from './email-account-form';
import type { EmailAccount } from './email-account-card';
import { useNotification } from '@/contexts/NotificationContext';

interface EditEmailAccountDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    emailAccount: EmailAccount | null;
    formData: FormData;
    onFormDataChange: (data: FormData) => void;
    onSave: () => void;
    availableUsers?: Array<{ id: number; name: string }>;
}

export function EditEmailAccountDialog({
    open,
    onOpenChange,
    emailAccount,
    formData,
    onFormDataChange,
    onSave,
    availableUsers = [],
}: EditEmailAccountDialogProps) {
    const {showNotification} = useNotification();
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                <span>All Emails</span>
                                <span>/</span>
                                <span>My Email</span>
                                <span>/</span>
                                <span className="text-foreground">{emailAccount?.name}</span>
                            </div>
                            <DialogTitle>Edit Email - {emailAccount?.name}</DialogTitle>
                        </div>
                    </div>
                </DialogHeader>
                
                <div className="py-4">
                    <EmailAccountForm
                        formData={formData}
                        onFormDataChange={onFormDataChange}
                        idPrefix="edit-"
                        availableUsers={availableUsers}
                    />
                </div>
                
                <DialogFooter>
                    <Button variant="outline" onClick={() => {onOpenChange(false)
                        showNotification('success','Edit Email cancelled');
                    }}>
                        Cancel
                    </Button>
                    <Button onClick={() => { onSave(); showNotification('success', 'Email updated successfully'); }} className="bg-primary">
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
