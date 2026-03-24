// components/partner/ClientTableFilter.tsx
import { useState, useRef, useEffect } from "react";
import { Search, Filter, X, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface ClientActiveFilter {
    field: "product" | "workflow" | "currentStage" | "status" | "assignee";
    label: string;
    values: string[];
}

const STATUS_LABELS: Record<string, string> = {
    in_progress: "In Progress",
    completed: "Completed",
    discontinued: "Discontinued",
    enrolled: "Enrolled",
};

interface ClientTableFilterProps {
    searchQuery: string;
    setSearchQuery: (q: string) => void;
    onFiltersChange: (filters: ClientActiveFilter[]) => void;
    products: string[];
    workflows: string[];
    stages: string[];
    assignees: string[];
}

const FIELD_OPTIONS: { field: ClientActiveFilter["field"]; label: string }[] = [
    { field: "product", label: "Product" },
    { field: "workflow", label: "Workflow" },
    { field: "currentStage", label: "Current Stage" },
    { field: "status", label: "Status" },
    { field: "assignee", label: "Assignee" },
];

export function ClientTableFilter({
    searchQuery,
    setSearchQuery,
    onFiltersChange,
    products,
    workflows,
    stages,
    assignees,
}: ClientTableFilterProps) {
    const [activeFilters, setActiveFilters] = useState<ClientActiveFilter[]>([]);
    const [showFilterMenu, setShowFilterMenu] = useState(false);
    const [openField, setOpenField] = useState<ClientActiveFilter["field"] | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handler(e: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setShowFilterMenu(false);
                setOpenField(null);
            }
        }
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    function getOptionsForField(field: ClientActiveFilter["field"]): string[] {
        switch (field) {
            case "product": return products;
            case "workflow": return workflows;
            case "currentStage": return stages;
            case "status": return Object.keys(STATUS_LABELS);
            case "assignee": return assignees;
            default: return [];
        }
    }

    function getLabelForValue(field: ClientActiveFilter["field"], value: string): string {
        if (field === "status") return STATUS_LABELS[value] ?? value;
        return value;
    }

    function toggleValue(field: ClientActiveFilter["field"], fieldLabel: string, value: string) {
        setActiveFilters(prev => {
            const existing = prev.find(f => f.field === field);
            let updated: ClientActiveFilter[];
            if (existing) {
                const hasValue = existing.values.includes(value);
                const newValues = hasValue
                    ? existing.values.filter(v => v !== value)
                    : [...existing.values, value];
                updated = newValues.length === 0
                    ? prev.filter(f => f.field !== field)
                    : prev.map(f => f.field === field ? { ...f, values: newValues } : f);
            } else {
                updated = [...prev, { field, label: fieldLabel, values: [value] }];
            }
            onFiltersChange(updated);
            return updated;
        });
    }

    function removeFilter(field: ClientActiveFilter["field"]) {
        const updated = activeFilters.filter(f => f.field !== field);
        setActiveFilters(updated);
        onFiltersChange(updated);
    }

    function clearAll() {
        setActiveFilters([]);
        onFiltersChange([]);
        setSearchQuery("");
    }

    const activeCount = activeFilters.reduce((sum, f) => sum + f.values.length, 0);
    const hasAny = activeFilters.length > 0 || searchQuery.trim().length > 0;

    return (
        <div className="flex flex-wrap items-center gap-2 py-2" ref={menuRef}>
            {/* Search */}
            <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                <Input
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search clients..."
                    className="h-8 w-52 pl-8 text-xs"
                />
                {searchQuery && (
                    <button onClick={() => setSearchQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        <X className="h-3 w-3" />
                    </button>
                )}
            </div>

            {/* Filter button */}
            <div className="relative">
                <button
                    onClick={() => { setShowFilterMenu(v => !v); setOpenField(null); }}
                    className={cn(
                        "relative flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors duration-150 select-none",
                        activeCount > 0
                            ? "border-[#5555B6] text-[#5555B6] bg-white hover:bg-[#F5F5FF]"
                            : "border-[#D0D5DD] text-[#344054] bg-white hover:bg-[#F9FAFB]"
                    )}
                >
                    <Filter className="h-3.5 w-3.5" />
                    Filter
                    <ChevronDown className={cn(
                        "h-3.5 w-3.5 transition-transform duration-200",
                        showFilterMenu && "rotate-180"
                    )} />
                    {activeCount > 0 && (
                        <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white shadow">
                            {activeCount}
                        </span>
                    )}
                </button>

                {showFilterMenu && (
                    <div className="absolute left-0 top-full mt-2 z-50 w-56 rounded-xl border border-[#E4E7EC] bg-white shadow-xl overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#F2F4F7] bg-[#F9FAFB]">
                            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#667085]">Filter By</span>
                            {activeCount > 0 && (
                                <span className="text-[10px] font-semibold text-[#5555B6]">{activeCount} selected</span>
                            )}
                        </div>
                        <div className="max-h-80 overflow-y-auto py-1">
                            {FIELD_OPTIONS.map(opt => {
                                const isOpen = openField === opt.field;
                                const options = getOptionsForField(opt.field);
                                const fieldActiveCount = activeFilters.find(f => f.field === opt.field)?.values.length ?? 0;
                                const fieldIsActive = fieldActiveCount > 0;
                                return (
                                    <div key={opt.field} className="border-t border-gray-100 first:border-t-0">
                                        <button
                                            className={cn(
                                                "flex w-full items-center justify-between px-4 py-3 text-xs text-left transition-colors",
                                                "hover:bg-[#F9FAFB]",
                                                isOpen && "bg-[#F5F5FF]"
                                            )}
                                            onClick={() => setOpenField(isOpen ? null : opt.field)}
                                        >
                                            <span className={cn("font-medium", fieldIsActive ? "text-[#5555B6]" : "text-[#101828]")}>
                                                {opt.label}
                                                {fieldIsActive && (
                                                    <span className="ml-1.5 text-[10px] font-normal text-[#5555B6] opacity-80">
                                                        ({fieldActiveCount})
                                                    </span>
                                                )}
                                            </span>
                                            <div className="flex items-center gap-1.5">
                                                {fieldIsActive && (
                                                    <span
                                                        role="button"
                                                        tabIndex={0}
                                                        onClick={e => { e.stopPropagation(); removeFilter(opt.field); }}
                                                        className="p-0.5 rounded hover:bg-red-50"
                                                    >
                                                        <X className="h-3 w-3 text-[#5555B6] hover:text-red-500" />
                                                    </span>
                                                )}
                                                <ChevronDown className={cn(
                                                    "h-3.5 w-3.5 text-[#98A2B3] transition-transform duration-200",
                                                    isOpen && "rotate-180"
                                                )} />
                                            </div>
                                        </button>
                                        {isOpen && (
                                            <div className="bg-[#FAFAFA] border-t border-[#F2F4F7] px-2 py-1 space-y-0.5">
                                                {options.length === 0 ? (
                                                    <p className="px-3 py-2 text-xs text-gray-400">No options available</p>
                                                ) : (
                                                    options.map(value => {
                                                        const checked = activeFilters.find(f => f.field === opt.field)?.values.includes(value) ?? false;
                                                        return (
                                                            <button
                                                                key={value}
                                                                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-left hover:bg-white text-[#344054] transition-colors"
                                                                onClick={() => toggleValue(opt.field, opt.label, value)}
                                                            >
                                                                <span className={cn(
                                                                    "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-colors",
                                                                    checked ? "bg-[#5555B6] border-[#5555B6]" : "border-[#D0D5DD] bg-white"
                                                                )}>
                                                                    {checked && (
                                                                        <svg viewBox="0 0 10 8" className="h-2.5 w-2.5 fill-white">
                                                                            <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                                                                        </svg>
                                                                    )}
                                                                </span>
                                                                <span className="truncate">{getLabelForValue(opt.field, value)}</span>
                                                            </button>
                                                        );
                                                    })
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

            {/* Active filter chips */}
            {activeFilters.map(filter => (
                <div key={filter.field} className="flex items-center gap-1 rounded-full border border-primary/30 bg-primary/5 px-2.5 py-1 text-xs text-primary">
                    <span className="font-medium">{filter.label}:</span>
                    <span>{filter.values.map(v => getLabelForValue(filter.field, v)).join(", ")}</span>
                    <button onClick={() => removeFilter(filter.field)} className="ml-1 hover:text-primary/70">
                        <X className="h-3 w-3" />
                    </button>
                </div>
            ))}

            {hasAny && (
                <button onClick={clearAll} className="text-xs font-medium text-[#5555B6] hover:text-[#3333A0] transition-colors">
                    Clear all
                </button>
            )}
        </div>
    );
}