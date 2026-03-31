import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Filter, ChevronDown, X, ListFilter, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import axios from "axios";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ActiveFilter {
    field: string;
    label: string;
    values: string[];
}

interface ProductFilterProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    onFiltersChange?: (filters: ActiveFilter[]) => void;
    children?: React.ReactNode;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const FILTER_FIELDS = [
    { key: 'product_type', label: 'Product Type' },
    { key: 'partner_name', label: 'Associate Partner' },
    { key: 'sync', label: 'Sync Status' },
    { key: 'branch', label: 'Branch' },
];

const TEXT_FIELDS = ['product_type', 'partner_name', 'sync', 'branch'];

// ── Hook ──────────────────────────────────────────────────────────────────────

function useDropdown() {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handler(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        }
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    return { open, setOpen, ref };
}

// ── Filters Dropdown ──────────────────────────────────────────────────────────

interface FiltersDropdownProps {
    activeFilters: ActiveFilter[];
    onToggleValue: (field: string, label: string, value: string) => void;
    onRemoveField: (field: string) => void;
    textInputs: Record<string, string>;
    setTextInputs: React.Dispatch<React.SetStateAction<Record<string, string>>>;
    onTextApply: (field: string, label: string) => void;
    onSaveCurrentFilter: () => void;
}

