import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { EmailAccountForm, type FormData } from './email-account-form';
import { Loader2 } from 'lucide-react';

interface AddEmailAccountDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    formData: FormData;
    onFormDataChange: (data: FormData) => void;
    onSave: () => void;
    availableUsers?: Array<{ id: number; name: string }>;
    isSaving?: boolean;
}

export function AddEmailAccountDialog({
    open,
    onOpenChange,
    formData,
    onFormDataChange,
    onSave,
    availableUsers = [],
    isSaving = false,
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
                    <Button variant="outline" onClick={() => onOpenChange(false)}
                        disabled={isSaving}>
                            
                        Cancel
                    </Button>
                    <Button 
                        onClick={onSave} 
                        className="bg-primary min-w-[120px]" 
                        disabled={isSaving}
                    >
                        {/* Tambahkan logika kondisi di sini */}
                        {isSaving ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            'Add Email'
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
