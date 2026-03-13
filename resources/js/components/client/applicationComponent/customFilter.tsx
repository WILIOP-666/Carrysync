import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, ChevronDown, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────────────────────

/** One filter field can hold multiple selected values (OR logic within field). */
export interface ActiveFilter {
    field: string;
    label: string;
    values: string[];   // multiple checkable values
}

interface CustomFilterProps {
    searchQuery?: string;
    setSearchQuery?: (query: string) => void;
    setShowModal?: (show: boolean) => void;
    onFiltersChange?: (filters: ActiveFilter[]) => void;
    filterFields?: { key: string; label: string }[];
    statusOptions?: { value: string; dot?: string }[];
    workflowOptions?: string[];
    partnerOptions?: { id: number | string; name: string }[];
    productOptions?: { id: number | string; name: string }[];
    hideSearch?: boolean;
    hideNewButton?: boolean;
    newButtonLabel?: string;
    searchPlaceholder?: string;
    prefixNode?: React.ReactNode;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const STATUS_OPTIONS = [
    { value: 'In Progress',  dot: 'bg-green-500'  },
    { value: 'At halt',      dot: 'bg-yellow-500' },
    { value: 'Discontinued', dot: 'bg-red-400'    },
];

const WORKFLOW_OPTIONS = [
    'Visa Service',
    'Australian Education',
    'US Service',
    'Accommodation',
    'Insurance Service',
];

/** Only Workflow, Status, Partner, Product — dates removed */
const FILTER_FIELDS = [
    { key: 'workflow', label: 'Workflow' },
    { key: 'status',   label: 'Status'   },
    { key: 'partner',  label: 'Partner'  },
    { key: 'product',  label: 'Product'  },
];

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

// ── Checkbox item ─────────────────────────────────────────────────────────────

interface CheckboxItemProps {
    label: string;
    checked: boolean;
    onChange: () => void;
    dot?: string; // optional colored dot (for status)
}

function CheckboxItem({ label, checked, onChange, dot }: CheckboxItemProps) {
    return (
        <button
            onClick={onChange}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-colors hover:bg-white text-[#344054]"
        >
            {/* Custom checkbox */}
            <span className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                checked
                    ? "bg-[#5555B6] border-[#5555B6]"
                    : "border-[#D0D5DD] bg-white"
            )}>
                {checked && (
                    <svg viewBox="0 0 10 8" className="h-2.5 w-2.5 fill-white">
                        <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                )}
            </span>

            {dot && <span className={cn("h-2 w-2 rounded-full shrink-0", dot)} />}
            <span className="flex-1">{label}</span>
        </button>
    );
}

// ── Filters Dropdown ──────────────────────────────────────────────────────────

interface FiltersDropdownProps {
    activeFilters: ActiveFilter[];
    onToggleValue: (field: string, label: string, value: string) => void;
    onRemoveField: (field: string) => void;
    onClearAll: () => void;
    textInputs: Record<string, string>;
    setTextInputs: React.Dispatch<React.SetStateAction<Record<string, string>>>;
    onTextApply: (field: string, label: string) => void;
    filterFields: { key: string; label: string }[];
    statusOptions: { value: string; dot?: string }[];
    workflowOptions: string[];
    partnerOptions?: { id: number | string; name: string }[];
    productOptions?: { id: number | string; name: string }[];
}

