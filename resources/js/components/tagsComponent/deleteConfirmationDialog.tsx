import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface DeleteConfirmationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    deleteContext: { type: 'group' | 'item'; id?: number; name?: string } | null;
    onConfirm: () => void;
}

export default function DeleteConfirmationDialog({
    open,
    onOpenChange,
    deleteContext,
    onConfirm
}: DeleteConfirmationDialogProps) {
    if (!deleteContext) return null;

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="top-[10%] translate-y-0 bg-white">
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        {deleteContext?.type === 'group' ? "Delete Group" : "Delete Tag"}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        {deleteContext?.type === 'group'
                            ? `Are you sure you want to delete the group "${deleteContext.name}"? All items inside will be deleted.`
                            : `Are you sure you want to delete the tag "${deleteContext?.name}"?`}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={onConfirm}
                        className="bg-red-600 hover:bg-red-700 focus:ring-red-600 text-white"
                    >
                        Delete
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
