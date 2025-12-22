import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { AlertTriangle } from 'lucide-react';

interface DeleteConfirmationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    title?: string;
    description?: string;
    isDeleting?: boolean;
}

export default function DeleteConfirmationDialog({
    open,
    onOpenChange,
    onConfirm,
    title = 'Delete Application',
    description = 'Are you sure you want to delete this application? This action cannot be undone.',
    isDeleting = false,
}: DeleteConfirmationDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl border-0 bg-white p-0 shadow-2xl">
                {/* Header */}
                <DialogHeader className="border-b border-gray-100 bg-gradient-to-r from-red-600 to-rose-600 px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                            <AlertTriangle className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-semibold text-white">
                                {title}
                            </DialogTitle>
                        </div>
                    </div>
                </DialogHeader>

                {/* Content */}
                <div className="p-6">
                    <p className="text-sm text-gray-600">{description}</p>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 border-t border-gray-100 bg-gray-50/50 px-6 py-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isDeleting}
                        className="h-10 rounded-lg border-gray-200 px-5 font-medium text-gray-700 hover:bg-gray-100"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="h-10 rounded-lg bg-red-600 px-5 font-medium shadow-sm hover:bg-red-700"
                    >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}