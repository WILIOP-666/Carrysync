import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { BranchForm, type FormData } from './branch-form';
import type { Branch } from './branch-card';

interface EditBranchDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    branch: Branch | null;
    formData: FormData;
    onFormDataChange: (data: FormData) => void;
    onSave: () => void;
}

export function EditBranchDialog({
    open,
    onOpenChange,
    branch,
    formData,
    onFormDataChange,
    onSave,
}: EditBranchDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                <span>All Branches</span>
                                <span>/</span>
                                <span>My Branch</span>
                                <span>/</span>
                                <span className="text-foreground">{branch?.name}</span>
                            </div>
                            <DialogTitle>Edit Branch - {branch?.name}</DialogTitle>
                        </div>
                    </div>
                </DialogHeader>
                
                <div className="py-4">
                    <BranchForm
                        formData={formData}
                        onFormDataChange={onFormDataChange}
                        idPrefix="edit-"
                    />
                </div>
                
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button onClick={onSave} className="bg-primary">
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