function FiltersDropdown({
    activeFilters,
    onToggleValue,
    onRemoveField,
    textInputs,
    setTextInputs,
    onTextApply,
    onSaveCurrentFilter,
}: FiltersDropdownProps) {
    const { open, setOpen, ref } = useDropdown();
    const [expandedField, setExpandedField] = useState<string | null>(null);

    const activeCount = activeFilters.reduce((sum, f) => sum + f.values.length, 0);

    const getFieldFilter = (field: string) => activeFilters.find(f => f.field === field);
    const hasActiveValues = (field: string) => (getFieldFilter(field)?.values.length ?? 0) > 0;

    const toggleField = (key: string) =>
        setExpandedField(prev => (prev === key ? null : key));

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setOpen(v => !v)}
                className={cn(
                    "relative flex items-center gap-1.5 px-3 h-10 rounded-lg border text-sm font-medium transition-colors duration-150 select-none",
                    activeCount > 0
                        ? "border-[#5555B6] text-[#5555B6] bg-white hover:bg-[#F5F5FF]"
                        : "border-[#D0D5DD] text-[#344054] bg-white hover:bg-[#F9FAFB]"
                )}
            >
                <Filter className="h-3.5 w-3.5" />
                Filters
                <ChevronDown className={cn(
                    "h-3.5 w-3.5 transition-transform duration-200",
                    open && "rotate-180"
                )} />
                {activeCount > 0 && (
                    <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-md">
                        {activeCount}
                    </span>
                )}
            </button>

            {open && (
                <div
                    className="absolute right-0 top-full mt-2 z-50 rounded-xl border border-[#E4E7EC] bg-white shadow-xl overflow-hidden"
                    style={{ minWidth: '240px' }}
                >
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#F2F4F7] bg-[#F9FAFB]">
                        <span className="text-xs font-semibold uppercase tracking-widest text-[#667085]">
                            Filter By
                        </span>
                        {activeCount > 0 && (
                            <span className="text-xs font-semibold text-[#5555B6]">
                                {activeCount} selected
                            </span>
                        )}
                    </div>

                    <div className="max-h-100 overflow-y-auto py-1">
                        {FILTER_FIELDS.map(({ key, label }) => {
                            const isExpanded = expandedField === key;
                            const fieldIsActive = hasActiveValues(key);
                            const activeValues = getFieldFilter(key)?.values ?? [];
                            const isTextField = TEXT_FIELDS.includes(key);

                            return (
                                <div key={key}>
                                    <button
                                        onClick={() => toggleField(key)}
                                        className={cn(
                                            "w-full flex items-center justify-between px-4 py-3 text-sm text-left transition-colors duration-100",
                                            "hover:bg-[#F9FAFB]",
                                            isExpanded && "bg-[#F5F5FF]",
                                        )}
                                    >
                                        <span className={cn(
                                            "font-medium",
                                            fieldIsActive ? "text-[#5555B6]" : "text-[#101828]"
                                        )}>
                                            {label}
                                            {fieldIsActive && (
                                                <span className="ml-2 text-xs font-normal text-[#5555B6] opacity-80">
                                                    ({activeValues.length})
                                                </span>
                                            )}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                            {fieldIsActive && (
                                                <span
                                                    role="button"
                                                    tabIndex={0}
                                                    onClick={e => { e.stopPropagation(); onRemoveField(key); }}
                                                    className="p-0.5 rounded hover:bg-red-50 transition-colors"
                                                >
                                                    <X className="h-3.5 w-3.5 text-[#5555B6] hover:text-red-500" />
                                                </span>
                                            )}
                                            <ChevronDown className={cn(
                                                "h-4 w-4 text-[#98A2B3] transition-transform duration-200",
                                                isExpanded && "rotate-180"
                                            )} />
                                        </div>
                                    </button>

                                    {isExpanded && (
                                        <div className="bg-[#FAFAFA] border-t border-[#F2F4F7] px-3 py-2 space-y-1.5">
                                            {isTextField && (
                                                <>
                                                    <div className="flex gap-2">
                                                        <Input
                                                            placeholder={`Type ${label.toLowerCase()}…`}
                                                            className="h-8 text-sm"
                                                            value={textInputs[key] ?? ''}
                                                            onChange={e => setTextInputs(p => ({ ...p, [key]: e.target.value }))}
                                                            onKeyDown={e => {
                                                                if (e.key === 'Enter') {
                                                                    e.preventDefault();
                                                                    onTextApply(key, label);
                                                                }
                                                            }}
                                                            autoFocus
                                                        />
                                                        <Button
                                                            size="sm"
                                                            className="h-8 px-3 shrink-0"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                onTextApply(key, label);
                                                            }}
                                                        >
                                                            Apply
                                                        </Button>
                                                    </div>
                                                    {activeValues.length > 0 && (
                                                        <div className="flex flex-wrap gap-1 pt-0.5">
                                                            {activeValues.map(v => (
                                                                <span
                                                                    key={v}
                                                                    className="inline-flex items-center gap-1 rounded-full bg-[#5555B6]/10 border border-[#5555B6]/20 px-2 py-0.5 text-xs text-[#5555B6]"
                                                                >
                                                                    {v}
                                                                    <button
                                                                        onClick={(e) => {
                                                                            e.preventDefault();
                                                                            onToggleValue(key, label, v);
                                                                        }}
                                                                        className="hover:text-red-500"
                                                                    >
                                                                        <X className="h-2.5 w-2.5" />
                                                                    </button>
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    
                    {/* Checklist to save filters history */}
                    {activeCount > 0 && (
                        <div className="border-t border-[#F2F4F7] bg-[#F9FAFB] px-4 py-3 cursor-pointer hover:bg-[#F2F4F7] transition-colors"
                             onClick={(e) => {
                                 // Prevent the event from bubbling up and skipping our click logic
                                 e.preventDefault();
                                 onSaveCurrentFilter();
                                 setOpen(false); // Optionally close after saving
                             }}>
                            <label className="flex items-center gap-2 text-sm font-medium text-[#5555B6] cursor-pointer">
                                <Checkbox className="border-[#5555B6] data-[state=checked]:bg-[#5555B6]" checked={false} />
                                Save the filters history
                            </label>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// ── Saved Filters Dropdown ───────────────────────────────────────────────────

interface SavedFiltersDropdownProps {
    savedFiltersList: any[];
    onApplySavedFilter: (filterRecord: any) => void;
    onDeleteSavedFilter: (id: number) => void;
}

function SavedFiltersDropdown({ savedFiltersList, onApplySavedFilter, onDeleteSavedFilter }: SavedFiltersDropdownProps) {
    const { open, setOpen, ref } = useDropdown();

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setOpen(v => !v)}
                className="relative flex items-center gap-1.5 px-3 h-10 rounded-lg border border-[#D0D5DD] text-sm font-medium text-[#344054] bg-white hover:bg-[#F9FAFB] transition-colors duration-150 select-none"
            >
                <ListFilter className="h-3.5 w-3.5 text-[#667085]" />
                Saved Filters
                <ChevronDown className={cn(
                    "h-3.5 w-3.5 text-[#98A2B3] transition-transform duration-200",
                    open && "rotate-180"
                )} />
            </button>

            {open && (
                <div
                    className="absolute right-0 top-full mt-2 z-50 rounded-xl border border-[#E4E7EC] bg-white shadow-xl overflow-hidden"
                    style={{ minWidth: '260px' }}
                >
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#F2F4F7] bg-[#F9FAFB]">
                        <span className="text-xs font-semibold uppercase tracking-widest text-[#667085]">
                            Filter History
                        </span>
                        <span className="text-xs font-semibold text-[#5555B6]">
                            {savedFiltersList.length} saved
                        </span>
                    </div>

                    <div className="max-h-100 overflow-y-auto py-1">
                        {savedFiltersList.length === 0 ? (
                            <div className="px-4 py-3 text-sm text-[#667085] italic text-center">
                                No saved filters found.
                            </div>
                        ) : (
                            savedFiltersList.map((record) => (
                                <div key={record.id} className="w-full flex items-center justify-between px-4 py-3 text-sm text-left hover:bg-[#F9FAFB] border-b border-[#F2F4F7] last:border-0 group cursor-pointer"
                                     onClick={() => {
                                         onApplySavedFilter(record);
                                         setOpen(false);
                                     }}>
                                    <div className="flex flex-col">
                                        <span className="font-medium text-[#101828] line-clamp-1">{record.name}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <span
                                            role="button"
                                            tabIndex={0}
                                            onClick={e => { e.stopPropagation(); onDeleteSavedFilter(record.id); }}
                                            className="p-1.5 rounded hover:bg-red-50 text-[#98A2B3] hover:text-red-500 transition-colors"
                                            title="Delete saved filter"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Main Export ───────────────────────────────────────────────────────────────

export default function ProductFilter({
    searchQuery,
    setSearchQuery,
    onFiltersChange,
    children,
}: ProductFilterProps) {
    const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([]);
    const [textInputs, setTextInputs] = useState<Record<string, string>>({});
    const [savedFiltersList, setSavedFiltersList] = useState<any[]>([]);

    useEffect(() => {
        // Fetch saved filters on mount
        axios.get('/saved-filters')
            .then(res => {
                if (res.data?.filters) {
                    setSavedFiltersList(res.data.filters);
                }
            })
            .catch(err => console.error('Error fetching saved filters', err));
    }, []);

    const notify = (updated: ActiveFilter[]) => {
        if (onFiltersChange) {
            onFiltersChange(updated);
        }
    };

    const toggleValue = (field: string, label: string, value: string) => {
        setActiveFilters(prev => {
            const existing = prev.find(f => f.field === field);
            let updated: ActiveFilter[];

            if (!existing) {
                updated = [...prev, { field, label, values: [value] }];
            } else if (existing.values.includes(value)) {
                const newValues = existing.values.filter(v => v !== value);
                updated = newValues.length === 0
                    ? prev.filter(f => f.field !== field)
                    : prev.map(f => f.field === field ? { ...f, values: newValues } : f);
            } else {
                updated = prev.map(f => f.field === field ? { ...f, values: [...f.values, value] } : f);
            }

            notify(updated);
            return updated;
        });
    };

    const removeField = (field: string) => {
        setActiveFilters(prev => {
            const updated = prev.filter(f => f.field !== field);
            notify(updated);
            return updated;
        });
    };

    const applyText = (field: string, label: string) => {
        const value = (textInputs[field] ?? '').trim();
        if (!value) return;
        toggleValue(field, label, value);
        setTextInputs(p => ({ ...p, [field]: '' }));
    };

    const clearAll = () => {
        setActiveFilters([]);
        notify([]);
    };

    // Database Interactions
    const saveCurrentFilter = async () => {
        if (activeFilters.length === 0) return;
        
        // Build payload according to Laravel Validation
        // Change name to only the filter typed
        const filterName = activeFilters
            .map(f => `${f.label}: ${f.values.join(', ')}`)
            .join(' | ');
        
        const payload = {
            name: filterName,
            filters: JSON.stringify(activeFilters.map(f => ({
                column: f.field,
                condition: 'in',
                value: f.values
            })))
        };

        try {
            const res = await axios.post('/saved-filters', payload);
            if (res.data?.filter) {
                // Prepend the new saved filter securely to the state
                setSavedFiltersList(prev => [res.data.filter, ...prev]);
            }
        } catch (err) {
            console.error('Failed to save filter', err);
            window.alert('Failed to save filter configuration.');
        }
    };

    const applySavedFilter = (record: any) => {
        if (!Array.isArray(record.filters)) return;
        
        // Re-construct the internal ActiveFilter array configuration
        const loadedFilters: ActiveFilter[] = record.filters.map((f: any) => {
            const labelObj = FILTER_FIELDS.find(field => field.key === f.column);
            return {
                field: f.column,
                label: labelObj ? labelObj.label : f.column,
                values: f.value // assuming "value" holds array of strings based on our POST config
            };
        });
        
        setActiveFilters(loadedFilters);
        notify(loadedFilters);
    };

    const deleteSavedFilter = async (id: number) => {
        try {
            await axios.delete(`/saved-filters/${id}`);
            setSavedFiltersList(prev => prev.filter(f => f.id !== id));
        } catch (err) {
            console.error('Failed to delete filter', err);
        }
    };

    const activeCount = activeFilters.reduce((sum, f) => sum + f.values.length, 0);

    return (
        <div className="flex items-center justify-between gap-3 w-full">
            {/* Left: Search + Filters */}
            <div className="flex items-center gap-2">
                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-3.5 w-3.5" />
                    <Input
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 h-10 w-80 border-[#D0D5DD] bg-white text-sm"
                    />
                </div>

                {activeCount > 0 && (
                    <button
                        onClick={clearAll}
                        className="text-xs font-medium text-[#5555B6] hover:text-[#3333A0] transition-colors"
                    >
                        Clear filters
                    </button>
                )}

                <FiltersDropdown
                    activeFilters={activeFilters}
                    onToggleValue={toggleValue}
                    onRemoveField={removeField}
                    textInputs={textInputs}
                    setTextInputs={setTextInputs}
                    onTextApply={applyText}
                    onSaveCurrentFilter={saveCurrentFilter}
                />

                <SavedFiltersDropdown
                    savedFiltersList={savedFiltersList}
                    onApplySavedFilter={applySavedFilter}
                    onDeleteSavedFilter={deleteSavedFilter}
                />
            </div>

            {/* Right: Actions (e.g. New Product) */}
            {children && (
                <div className="flex items-center">
                    {children}
                </div>
            )}
        </div>
    );
}