function FiltersDropdown({
    activeFilters,
    onToggleValue,
    onRemoveField,
    onClearAll,
    textInputs,
    setTextInputs,
    onTextApply,
    filterFields,
    statusOptions,
    workflowOptions,
    partnerOptions,
    productOptions,
}: FiltersDropdownProps) {
    const { open, setOpen, ref } = useDropdown();
    const [expandedField, setExpandedField] = useState<string | null>(null);

    // Total number of checked values across all fields
    const activeCount = activeFilters.reduce((sum, f) => sum + f.values.length, 0);

    const getFieldFilter = (field: string) => activeFilters.find(f => f.field === field);
    const isValueChecked = (field: string, value: string) =>
        getFieldFilter(field)?.values.includes(value) ?? false;
    const hasActiveValues = (field: string) => (getFieldFilter(field)?.values.length ?? 0) > 0;

    const toggleField = (key: string) =>
        setExpandedField(prev => (prev === key ? null : key));

    return (
        <div className="flex items-center gap-3">
            {/* ── Trigger button ── */}
            <div className="relative" ref={ref}>
                <button
                    onClick={() => setOpen(v => !v)}
                    className={cn(
                        "relative flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors duration-150 select-none",
                        activeCount > 0
                            ? "border-[#5555B6] text-[#5555B6] bg-white hover:bg-[#F5F5FF]"
                            : "border-[#D0D5DD] text-[#344054] bg-white hover:bg-[#F9FAFB]"
                    )}
                >
                    <Filter className="h-4 w-4" />
                    Filters
                    <ChevronDown className={cn(
                        "h-4 w-4 transition-transform duration-200",
                        open && "rotate-180"
                    )} />

                    {/* Red badge */}
                    {activeCount > 0 && (
                        <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-md">
                            {activeCount}
                        </span>
                    )}
                </button>

                {/* ── Panel ── */}
                {open && (
                    <div
                        className="absolute left-0 top-full mt-2 z-50 rounded-xl border border-[#E4E7EC] bg-white shadow-xl overflow-hidden"
                        style={{ minWidth: '240px' }}
                    >
                        {/* Panel header */}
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

                        {/* Field list */}
                        <div className="py-1">
                            {filterFields.map(({ key, label }) => {
                                const isExpanded = expandedField === key;
                                const fieldIsActive = hasActiveValues(key);
                                const activeValues = getFieldFilter(key)?.values ?? [];

                                return (
                                    <div key={key}>
                                        {/* Field header row */}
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

                                        {/* Checkbox sub-panel */}
                                        {isExpanded && (
                                            <div className="bg-[#FAFAFA] border-t border-[#F2F4F7] px-3 py-2 space-y-0.5">

                                                {/* Workflow checkboxes */}
                                                {key === 'workflow' && workflowOptions.map(opt => (
                                                    <CheckboxItem
                                                        key={opt}
                                                        label={opt}
                                                        checked={isValueChecked(key, opt)}
                                                        onChange={() => onToggleValue(key, label, opt)}
                                                    />
                                                ))}

                                                {/* Status checkboxes */}
                                                {key === 'status' && statusOptions.map(({ value: val, dot }) => (
                                                    <CheckboxItem
                                                        key={val}
                                                        label={val}
                                                        checked={isValueChecked(key, val)}
                                                        onChange={() => onToggleValue(key, label, val)}
                                                        dot={dot}
                                                    />
                                                ))}

                                                {/* Product checkboxes */}
                                                {key === 'product' && productOptions && productOptions.map(opt => (
                                                    <CheckboxItem
                                                        key={opt.id}
                                                        label={opt.name}
                                                        checked={isValueChecked(key, opt.id.toString())}
                                                        onChange={() => onToggleValue(key, label, opt.id.toString())}
                                                    />
                                                ))}

                                                {/* Partner checkboxes */}
                                                {key === 'partner' && partnerOptions && partnerOptions.map(opt => (
                                                    <CheckboxItem
                                                        key={opt.id}
                                                        label={opt.name}
                                                        checked={isValueChecked(key, opt.id.toString())}
                                                        onChange={() => onToggleValue(key, label, opt.id.toString())}
                                                    />
                                                ))}

                                                {/* Partner / Product text + apply */}
                                                {((key === 'partner' && !partnerOptions) || (key === 'product' && !productOptions)) && (
                                                    <div className="flex gap-2 pt-1 pb-0.5">
                                                        <Input
                                                            placeholder={`Type ${label.toLowerCase()}…`}
                                                            className="h-8 text-sm"
                                                            value={textInputs[key] ?? ''}
                                                            onChange={e => setTextInputs(p => ({ ...p, [key]: e.target.value }))}
                                                            onKeyDown={e => e.key === 'Enter' && onTextApply(key, label)}
                                                            autoFocus
                                                        />
                                                        <Button
                                                            size="sm"
                                                            className="h-8 px-3 shrink-0"
                                                            onClick={() => onTextApply(key, label)}
                                                        >
                                                            Apply
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* ── Clear filters link ── */}
            {activeCount > 0 && (
                <button
                    onClick={onClearAll}
                    className="text-sm font-medium text-[#5555B6] hover:text-[#3333A0] transition-colors"
                >
                    Clear filters
                </button>
            )}
        </div>
    );
}

// ── Main Export ───────────────────────────────────────────────────────────────

export default function CustomFilter({
    searchQuery = '',
    setSearchQuery,
    setShowModal,
    onFiltersChange,
    filterFields = FILTER_FIELDS,
    statusOptions = STATUS_OPTIONS,
    workflowOptions = WORKFLOW_OPTIONS,
    partnerOptions,
    productOptions,
    hideSearch = false,
    hideNewButton = false,
    newButtonLabel = "New Application",
    searchPlaceholder = "Search Application",
    prefixNode,
}: CustomFilterProps) {
    const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([]);
    const [textInputs, setTextInputs] = useState<Record<string, string>>({});

    const notify = (updated: ActiveFilter[]) => onFiltersChange?.(updated);

    /** Toggle a checkbox value on/off within a field */
    const toggleValue = (field: string, label: string, value: string) => {
        setActiveFilters(prev => {
            const existing = prev.find(f => f.field === field);
            let updated: ActiveFilter[];

            if (!existing) {
                // First selection for this field
                updated = [...prev, { field, label, values: [value] }];
            } else if (existing.values.includes(value)) {
                // Uncheck: remove this value
                const newValues = existing.values.filter(v => v !== value);
                updated = newValues.length === 0
                    ? prev.filter(f => f.field !== field)          // remove field entirely if empty
                    : prev.map(f => f.field === field ? { ...f, values: newValues } : f);
            } else {
                // Check: add this value
                updated = prev.map(f => f.field === field ? { ...f, values: [...f.values, value] } : f);
            }

            notify(updated);
            return updated;
        });
    };

    /** Remove all values for a field */
    const removeField = (field: string) => {
        setActiveFilters(prev => {
            const updated = prev.filter(f => f.field !== field);
            notify(updated);
            return updated;
        });
    };

    /** Apply a typed text value (Partner / Product) as a single checked item */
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

    return (
        <div className="flex justify-between items-center py-4">
            {/* Left */}
            <div className="flex items-center gap-3">
                {prefixNode}

                {/* Search */}
                {!hideSearch && (
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <Input
                            placeholder={searchPlaceholder}
                            className="pl-10 w-64"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery?.(e.target.value)}
                        />
                    </div>
                )}

                {/* Filters */}
                <FiltersDropdown
                    activeFilters={activeFilters}
                    onToggleValue={toggleValue}
                    onRemoveField={removeField}
                    onClearAll={clearAll}
                    textInputs={textInputs}
                    setTextInputs={setTextInputs}
                    onTextApply={applyText}
                    filterFields={filterFields}
                    statusOptions={statusOptions}
                    workflowOptions={workflowOptions}
                    partnerOptions={partnerOptions}
                    productOptions={productOptions}
                />
            </div>

            {/* Right */}
            {!hideNewButton && setShowModal && (
                <Button className="gap-2" onClick={() => setShowModal(true)}>
                    <Plus className="h-4 w-4" />
                    {newButtonLabel}
                </Button>
            )}
        </div>
    );
}