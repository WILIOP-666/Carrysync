import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { CircleCheck, Circle, X, Trash2 } from 'lucide-react';
import type { SavedFilter } from '@/types/filter';

interface SaveFilterModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (name: string) => void;
    onUpdate?: (id: string, name?: string) => void;
    onDelete?: (id: string) => void;
    savedFilters?: SavedFilter[];
    selectedFilterId?: string | null;
    isSaving?: boolean;
}

export default function SaveFilterModal({
    open,
    onOpenChange,
    onSave,
    onUpdate,
    onDelete,
    savedFilters = [],
    selectedFilterId,
    isSaving = false,
}: SaveFilterModalProps) {
    const [mode, setMode] = useState<'update' | 'new'>('update');
    const [filterName, setFilterName] = useState('');
    const [selectedUpdateId, setSelectedUpdateId] = useState<string>('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (open) {
            setFilterName('');
            setError('');
            if (savedFilters.length > 0) {
                if (selectedFilterId && savedFilters.some(f => String(f.id) === String(selectedFilterId))) {
                    setSelectedUpdateId(String(selectedFilterId));
                    setMode('update');
                } else {
                    setSelectedUpdateId(String(savedFilters[0].id));
                    setMode('update');
                }
            } else {
                setMode('new');
            }
        }
    }, [open, savedFilters, selectedFilterId]);

    const handleSave = () => {
        setError('');
        if (mode === 'new') {
            const trimmedName = filterName.trim();
            if (!trimmedName) {
                setError('Filter name is required');
                return;
            }
            if (trimmedName.length > 255) {
                setError('Filter name must be less than 255 characters');
                return;
            }
            onSave(trimmedName);
        } else {
            if (!selectedUpdateId) {
                setError('Please select a filter to update');
                return;
            }
            if (onUpdate) {
                onUpdate(selectedUpdateId);
            }
        }
    };

    const handleDelete = () => {
        if (!selectedUpdateId) return;
        if (onDelete) {
            onDelete(selectedUpdateId);
        }
    };

    const handleOpenChange = (isOpen: boolean) => {
        onOpenChange(isOpen);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !isSaving) {
            e.preventDefault();
            handleSave();
        }
    };

    const hasFilters = savedFilters.length > 0;

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-md p-0 gap-0 rounded-xl overflow-hidden" showCloseButton={false}>
                {/* Header */}
                <div className="flex items-center justify-between px-6 pt-5 pb-3">
                    <DialogTitle className="text-base font-semibold text-gray-800">
                        Save Filter's Name
                    </DialogTitle>
                    <button
                        type="button"
                        onClick={() => handleOpenChange(false)}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="px-6 py-4 space-y-5">
                    {/* Update Existing Option */}
                    <div
                        className={`flex items-center justify-between gap-4 cursor-pointer ${!hasFilters ? 'opacity-50 pointer-events-none' : ''}`}
                        onClick={() => hasFilters && setMode('update')}
                    >
                        <div className="flex items-center gap-3">
                            {mode === 'update' ? (
                                <CircleCheck className="h-5 w-5 text-[#5555B6] flex-shrink-0" fill="currentColor" stroke="white" />
                            ) : (
                                <Circle className="h-5 w-5 text-gray-200 flex-shrink-0" />
                            )}
                            <span className="text-sm text-gray-600 font-medium">Update Changes to the filter</span>
                        </div>
                        <div className="flex items-center gap-2 w-64" onClick={(e) => e.stopPropagation()}>
                            {hasFilters ? (
                                <>
                                    <Select
                                        value={selectedUpdateId}
                                        onValueChange={(val) => {
                                            setSelectedUpdateId(val);
                                            setMode('update');
                                            setError('');
                                        }}
                                        disabled={!hasFilters || isSaving}
                                    >
                                        <SelectTrigger className="h-9 text-sm border-0 shadow-none focus:ring-0 text-right justify-end gap-2 bg-transparent text-gray-700 font-medium px-0 hover:text-gray-900 transition-colors">
                                            <SelectValue placeholder="Select filter" />
                                        </SelectTrigger>
                                        <SelectContent align="end">
                                            {savedFilters.map((sf) => (
                                                <SelectItem key={sf.id} value={String(sf.id)}>
                                                    {sf.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete();
                                        }}
                                        disabled={isSaving}
                                        className="flex-shrink-0 h-9 w-9 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
                                        title="Delete saved filter"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </>
                            ) : null}
                        </div>
                    </div>

                    {/* Save New Option */}
                    <div
                        className="flex items-center justify-between gap-4 cursor-pointer"
                        onClick={() => setMode('new')}
                    >
                        <div className="flex items-center gap-3">
                            {mode === 'new' ? (
                                <CircleCheck className="h-5 w-5 text-[#5555B6] flex-shrink-0" fill="currentColor" stroke="white" />
                            ) : (
                                <Circle className="h-5 w-5 text-gray-200 flex-shrink-0" />
                            )}
                            <span className="text-sm text-gray-600 font-medium">Save as a new filter</span>
                        </div>
                        <div className="w-48" onClick={(e) => e.stopPropagation()}>
                            <Input
                                type="text"
                                placeholder="Enter new filter name"
                                value={filterName}
                                onChange={(e) => {
                                    setFilterName(e.target.value);
                                    setMode('new');
                                    if (error) setError('');
                                }}
                                onClick={() => setMode('new')}
                                onKeyDown={handleKeyDown}
                                disabled={isSaving}
                                className={`h-9 w-full text-sm border-gray-200 rounded-lg placeholder:text-gray-400 focus-visible:ring-[#5555B6] ${error && mode === 'new' ? 'border-red-500' : ''}`}
                            />
                        </div>
                    </div>

                    {error && (
                        <p className="text-red-500 text-[10px] mt-1 text-right">{error}</p>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-4 px-6 py-4 border-t border-gray-100">
                    <button
                        type="button"
                        onClick={() => handleOpenChange(false)}
                        disabled={isSaving}
                        className="text-sm font-semibold text-[#4B84F1] hover:text-[#3B74E1] transition-colors"
                    >
                        Cancel
                    </button>
                    <Button
                        onClick={handleSave}
                        disabled={isSaving || (mode === 'new' && !filterName.trim()) || (mode === 'update' && !selectedUpdateId)}
                        className="h-9 px-6 text-sm bg-[#5555B6] hover:bg-[#4444A0] text-white rounded-lg font-medium"
                    >
                        {isSaving ? 'Processing...' : (mode === 'update' ? 'Update' : 'Save')}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
