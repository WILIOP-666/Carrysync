import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { router } from '@inertiajs/react';
import axios from 'axios';
import { Filter, Plus, RotateCcw, Save, X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import FilterConditionRow from './filterConditionRow';
import FilterBadge from './filterBadge';
import SaveFilterModal from './saveFilterModal';
import type { FilterColumn, FilterCondition, SavedFilter, DateRange } from '@/types/filter';

interface FilterPanelProps {
    columns: FilterColumn[];
    initialFilters?: FilterCondition[];
    savedFilters: SavedFilter[];
    onFiltersChange?: (savedFilters: SavedFilter[]) => void;
}

// Empty condition factory
const createEmptyCondition = (): FilterCondition => ({
    column: '',
    condition: '',
    value: '',
});

// Maximum filter conditions allowed
const MAX_CONDITIONS = 10;

export default function FilterPanel({
    columns,
    initialFilters,
    savedFilters: initialSavedFilters,
    onFiltersChange,
}: FilterPanelProps) {
    // Parse initial filters from URL on mount
    const parsedInitialFilters = useMemo(() => {
        if (initialFilters && initialFilters.length > 0) {
            return initialFilters;
        }

        const params = new URLSearchParams(window.location.search);
        const extractedConditions: FilterCondition[] = [];
        
        // Group parameters by base key (e.g., name__contains)
        const grouped: Record<string, any> = {};
        
        for (const [key, value] of params.entries()) {
            if (!key.includes('__')) continue;
            
            // Check if it's an array syntax like key[]=value or key[0]=value
            const arrayMatch = key.match(/(.+)\[(\d*)\]$/);
            if (arrayMatch) {
                const baseKey = arrayMatch[1];
                if (!grouped[baseKey]) grouped[baseKey] = [];
                if (!Array.isArray(grouped[baseKey])) {
                     grouped[baseKey] = [grouped[baseKey]];
                }
                grouped[baseKey].push(value);
                continue;
            }
            
            // Check if it's an object syntax like key[from]=value
            const objMatch = key.match(/(.+)\[([a-zA-Z]+)\]$/);
            if (objMatch) {
                const baseKey = objMatch[1];
                const prop = objMatch[2];
                if (!grouped[baseKey]) grouped[baseKey] = {};
                grouped[baseKey][prop] = value;
                continue;
            }
            
            // Standard single key=value (might duplicate to array if multiple)
            if (grouped[key]) {
                if (!Array.isArray(grouped[key])) {
                    grouped[key] = [grouped[key]];
                }
                grouped[key].push(value);
            } else {
                grouped[key] = value;
            }
        }
        
        Object.entries(grouped).forEach(([key, value]) => {
            const [column, rawCondition] = key.split('__');
            if (column && rawCondition) {
                const condition = rawCondition.replace(/_/g, ' ');
                extractedConditions.push({ column, condition, value });
            }
        });
        
        if (extractedConditions.length > 0) {
            return extractedConditions;
        }

        return null;
    }, [initialFilters]);

    // State
    const [conditions, setConditions] = useState<FilterCondition[]>(
        parsedInitialFilters || [createEmptyCondition()]
    );
    const [appliedConditions, setAppliedConditions] = useState<FilterCondition[]>(
        parsedInitialFilters || []
    );
    const [showFilterPopup, setShowFilterPopup] = useState(false);
    const [showSaveModal, setShowSaveModal] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [validationErrors, setValidationErrors] = useState<Record<number, string>>({});
    const [savedFilters, setSavedFilters] = useState<SavedFilter[]>(initialSavedFilters || []);
    const [selectedSavedFilterId, setSelectedSavedFilterId] = useState<string>('');
    const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    // Auto-dismiss notification
    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => setNotification(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [notification]);

    // Validate conditions
    const validateConditions = useCallback((): Record<number, string> => {
        const errors: Record<number, string> = {};

        conditions.forEach((cond, index) => {
            if (!cond.column) {
                errors[index] = 'Please select a column';
                return;
            }
            if (!cond.condition) {
                errors[index] = 'Please select a condition';
                return;
            }

            const column = columns.find((c) => c.key === cond.column);
            if (!column) return;

            if (column.type === 'multi-tag') {
                if (!Array.isArray(cond.value) || cond.value.length === 0) {
                    errors[index] = 'Please select at least one tag';
                }
            } else if (column.type === 'date' && cond.condition === 'between') {
                const dateRange = cond.value as DateRange;
                if (!dateRange || !dateRange.from || !dateRange.to) {
                    errors[index] = 'Please select both dates';
                } else if (new Date(dateRange.from) > new Date(dateRange.to)) {
                    errors[index] = 'Start date must be before end date';
                }
            } else if (column.type === 'date') {
                if (!cond.value || (typeof cond.value === 'string' && !cond.value.trim())) {
                    errors[index] = 'Please select a date';
                }
            } else if (column.type === 'number') {
                if (!cond.value || (typeof cond.value === 'string' && !cond.value.trim())) {
                    errors[index] = 'Please enter a number';
                } else if (typeof cond.value === 'string' && isNaN(Number(cond.value))) {
                    errors[index] = 'Please enter a valid number';
                }
            } else {
                if (!cond.value || (typeof cond.value === 'string' && !cond.value.trim())) {
                    errors[index] = 'Please enter a value';
                }
            }
        });

        return errors;
    }, [conditions, columns]);

    // Add a new condition row
    const addCondition = () => {
        if (conditions.length >= MAX_CONDITIONS) return;
        setConditions([...conditions, createEmptyCondition()]);
    };

    // Remove a condition row
    const removeCondition = (index: number) => {
        if (conditions.length <= 1) return;
        const newConditions = conditions.filter((_, i) => i !== index);
        setConditions(newConditions);

        const newErrors = { ...validationErrors };
        delete newErrors[index];
        const reindexedErrors: Record<number, string> = {};
        Object.entries(newErrors).forEach(([key, val]) => {
            const numKey = Number(key);
            if (numKey > index) {
                reindexedErrors[numKey - 1] = val;
            } else {
                reindexedErrors[numKey] = val;
            }
        });
        setValidationErrors(reindexedErrors);
    };

    // Update a condition field
    const updateCondition = (index: number, field: string, value: string | string[] | DateRange) => {
        setConditions((prev) => {
            const newConditions = [...prev];
            newConditions[index] = { ...newConditions[index], [field]: value };
            return newConditions;
        });

        if (validationErrors[index]) {
            setValidationErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors[index];
                return newErrors;
            });
        }
    };

    // Apply filters
    const applyFilters = useCallback(() => {
        const errors = validateConditions();
        setValidationErrors(errors);

        if (Object.keys(errors).length > 0) {
            return;
        }

        const validConditions = conditions.filter(
            (c) => c.column && c.condition && c.value !== ''
        );

        if (validConditions.length === 0) {
            return;
        }

        const params = new URLSearchParams(window.location.search);
        const queryParams: Record<string, any> = {};
        
        // Preserve other non-filter params
        for (const [k, v] of params.entries()) {
            if (!k.includes('__') && !k.startsWith('filters')) {
                queryParams[k] = v;
            }
        }

        validConditions.forEach(c => {
             const key = `${c.column}__${c.condition.replace(/ /g, '_')}`;
             queryParams[key] = c.value;
        });

        setAppliedConditions([...validConditions]);
        setShowFilterPopup(false);

        router.get(
            window.location.pathname,
            queryParams,
            {
                preserveState: true,
                preserveScroll: true,
                only: ['clients'],
            }
        );
    }, [conditions, validateConditions]);

    // Reset filters
    const resetFilters = useCallback(() => {
        setConditions([createEmptyCondition()]);
        setAppliedConditions([]);
        setValidationErrors({});
        setSelectedSavedFilterId('');

        const params = new URLSearchParams(window.location.search);
        const queryParams: Record<string, any> = {};
        
        // Preserve other non-filter params
        for (const [k, v] of params.entries()) {
            if (!k.includes('__') && !k.startsWith('filters')) {
                queryParams[k] = v;
            }
        }

        router.get(
            window.location.pathname,
            queryParams,
            {
                preserveState: true,
                preserveScroll: true,
                only: ['clients'],
            }
        );
    }, []);

    // Clear all filters (from toolbar)
    const clearFilters = useCallback(() => {
        resetFilters();
        setShowFilterPopup(false);
    }, [resetFilters]);

    // Save filter
    const saveFilter = useCallback(async (name: string) => {
        setIsSaving(true);

        const validConditions = appliedConditions.length > 0
            ? appliedConditions
            : conditions.filter((c) => c.column && c.condition && c.value !== '');

        if (validConditions.length === 0) {
            setNotification({ type: 'error', message: 'Please apply filters first' });
            setIsSaving(false);
            return;
        }

        try {
            const response = await axios.post('/saved-filters', {
                name,
                filters: JSON.stringify(validConditions),
            });

            const data = response.data;

            if (data.success && data.filter) {
                const newFilter: SavedFilter = {
                    id: data.filter.id,
                    name: data.filter.name,
                    filters: typeof data.filter.filters === 'string'
                        ? JSON.parse(data.filter.filters)
                        : data.filter.filters,
                    created_at: data.filter.created_at,
                    updated_at: data.filter.updated_at || data.filter.created_at,
                };
                const updatedFilters = [newFilter, ...savedFilters];
                setSavedFilters(updatedFilters);
                setSelectedSavedFilterId(String(newFilter.id));
                onFiltersChange?.(updatedFilters);
                setShowSaveModal(false);
                setNotification({ type: 'success', message: 'Filter saved successfully!' });
            }
        } catch (err: any) {
            let errorMsg = 'Failed to save filter. Please try again.';
            if (err.response?.data) {
                const errorData = err.response.data;
                if (errorData.errors) {
                    const firstError = Object.values(errorData.errors)[0];
                    errorMsg = Array.isArray(firstError) ? firstError[0] : String(firstError);
                } else if (errorData.message) {
                    errorMsg = errorData.message;
                }
            } else if (err.message) {
                errorMsg = err.message;
            }
            setNotification({ type: 'error', message: errorMsg });
        } finally {
            setIsSaving(false);
        }
    }, [conditions, appliedConditions, savedFilters, onFiltersChange]);

    // Update existing filter
    const updateFilter = useCallback(async (id: string, name?: string) => {
        setIsSaving(true);

        const validConditions = appliedConditions.length > 0
            ? appliedConditions
            : conditions.filter((c) => c.column && c.condition && c.value !== '');

        if (validConditions.length === 0) {
            setNotification({ type: 'error', message: 'Please apply filters first' });
            setIsSaving(false);
            return;
        }

        try {
            const bodyData: any = {
                filters: JSON.stringify(validConditions),
            };
            if (name) {
                bodyData.name = name;
            }

            const response = await axios.put(`/saved-filters/${id}`, bodyData);

            const data = response.data;

            if (data.success && data.filter) {
                const updatedFilter: SavedFilter = {
                    id: data.filter.id,
                    name: data.filter.name,
                    filters: typeof data.filter.filters === 'string'
                        ? JSON.parse(data.filter.filters)
                        : data.filter.filters,
                    created_at: data.filter.created_at,
                    updated_at: data.filter.updated_at || data.filter.created_at,
                };
                
                const updatedFilters = savedFilters.map(f => String(f.id) === String(updatedFilter.id) ? updatedFilter : f);
                setSavedFilters(updatedFilters);
                onFiltersChange?.(updatedFilters);
                setShowSaveModal(false);
                setNotification({ type: 'success', message: 'Filter updated successfully!' });
            }
        } catch (err: any) {
            let errorMsg = 'Failed to update filter. Please try again.';
            if (err.response?.data) {
                const errorData = err.response.data;
                if (errorData.errors) {
                    const firstError = Object.values(errorData.errors)[0];
                    errorMsg = Array.isArray(firstError) ? firstError[0] : String(firstError);
                } else if (errorData.message) {
                    errorMsg = errorData.message;
                }
            } else if (err.message) {
                errorMsg = err.message;
            }
            setNotification({ type: 'error', message: errorMsg });
        } finally {
            setIsSaving(false);
        }
    }, [conditions, appliedConditions, savedFilters, onFiltersChange]);

    // Load saved filter
    const loadSavedFilter = useCallback((filterId: string) => {
        if (!filterId || filterId === 'none') {
            setSelectedSavedFilterId('');
            return;
        }

        const filter = savedFilters.find((f) => String(f.id) === filterId);
        if (!filter) return;

        setSelectedSavedFilterId(filterId);

        let filterConditions: FilterCondition[];
        if (typeof filter.filters === 'string') {
            filterConditions = JSON.parse(filter.filters);
        } else {
            filterConditions = filter.filters;
        }

        if (Array.isArray(filterConditions) && filterConditions.length > 0) {
            setConditions(filterConditions);
            setAppliedConditions([...filterConditions]);
            setValidationErrors({});

            const params = new URLSearchParams(window.location.search);
            const queryParams: Record<string, any> = {};
            
            // Preserve other non-filter params
            for (const [k, v] of params.entries()) {
                if (!k.includes('__') && !k.startsWith('filters')) {
                    queryParams[k] = v;
                }
            }

            filterConditions.forEach(c => {
                if (!c.column || !c.condition) return;
                const key = `${c.column}__${c.condition.replace(/ /g, '_')}`;
                queryParams[key] = c.value;
            });

            router.get(
                window.location.pathname,
                queryParams,
                {
                    preserveState: true,
                    preserveScroll: true,
                    only: ['clients'],
                }
            );
        }
    }, [savedFilters]);

    // Remove an applied badge
    const removeBadge = useCallback((index: number) => {
        const newApplied = appliedConditions.filter((_, i) => i !== index);
        const newConditions = conditions.filter((c) => {
            const applied = appliedConditions[index];
            return !(c.column === applied.column && c.condition === applied.condition && JSON.stringify(c.value) === JSON.stringify(applied.value));
        });

        if (newApplied.length === 0) {
            resetFilters();
            return;
        }

        setAppliedConditions(newApplied);
        setConditions(newConditions.length > 0 ? newConditions : [createEmptyCondition()]);

        const params = new URLSearchParams(window.location.search);
        const queryParams: Record<string, any> = {};
        
        // Preserve other non-filter params
        for (const [k, v] of params.entries()) {
            if (!k.includes('__') && !k.startsWith('filters')) {
                queryParams[k] = v;
            }
        }
        
        newApplied.forEach(c => {
             const key = `${c.column}__${c.condition.replace(/ /g, '_')}`;
             queryParams[key] = c.value;
        });

        router.get(
            window.location.pathname,
            queryParams,
            {
                preserveState: true,
                preserveScroll: true,
                only: ['clients'],
            }
        );
    }, [appliedConditions, conditions, resetFilters]);

    // Get column label for a filter condition
    const getColumnLabel = useCallback((columnKey: string): string => {
        const col = columns.find((c) => c.key === columnKey);
        return col?.label || columnKey;
    }, [columns]);

    // Selected saved filter name
    const selectedFilterName = useMemo(() => {
        if (!selectedSavedFilterId) return null;
        const filter = savedFilters.find((f) => String(f.id) === selectedSavedFilterId);
        return filter?.name || null;
    }, [selectedSavedFilterId, savedFilters]);

    // Count of unselected saved filters
    const unselectedFiltersCount = useMemo(() => {
        if (!selectedSavedFilterId || savedFilters.length === 0) return savedFilters.length;
        return savedFilters.filter(f => String(f.id) !== selectedSavedFilterId).length;
    }, [selectedSavedFilterId, savedFilters]);

    const hasActiveFilters = appliedConditions.length > 0;

    return (
        <div className="relative">
            {/* Filter Toolbar Row - matches Figma exactly */}
            <div className="flex items-center gap-3 flex-wrap">
                {/* Saved Filters Dropdown */}
                <button
                    type="button"
                    onClick={() => {
                        const el = document.getElementById('saved-filters-select');
                        if (el) el.click();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
                    id="saved-filters-button"
                >
                    <Filter className="h-4 w-4 text-gray-500" />
                    {selectedFilterName ? (
                        <span className="flex items-center gap-1.5">
                            <span className="text-gray-600">Saved Filters :</span>
                            <span className="font-semibold text-[#5555B6]">{selectedFilterName}</span>
                            {unselectedFiltersCount > 0 && (
                                <span className="text-[10px] font-semibold text-[#5555B6]">+{unselectedFiltersCount}</span>
                            )}
                        </span>
                    ) : (
                        <span>Saved Filters</span>
                    )}
                    <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                </button>

                {/* Hidden Select for Saved Filters */}
                {savedFilters.length > 0 && (
                    <div className="absolute opacity-0 pointer-events-none">
                        <Select
                            value={selectedSavedFilterId}
                            onValueChange={loadSavedFilter}
                        >
                            <SelectTrigger id="saved-filters-select" className="h-8 w-44 text-xs">
                                <SelectValue placeholder="Saved Filters" />
                            </SelectTrigger>
                            <SelectContent>
                                {savedFilters.map((sf) => (
                                    <SelectItem key={sf.id} value={String(sf.id)}>
                                        {sf.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}

                {/* Applied Filter Badges */}
                {hasActiveFilters && appliedConditions.map((cond, index) => {
                    const colDef = columns.find(c => c.key === cond.column);
                    return (
                        <FilterBadge
                            key={`badge-${index}-${cond.column}-${cond.condition}`}
                            condition={cond}
                            columnLabel={getColumnLabel(cond.column)}
                            onRemove={() => removeBadge(index)}
                            options={colDef?.options}
                        />
                    );
                })}

                {/* Add New Filters Button */}
                <button
                    type="button"
                    onClick={() => setShowFilterPopup(!showFilterPopup)}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border rounded-full transition-colors ${
                        showFilterPopup
                            ? 'text-[#5555B6] bg-[#F0F0FF] border-[#5555B6]'
                            : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50'
                    }`}
                    id="add-new-filters-button"
                >
                    <Filter className="h-4 w-4" />
                    <span>Add New Filters</span>
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showFilterPopup ? 'rotate-180' : ''}`} />
                </button>

                {/* Save Filter Button - Only shown when filters are applied */}
                {hasActiveFilters && (
                    <>
                        <button
                            type="button"
                            onClick={() => setShowSaveModal(true)}
                            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
                            id="save-filter-button"
                        >
                            <Filter className="h-4 w-4 text-gray-500" />
                            <span>Save Filter</span>
                        </button>

                        {/* Clear Filters Link */}
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="text-sm font-medium text-[#5555B6] hover:text-[#4444A0] transition-colors"
                            id="clear-filters-button"
                        >
                            Clear filters
                        </button>
                    </>
                )}
            </div>

            {/* Notification */}
            {notification && (
                <div
                    className={`mt-2 px-3 py-2 rounded-md text-xs font-medium ${
                        notification.type === 'success'
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                >
                    {notification.message}
                </div>
            )}

            {/* Click outside handler overlay - MUST be before popup so popup renders on top */}
            {showFilterPopup && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowFilterPopup(false)}
                />
            )}

            {/* Apply Filter Popup - Floating popup matching Figma */}
            {showFilterPopup && (
                <div className="absolute left-0 top-full mt-2 z-50 w-[560px] bg-white border border-gray-200 rounded-xl shadow-lg">
                    {/* Popup Header */}
                    <div className="flex items-center justify-between px-5 pt-4 pb-3">
                        <h3 className="text-sm font-semibold text-gray-800">Apply Filter</h3>
                        <button
                            type="button"
                            onClick={() => setShowFilterPopup(false)}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Condition Rows */}
                    <div className="px-5 pb-3 space-y-2.5">
                        {conditions.map((cond, index) => (
                            <FilterConditionRow
                                key={`row-${index}`}
                                condition={cond}
                                columns={columns}
                                index={index}
                                onChange={updateCondition}
                                onRemove={removeCondition}
                                showRemove={conditions.length > 1}
                                validationError={validationErrors[index]}
                                isFirst={index === 0}
                            />
                        ))}
                    </div>

                    {/* Add More Filter */}
                    <div className="px-5 pb-3">
                        <button
                            type="button"
                            onClick={addCondition}
                            disabled={conditions.length >= MAX_CONDITIONS}
                            className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            id="add-more-filter-button"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Add more filter</span>
                        </button>
                    </div>

                    {/* Apply / Reset Buttons */}
                    <div className="flex items-center justify-end gap-3 px-5 py-3 border-t border-gray-100">
                        <Button
                            onClick={applyFilters}
                            size="sm"
                            className="px-6 h-9 text-sm bg-[#5555B6] hover:bg-[#4444A0] text-white rounded-lg"
                            id="apply-filter-button"
                        >
                            Apply
                        </Button>
                        <button
                            type="button"
                            onClick={() => {
                                setConditions([createEmptyCondition()]);
                                setValidationErrors({});
                            }}
                            className="text-sm font-medium text-red-500 hover:text-red-600 transition-colors"
                            id="reset-filter-button"
                        >
                            Reset
                        </button>
                    </div>
                </div>
            )}

            {/* Save Filter Modal */}
            <SaveFilterModal
                open={showSaveModal}
                onOpenChange={setShowSaveModal}
                onSave={saveFilter}
                onUpdate={updateFilter}
                onDelete={async (id: string) => {
                    try {
                        const response = await axios.delete(`/saved-filters/${id}`);
                        const data = response.data;
                        if (data.success) {
                            const updatedFilters = savedFilters.filter(f => String(f.id) !== id);
                            setSavedFilters(updatedFilters);
                            onFiltersChange?.(updatedFilters);
                            if (selectedSavedFilterId === id) {
                                setSelectedSavedFilterId('');
                            }
                            setNotification({ type: 'success', message: 'Filter deleted successfully!' });
                        }
                    } catch (err: any) {
                        let errorMsg = 'Failed to delete filter. Please try again.';
                        if (err.response?.data?.message) {
                            errorMsg = err.response.data.message;
                        }
                        setNotification({ type: 'error', message: errorMsg });
                    }
                }}
                savedFilters={savedFilters}
                selectedFilterId={selectedSavedFilterId}
                isSaving={isSaving}
            />
        </div>
    );
}
