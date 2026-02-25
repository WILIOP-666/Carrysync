import { useState, useRef, useEffect } from 'react';
import { HelpCircle, X, Check, Trash2, Inbox } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { router } from '@inertiajs/react';
import ConfirmationDialog from '@/components/ui/confirmation-dialog';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface ReasonItem {
    id: number;
    name: string;
    isActive: boolean;
}

interface DiscontinueReasonsProps {
    initialReasons: ReasonItem[];
    isAdding: boolean;
    setIsAdding: (val: boolean) => void;
    onShowNotification: (type: 'success' | 'error', message: string) => void;
}

const DiscontinueReasons = ({
    initialReasons,
    isAdding,
    setIsAdding,
    onShowNotification
}: DiscontinueReasonsProps) => {

    const [newReasonName, setNewReasonName] = useState("");
    const [reasons, setReasons] = useState<ReasonItem[]>(initialReasons);
    const [deleteContext, setDeleteContext] = useState<{ id: number, name: string } | null>(null);

    // Synchronize data when props change
    useEffect(() => {
        setReasons(initialReasons);
    }, [initialReasons]);

    const [editingId, setEditingId] = useState<number | null>(null);
    const [editName, setEditName] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (editingId !== null && inputRef.current) {
            inputRef.current.focus();
        }
    }, [editingId]);

    // --- HANDLERS ---

    const handleSaveNew = () => {
        if (!newReasonName.trim()) {
            setIsAdding(false);
            return;
        }

        router.post('/service-settings', {
            tab: 'Discontinue',
            name: newReasonName
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setIsAdding(false);
                setNewReasonName("");
                onShowNotification('success', 'Discontinue Reason Added Successfully.');
            },
            onError: () => {
                onShowNotification('error', 'Failed to add reason.');
            }
        });
    };

    const handleUpdate = (id: number, field: 'name' | 'isActive', value: any) => {
        setReasons(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r));

        router.put(`/service-settings/${id}`, {
            tab: 'Discontinue',
            field: field,
            value: value
        }, {
            preserveScroll: true
        });
    };

    // 2. NEW DELETE LOGIC
    const handleDelete = (id: number, name: string) => {
        setDeleteContext({ id, name });
    };

    const confirmDelete = () => {
        if (!deleteContext) return;
        const { id } = deleteContext;

        // Optimistic Update: Remove from list temporarily
        setReasons(prev => prev.filter(r => r.id !== id));

        // Send Request to Backend
        // Ensure backend route for destroy method is created
        router.delete(`/service-settings/${id}`, {
            data: { tab: 'Discontinue' }, // Send Tab context so controller knows
            preserveScroll: true,
            onSuccess: () => {
                onShowNotification('success', 'Reason Deleted Successfully.');
                setDeleteContext(null);
            },
            onError: () => {
                // Revert data if failed (Refresh from server)
                router.reload({ only: ['initialData'] });
                onShowNotification('error', 'Failed to delete reason.');
                setDeleteContext(null);
            }
        });
    };

    const toggleReason = (reason: ReasonItem) => {
        handleUpdate(reason.id, 'isActive', !reason.isActive);
    };

    const saveEdit = () => {
        if (editingId !== null) {
            if (editName.trim() && editName !== reasons.find(r => r.id === editingId)?.name) {
                handleUpdate(editingId, 'name', editName);
            }
            setEditingId(null);
        }
    };

    const startEditing = (reason: ReasonItem) => {
        setEditingId(reason.id);
        setEditName(reason.name);
    };

    return (
        <div className="border border-gray-100 rounded-lg overflow-hidden bg-white">
            <div className="flex flex-col">
                {/* EMPTY STATE LOGIC */}
                {reasons.length === 0 && !isAdding && (
                    <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                        <Inbox className="size-10 text-gray-300 mb-2" strokeWidth={1.5} />
                        <p className="text-sm font-medium text-gray-900">No reasons defined yet.</p>
                        <p className="text-xs text-gray-500 mt-1">Click "Add New" to create one.</p>
                    </div>
                )}

                {reasons.map((reason, index) => (
                    <div
                        key={reason.id}
                        className={`flex items-center justify-between py-4 px-6 hover:bg-gray-50/50 transition-colors group
                            ${index !== reasons.length - 1 || isAdding ? 'border-b border-gray-100' : ''}
                        `}
                    >
                        {/* LEFT SECTION (REASON NAME) */}
                        <div className="flex-1 mr-4">
                            {editingId === reason.id ? (
                                <div className="relative w-full max-w-full">
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        className="w-full h-[30px] px-2 -ml-2 text-[15px] font-medium text-gray-900 bg-white border border-blue-500 rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        onBlur={saveEdit}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') saveEdit();
                                            if (e.key === 'Escape') setEditingId(null);
                                        }}
                                    />
                                </div>
                            ) : (
                                <TooltipProvider>
                                    <Tooltip delayDuration={300}>
                                        <TooltipTrigger asChild>
                                            <div
                                                onClick={() => startEditing(reason)}
                                                className="flex items-center w-full cursor-text px-2 -ml-2 py-1 rounded hover:bg-gray-100 transition-colors min-h-[30px]"
                                            >
                                                <span className="text-gray-900 font-medium text-[15px] truncate">
                                                    {reason.name}
                                                </span>
                                            </div>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>Click to edit</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            )}
                        </div>

                        {/* RIGHT SECTION (ACTIONS) */}
                        <div className="flex items-center gap-3 flex-shrink-0">

                            {/* SWITCH */}
                            <Switch
                                checked={reason.isActive}
                                onCheckedChange={() => toggleReason(reason)}
                                className={`border-transparent ${reason.isActive ? '!bg-[#4CAF50]' : '!bg-gray-200'}`}
                            />

                            {/* STATUS TEXT & HELP ICON */}
                            <div className="flex items-center gap-1 w-[80px]">
                                <span className={`text-sm font-medium ${reason.isActive ? 'text-gray-700' : 'text-gray-400'}`}>
                                    {reason.isActive ? 'Active' : 'Inactive'}
                                </span>

                                <TooltipProvider>
                                    <Tooltip delayDuration={300}>
                                        <TooltipTrigger asChild>
                                            <div className="cursor-default">
                                                <HelpCircle className="size-4 text-gray-400 ml-1 hover:text-gray-600 cursor-default" />
                                            </div>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>{reason.isActive ? "This item is currently active and visible." : "This item is inactive and hidden."}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            </div>

                            {/* DELETE BUTTON (TRASH ICON) */}
                            <div className="pl-3 border-l border-gray-200 ml-1">
                                <TooltipProvider>
                                    <Tooltip delayDuration={300}>
                                        <TooltipTrigger asChild>
                                            <button
                                                onClick={() => handleDelete(reason.id, reason.name)}
                                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all"
                                            >
                                                <Trash2 className="size-4" />
                                            </button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>Delete Reason</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            </div>

                        </div>
                    </div>
                ))
                }

                {/* ADD NEW ROW */}
                {
                    isAdding && (
                        <div className="flex items-center justify-between py-4 px-6 bg-gray-50/30 animate-in fade-in slide-in-from-top-2">
                            <div className="relative w-full mr-4">
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[#5c5c9a] rounded-r-sm" />
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder="Enter reason here"
                                    className="w-full h-9 pl-4 bg-transparent border-none focus:ring-0 text-[15px] text-gray-900 placeholder:text-gray-400"
                                    value={newReasonName}
                                    onChange={(e) => setNewReasonName(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleSaveNew();
                                        if (e.key === 'Escape') setIsAdding(false);
                                    }}
                                />
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                                <button onClick={handleSaveNew} className="p-1 text-green-600 hover:bg-green-50 rounded"><Check className="size-5" /></button>
                                <button onClick={() => setIsAdding(false)} className="p-1 text-gray-400 hover:bg-gray-100 rounded"><X className="size-5" /></button>
                            </div>
                        </div>
                    )
                }
            </div >

            <ConfirmationDialog
                open={!!deleteContext}
                onOpenChange={(open) => !open && setDeleteContext(null)}
                title="Delete Reason"
                description={`Are you sure you want to delete the reason "${deleteContext?.name}"?`}
                onConfirm={confirmDelete}
                confirmText="Delete"
                variant="destructive"
            />

        </div >
    );
};

export default DiscontinueReasons;