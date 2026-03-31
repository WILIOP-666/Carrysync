import { Button } from '@/components/ui/button';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { router, usePage } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

interface DeletePartnerButtonProps {
    partnerId: string | number;
    partnerName: string;
    onSuccess?: () => void;
}

export default function DeletePartnerButton({
    partnerId,
    partnerName,
    onSuccess
}: DeletePartnerButtonProps) {
    const [showDialog, setShowDialog] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const page = usePage();

    const handleDelete = () => {
        setIsDeleting(true);

        router.delete(`/partners/${partnerId}`, {
            preserveScroll: true,
            onSuccess: () => {
                setShowDialog(false);
                setIsDeleting(false);
                onSuccess?.();
            },
            onError: (errors) => {
                console.error('Delete failed:', errors);
                setIsDeleting(false);
                // Keep dialog open to show error, user can close it
            },
            onFinish: () => {
                setIsDeleting(false);
            },
        });
    };

    return (
        <>
            <Button
                variant="ghost"
                size="sm"
                className="justify-start gap-2 text-sm text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={() => setShowDialog(true)}
            >
                <Trash2 className="h-4 w-4" />
                Delete
            </Button>

            <AlertDialog open={showDialog} onOpenChange={setShowDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the partner "{partnerName}" and all associated data including branches. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {isDeleting ? 'Deleting...' : 'Delete'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}