import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import {
    ChevronDown,
    Plus,
    Trash2,
    Edit3,
    Search
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

import InlineEdit from '@/components/ui/inline-edit';
import { TagGroup, TagItem } from './types';
import DeleteConfirmationDialog from '@/components/ui/confirmation-dialog';

import TagItemRow from './tagItemRow';
import NewTagForm from './newTagForm';

interface TagGroupCardProps {
    group: TagGroup;
    filterStatus: 'Active' | 'Inactive' | 'All';
    onUpdateTitle: (title: string) => void;
    globalExpandState: string;
    searchQuery?: string; // <-- New Prop
}

export default function TagGroupCard({
    group,
    filterStatus,
    onUpdateTitle,
    globalExpandState,
    searchQuery = "" // Default empty
}: TagGroupCardProps) {
    // 1. Local Items Data State
    const [localItems, setLocalItems] = useState(group.items);

    // 2. Expand/Collapse State
    const [isExpanded, setIsExpanded] = useState(true);

    // 3. Other UI States
    const [isAdding, setIsAdding] = useState(false);
    const [deleteContext, setDeleteContext] = useState<{ type: 'group' | 'item'; id?: number; name?: string } | null>(null);

    // --- EFFECT: Data Synchronization from Database ---
    useEffect(() => {
        if (JSON.stringify(group.items) !== JSON.stringify(localItems)) {
            setLocalItems(group.items);
        }
    }, [group.items]);

    // --- NEW EFFECT: Global Expand/Collapse Synchronization ---
    useEffect(() => {
        if (globalExpandState === 'expand') {
            setIsExpanded(true);
        } else if (globalExpandState === 'collapse') {
            setIsExpanded(false);
        }
        // If globalExpandState doesn't change (user clicks manually), this effect won't run
    }, [globalExpandState]);

    // --- NEW EFFECT: Auto-Expand on Search ---
    useEffect(() => {
        if (searchQuery.trim().length > 0) {
            setIsExpanded(true);
        }
    }, [searchQuery]);

    // --- Filtering Logic ---
    const displayedItems = localItems.filter((item) => {
        // 1. Filter Check (Status)
        const matchesStatus =
            filterStatus === 'All' ? true :
                filterStatus === 'Active' ? item.is_active === true :
                    filterStatus === 'Inactive' ? item.is_active === false : true;

        // 2. Search Check
        const lowerQuery = searchQuery.toLowerCase();
        const matchesSearch = item.name.toLowerCase().includes(lowerQuery) || group.title.toLowerCase().includes(lowerQuery);

        return matchesStatus && matchesSearch;
    });

    // --- HANDLERS: DELETE ---
    const handleDeleteGroup = () => {
        setDeleteContext({ type: 'group', name: group.title });
    };

    const handleDeleteItem = (itemId: number, itemName: string) => {
        setDeleteContext({ type: 'item', id: itemId, name: itemName });
    };

    const handleConfirmDelete = () => {
        if (!deleteContext) return;

        if (deleteContext.type === 'group') {
            router.delete(`/tags/${group.id}`, {
                preserveScroll: true,
                replace: true,
                onSuccess: () => setDeleteContext(null)
            });
        } else if (deleteContext.type === 'item' && deleteContext.id) {
            // Optimistic UI Update
            setLocalItems(localItems.filter(item => item.id !== deleteContext.id));

            router.delete(`/tags/item/${deleteContext.id}`, {
                preserveScroll: true,
                replace: true,
                onFinish: () => setDeleteContext(null),
                onError: () => { /* Rollback logic if needed */ }
            });
        }
    };

    // --- HANDLERS: CRUD ITEM ---
    const handleSaveNewItem = (name: string, color: string) => {
        // Optimistic Update: Create a temporary item and add it immediately
        const optimisticId = Date.now() * -1;
        const optimisticItem: TagItem = {
            id: optimisticId,
            name: name,
            color: color,
            is_active: true,
        };

        setLocalItems((prevItems) => [...prevItems, optimisticItem]);
        setIsAdding(false);

        router.post('/tags/item', {
            group_id: group.id,
            name: name,
            color: color
        }, {
            preserveScroll: true,
            replace: true,
            onError: (errors) => {
                console.error("Failed to save item:", errors);
                // Rollback: Remove the optimistic item if request fails
                setLocalItems((prevItems) => prevItems.filter(item => item.id !== optimisticId));
                setIsAdding(true); // Re-open form
            }
        });
    };

    const handleUpdateItemName = (id: number, newName: string) => {
        setLocalItems(localItems.map(item => item.id === id ? { ...item, name: newName } : item));
        router.put(`/tags/item/${id}`, { name: newName }, { preserveScroll: true, replace: true });
    };

    const handleUpdateItemColor = (id: number, newColor: string) => {
        setLocalItems(localItems.map(item => item.id === id ? { ...item, color: newColor } : item));
        router.put(`/tags/item/${id}`, { color: newColor }, { preserveScroll: true, replace: true });
    };

    const handleToggleActive = (id: number, checked: boolean) => {
        setLocalItems(localItems.map(i => i.id === id ? { ...i, is_active: checked } : i));
        router.put(`/tags/item/${id}`, { is_active: checked }, { preserveScroll: true, replace: true });
    };

    // --- SEARCH FILTERING (Internal Item Filter) ---
    // Note: Parent already decided to show this Group if Title matched OR Item matched.
    // Here we just filter the Items list to show relevant items.

    // --- HIDE GROUP IF SEARCHING & NO MATCHES ---
    // Removed: Parent component 'manageTags/index.tsx' now handles the group visibility.
    // If the group is rendered, it means either the Title matched OR some Items matched.

    return (
        <Collapsible
            open={isExpanded}
            onOpenChange={setIsExpanded}
            className="group/collapsible"
        >
            <Card className="overflow-hidden border border-crm-stroke-light shadow-sm transition-all hover:shadow-md bg-white p-0 gap-0 overflow-visible">

                {/* HEADER GROUP */}
                <div className="flex items-start justify-between px-6 py-4 bg-crm-grey-backdrop border-b border-crm-stroke-light">
                    <CollapsibleTrigger asChild>
                        <div className="flex flex-col space-y-1 cursor-pointer select-none flex-1 pr-4">
                            <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                                <InlineEdit
                                    value={group.title}
                                    onSave={onUpdateTitle}
                                    className="text-sm font-bold text-crm-grey-h1 leading-none"
                                />
                            </div>

                            <div className="flex items-center gap-1 text-[11px] text-crm-primary-normal font-medium">
                                {isExpanded ? `Hide ${displayedItems.length} Status` : `Show ${displayedItems.length} Status`}
                                <span className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                                    <ChevronDown className="size-3" />
                                </span>
                            </div>
                        </div>
                    </CollapsibleTrigger>

                    {/* ACTION HEADER: ADD NEW & DELETE */}
                    <div className="flex items-center gap-2">
                        {group.can_add_new && (
                            <Button
                                variant="outline" size="sm"
                                className="h-8 gap-1 text-xs text-crm-grey-h2 border-crm-stroke-hard bg-white hover:bg-white hover:text-crm-primary-normal shadow-sm"
                                onClick={(e) => { e.stopPropagation(); if (!isExpanded) setIsExpanded(true); setIsAdding(true); }}
                            >
                                <Plus className="size-3.5" /> Add New
                            </Button>
                        )}

                        <TooltipProvider>
                            <Tooltip delayDuration={300}>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost" size="icon"
                                        className="h-8 w-8 text-crm-grey-muted-text hover:text-crm-danger-600 hover:bg-crm-danger-50"
                                        onClick={(e) => { e.stopPropagation(); handleDeleteGroup(); }}
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Delete Group</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                </div>

                {/* LIST ITEMS */}
                <CollapsibleContent className="animate-in fade-in zoom-in-95 duration-200">
                    <CardContent className="p-0">
                        <div className="divide-y divide-crm-stroke-light max-h-[310px] overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-crm-stroke-hard [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full">

                            {/* Genuine Empty State (0 Tags Created) */}
                            {localItems.length === 0 && !isAdding && (
                                <div className="flex flex-col items-center justify-center py-8 text-center text-crm-grey-muted-text">
                                    <div className="flex items-center justify-center w-12 h-12 border border-crm-stroke-light rounded-xl mb-4 bg-white shadow-sm">
                                        <Plus className="size-6 text-crm-grey-muted-text" strokeWidth={1.5} />
                                    </div>
                                    <h3 className="text-base font-semibold text-crm-grey-h1">No Tags Yet</h3>
                                    <p className="max-w-xs mx-auto mt-1 text-[15px]">
                                        Get started by creating your first tag.
                                    </p>
                                    <button onClick={() => setIsAdding(true)} className="text-xs text-crm-primary-normal hover:underline mt-1 font-medium">Create new tag</button>
                                </div>
                            )}

                            {/* Filter/Search Empty State (Has Tags, but 0 displayed) */}
                            {localItems.length > 0 && displayedItems.length === 0 && !isAdding && (
                                <div className="flex flex-col items-center justify-center py-8 text-center text-crm-grey-muted-text">
                                    <div className="flex items-center justify-center w-12 h-12 border border-crm-stroke-light rounded-xl mb-4 bg-white shadow-sm">
                                        <Search className="size-6 text-crm-grey-muted-text" strokeWidth={1.5} />
                                    </div>
                                    <h3 className="text-base font-semibold text-crm-grey-h1">No Result Found</h3>
                                    <p className="max-w-xs mx-auto mt-1 text-[15px]">
                                        Please try a different keyword or filter.
                                    </p>
                                </div>
                            )}

                            {/* LOOP ITEMS */}
                            {displayedItems.map((item) => (
                                <TagItemRow
                                    key={item.id}
                                    item={item}
                                    onUpdateName={handleUpdateItemName}
                                    onUpdateColor={handleUpdateItemColor}
                                    onToggleActive={handleToggleActive}
                                    onDelete={handleDeleteItem}
                                />
                            ))}

                            {/* FORM ADD NEW */}
                            {isAdding && (
                                <NewTagForm
                                    onSave={handleSaveNewItem}
                                    onCancel={() => setIsAdding(false)}
                                />
                            )}
                        </div>
                    </CardContent>
                </CollapsibleContent>
            </Card>

            {/* DELETE CONFIRMATION DIALOG */}
            {deleteContext && (
                <DeleteConfirmationDialog
                    open={!!deleteContext}
                    onOpenChange={(open) => !open && setDeleteContext(null)}
                    title={deleteContext.type === 'group' ? "Delete Group" : "Delete Tag"}
                    description={deleteContext.type === 'group'
                        ? `Are you sure you want to delete the group "${deleteContext.name}"? All items inside will be deleted.`
                        : `Are you sure you want to delete the tag "${deleteContext.name}"?`}
                    onConfirm={handleConfirmDelete}
                    confirmText="Delete"
                    variant="destructive"
                />
            )}
        </Collapsible>
    );
}