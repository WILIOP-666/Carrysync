import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface ActiveFilter {
    field: string;
    label: string;
    values: string[];
}

interface PartnerFilterProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    onFiltersChange?: (filters: ActiveFilter[]) => void;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const WORKFLOW_OPTIONS = [
    'Visa Service',
    'Australian Education',
    'US Service',
    'Accommodation',
    'Insurance Service',
];

const FILTER_FIELDS = [
    { key: 'partner_type', label: 'Partner Type' },
    { key: 'workflow', label: 'Workflow' },
    { key: 'city', label: 'City' },
    { key: 'country', label: 'Country' },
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

// ── Checkbox Item ─────────────────────────────────────────────────────────────

interface CheckboxItemProps {
    label: string;
    checked: boolean;
    onChange: () => void;
}

function CheckboxItem({ label, checked, onChange }: CheckboxItemProps) {
    return (
        <button
            onClick={onChange}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-colors hover:bg-white text-[#344054]"
        >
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
}

function FiltersDropdown({
    activeFilters,
    onToggleValue,
    onRemoveField,
    onClearAll,
    textInputs,
    setTextInputs,
    onTextApply,
}: FiltersDropdownProps) {
    const { open, setOpen, ref } = useDropdown();
    const [expandedField, setExpandedField] = useState<string | null>(null);

    const activeCount = activeFilters.reduce((sum, f) => sum + f.values.length, 0);

    const getFieldFilter = (field: string) => activeFilters.find(f => f.field === field);
    const isValueChecked = (field: string, value: string) =>
        getFieldFilter(field)?.values.includes(value) ?? false;
    const hasActiveValues = (field: string) => (getFieldFilter(field)?.values.length ?? 0) > 0;

    const toggleField = (key: string) =>
        setExpandedField(prev => (prev === key ? null : key));

    // Text-based fields — both partner_type, city, country use search input
    const TEXT_FIELDS = ['partner_type', 'city', 'country'];

    return (
        <div className="flex items-center gap-3">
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
                    {activeCount > 0 && (
                        <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-md">
                            {activeCount}
                        </span>
                    )}
                </button>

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

                                                {/* Text search input for partner_type, city, country */}
                                                {isTextField && (
                                                    <>
                                                        <div className="flex gap-2">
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
                                                        {/* Applied values as removable chips */}
                                                        {activeValues.length > 0 && (
                                                            <div className="flex flex-wrap gap-1 pt-0.5">
                                                                {activeValues.map(v => (
                                                                    <span
                                                                        key={v}
                                                                        className="inline-flex items-center gap-1 rounded-full bg-[#5555B6]/10 border border-[#5555B6]/20 px-2 py-0.5 text-xs text-[#5555B6]"
                                                                    >
                                                                        {v}
                                                                        <button
                                                                            onClick={() => onToggleValue(key, label, v)}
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

                                                {/* Workflow checkboxes */}
                                                {key === 'workflow' && WORKFLOW_OPTIONS.map(opt => (
                                                    <CheckboxItem
                                                        key={opt}
                                                        label={opt}
                                                        checked={isValueChecked(key, opt)}
                                                        onChange={() => onToggleValue(key, label, opt)}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Clear filters link */}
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

export default function PartnerFilter({
    searchQuery,
    setSearchQuery,
    onFiltersChange,
}: PartnerFilterProps) {
    const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([]);
    const [textInputs, setTextInputs] = useState<Record<string, string>>({});

    const notify = (updated: ActiveFilter[]) => onFiltersChange?.(updated);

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

    return (
        <div className="flex items-center gap-3 py-4">
            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                    placeholder="Search partner..."
                    className="pl-10 w-64"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* Filters */}
            <FiltersDropdown
                activeFilters={activeFilters}
                onToggleValue={toggleValue}
                onRemoveField={removeField}
                onClearAll={clearAll}
                textInputs={textInputs}
                setTextInputs={setTextInputs}
                onTextApply={applyText}
            />
        </div>
    );
}