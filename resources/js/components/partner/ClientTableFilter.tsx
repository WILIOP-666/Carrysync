// components/partner/ClientTableFilter.tsx
import { useState, useRef, useEffect } from "react";
import { Search, Filter, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
                <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 text-xs border-gray-300 text-gray-700"
                    onClick={() => { setShowFilterMenu(v => !v); setOpenField(null); }}
                >
                    <Filter className="h-3 w-3" />
                    Filter
                    {activeFilters.length > 0 && (
                        <span className="ml-1 rounded-full bg-primary text-white text-[10px] px-1.5 py-0.5 leading-none">
                            {activeFilters.length}
                        </span>
                    )}
                </Button>

                {showFilterMenu && (
                    <div className="absolute left-0 top-9 z-50 w-56 rounded-lg border border-gray-200 bg-white shadow-lg overflow-hidden">
                        <p className="px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                            Filter By
                        </p>
                        <div className="max-h-80 overflow-y-auto">
                            {FIELD_OPTIONS.map(opt => {
                                const isOpen = openField === opt.field;
                                const options = getOptionsForField(opt.field);
                                const activeCount = activeFilters.find(f => f.field === opt.field)?.values.length ?? 0;
                                return (
                                    <div key={opt.field} className="border-t border-gray-100">
                                        <button
                                            className="flex w-full items-center justify-between px-3 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                                            onClick={() => setOpenField(isOpen ? null : opt.field)}
                                        >
                                            <span className="flex items-center gap-1.5">
                                                {opt.label}
                                                {activeCount > 0 && (
                                                    <span className="rounded-full bg-primary text-white text-[9px] px-1.5 py-0.5 leading-none">
                                                        {activeCount}
                                                    </span>
                                                )}
                                            </span>
                                            <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                                        </button>
                                        {isOpen && (
                                            <div className="bg-gray-50 pb-1">
                                                {options.length === 0 ? (
                                                    <p className="px-4 py-2 text-xs text-gray-400">No options available</p>
                                                ) : (
                                                    options.map(value => {
                                                        const filter = activeFilters.find(f => f.field === opt.field);
                                                        const checked = filter?.values.includes(value) ?? false;
                                                        return (
                                                            <button
                                                                key={value}
                                                                className="flex w-full items-center gap-2.5 px-4 py-1.5 text-xs text-gray-600 hover:bg-gray-100"
                                                                onClick={() => toggleValue(opt.field, opt.label, value)}
                                                            >
                                                                <span className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${checked ? "border-primary bg-primary" : "border-gray-300 bg-white"}`}>
                                                                    {checked && <span className="text-white text-[8px] leading-none">✓</span>}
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
                <button onClick={clearAll} className="text-xs text-gray-400 hover:text-gray-600 underline">
                    Clear all
                </button>
            )}
        </div>
    );
}