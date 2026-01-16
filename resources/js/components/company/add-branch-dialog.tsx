import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { BranchForm, type FormData } from './branch-form';

interface AddBranchDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    formData: FormData;
    onFormDataChange: (data: FormData) => void;
    onSave: () => void;
}

export function AddBranchDialog({
    open,
    onOpenChange,
    formData,
    onFormDataChange,
    onSave,
}: AddBranchDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <DialogTitle>Add New Branch</DialogTitle>
                            <p className="text-sm text-muted-foreground mt-2">
                                Create a comprehensive branch profile with all essential information
                            </p>
                        </div>
                    </div>
                </DialogHeader>
                
                <div className="py-4">
                    <BranchForm
                        formData={formData}
                        onFormDataChange={onFormDataChange}
                        idPrefix="new-"
                    />
                </div>
                
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button onClick={onSave} className="bg-primary">
                        Add Branch
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
