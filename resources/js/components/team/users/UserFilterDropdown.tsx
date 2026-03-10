import React, { useState, useRef, useEffect } from "react";
import { Filter, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface UserFilterDropdownProps {
    selectedRoles: string[];
    setSelectedRoles: React.Dispatch<React.SetStateAction<string[]>>;
    selectedBranches: string[];
    setSelectedBranches: React.Dispatch<React.SetStateAction<string[]>>;
    selectedStatus: string[];
    setSelectedStatus: React.Dispatch<React.SetStateAction<string[]>>;
    sortedRoles: any[];
    sortedBranches: any[];
    statusOptions: string[];
    badgeStyles: Record<string, string>;
    statusColorMap: Record<string, string>;
}

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

// ── Checkbox item ─────────────────────────────────────────────────────────────

interface CheckboxItemProps {
    label: string;
    checked: boolean;
    onChange: () => void;
    dot?: string; // optional colored dot (for status)
    badgeStyle?: string; // optional badge style (for role/branch)
}

function CheckboxItem({ label, checked, onChange, dot, badgeStyle }: CheckboxItemProps) {
    return (
        <button
            onClick={onChange}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left transition-colors hover:bg-crm-selected-table text-crm-grey-h2"
        >
            {/* Custom checkbox */}
            <span className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                checked
                    ? "bg-crm-primary-normal border-crm-primary-normal"
                    : "border-crm-stroke-hard bg-white"
            )}>
                {checked && (
                    <svg viewBox="0 0 10 8" className="h-2.5 w-2.5 fill-white">
                        <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                )}
            </span>

            {/* Label Rendering (Dot, Badge, or Text) */}
            {dot && <span className={cn("h-2 w-2 rounded-full shrink-0", dot)} />}

            {badgeStyle ? (
                <span className={cn("px-3 py-1 rounded-full text-xs text-center", badgeStyle)}>
                    {label}
                </span>
            ) : (
                <span className="flex-1 text-sm">{label}</span>
            )}
        </button>
    );
}

// ── Main Component ───────────────────────────────────────────────────────────

export default function UserFilterDropdown({
    selectedRoles,
    setSelectedRoles,
    selectedBranches,
    setSelectedBranches,
    selectedStatus,
    setSelectedStatus,
    sortedRoles,
    sortedBranches,
    statusOptions,
    badgeStyles,
    statusColorMap,
}: UserFilterDropdownProps) {

    const [open, setOpen] = useState(false);
    const [expandedField, setExpandedField] = useState<string | null>(null);

    // Calculate active filters count
    const activeCount = selectedRoles.length + selectedBranches.length + selectedStatus.length;

    // Field configuration
    const FILTER_FIELDS = [
        { key: 'role', label: 'Role' },
        { key: 'branch', label: 'Branch' },
        { key: 'status', label: 'Status' }
    ];

    // Helpers
    const toggleField = (key: string) => setExpandedField(prev => (prev === key ? null : key));

    const onClearAll = () => {
        setSelectedRoles([]);
        setSelectedBranches([]);
        setSelectedStatus([]);
    }

    const removeField = (key: string) => {
        if (key === 'role') setSelectedRoles([]);
        if (key === 'branch') setSelectedBranches([]);
        if (key === 'status') setSelectedStatus([]);
    }

    // Toggle specific array element
    const toggleArrayElement = (
        setter: React.Dispatch<React.SetStateAction<string[]>>,
        value: string
    ) => {
        setter(prev =>
            prev.includes(value)
                ? prev.filter(v => v !== value)
                : [...prev, value]
        );
    };

    return (
        <div className="flex items-center gap-3">
            {/* ── Trigger button ── */}
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <button
                        className={cn(
                            "relative flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors duration-150 select-none",
                            activeCount > 0
                                ? "border-crm-primary-normal text-crm-primary-normal bg-white hover:bg-crm-selected-table"
                                : "border-crm-stroke-hard text-crm-grey-h2 bg-white hover:bg-crm-selected-table"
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
                            <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-crm-danger-500 text-[10px] font-bold text-white shadow-md">
                                {activeCount}
                            </span>
                        )}
                    </button>
                </PopoverTrigger>

                {/* ── Panel ── */}
                <PopoverContent
                    align="start"
                    sideOffset={8}
                    className="w-[240px] p-0 z-10 rounded-xl border border-crm-stroke-light bg-white shadow-xl overflow-hidden"
                >
                    {/* Panel header */}
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-crm-stroke-light bg-crm-selected-table">
                        <span className="text-xs font-semibold uppercase tracking-widest text-crm-grey-muted-text">
                            Filter By
                        </span>
                        {activeCount > 0 && (
                            <span className="text-xs font-semibold text-crm-primary-normal">
                                {activeCount} selected
                            </span>
                        )}
                    </div>

                    {/* Field list */}
                    <div className="py-1">
                        {FILTER_FIELDS.map(({ key, label }) => {
                            const isExpanded = expandedField === key;

                            let activeValues: string[] = [];
                            if (key === 'role') activeValues = selectedRoles;
                            if (key === 'branch') activeValues = selectedBranches;
                            if (key === 'status') activeValues = selectedStatus;

                            const fieldIsActive = activeValues.length > 0;

                            return (
                                <div key={key}>
                                    {/* Field header row */}
                                    <button
                                        onClick={() => toggleField(key)}
                                        className={cn(
                                            "w-full flex items-center justify-between px-4 py-3 text-sm text-left transition-colors duration-100",
                                            "hover:bg-crm-selected-table",
                                            isExpanded && "bg-crm-selected-table",
                                        )}
                                    >
                                        <span className={cn(
                                            "font-medium",
                                            fieldIsActive ? "text-crm-primary-normal" : "text-crm-grey-h1"
                                        )}>
                                            {label}
                                            {fieldIsActive && (
                                                <span className="ml-2 text-xs font-normal text-crm-primary-normal opacity-80">
                                                    ({activeValues.length})
                                                </span>
                                            )}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                            {fieldIsActive && (
                                                <span
                                                    role="button"
                                                    tabIndex={0}
                                                    onClick={e => { e.stopPropagation(); removeField(key); }}
                                                    className="p-0.5 rounded hover:bg-crm-danger-50 transition-colors"
                                                >
                                                    <X className="h-3.5 w-3.5 text-crm-primary-normal hover:text-crm-danger-500" />
                                                </span>
                                            )}
                                            <ChevronDown className={cn(
                                                "h-4 w-4 text-crm-grey-h5 transition-transform duration-200",
                                                isExpanded && "rotate-180"
                                            )} />
                                        </div>
                                    </button>

                                    {/* Checkbox sub-panel */}
                                    {isExpanded && (
                                        <div className="bg-crm-grey-backdrop border-t border-crm-stroke-light">
                                            <div className="px-3 py-2 max-h-[260px] overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-crm-stroke-hard [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full space-y-0.5">

                                                {/* Role checkboxes */}
                                                {key === 'role' && sortedRoles.map((role: any) => (
                                                    <CheckboxItem
                                                        key={role.role_name}
                                                        label={role.role_name}
                                                        checked={selectedRoles.includes(role.role_name)}
                                                        onChange={() => toggleArrayElement(setSelectedRoles, role.role_name)}
                                                        badgeStyle={badgeStyles[role.color] || badgeStyles.gray || "bg-white border border-crm-stroke-light text-crm-grey-h2"}
                                                    />
                                                ))}

                                                {/* Branch checkboxes */}
                                                {key === 'branch' && sortedBranches.map((branch: any) => {
                                                    const branchName = branch.office_name || branch.branch_name;
                                                    return (
                                                        <CheckboxItem
                                                            key={branchName}
                                                            label={branchName}
                                                            checked={selectedBranches.includes(branchName)}
                                                            onChange={() => toggleArrayElement(setSelectedBranches, branchName)}
                                                            badgeStyle={badgeStyles[branch.color] || badgeStyles.gray || "bg-white border border-crm-stroke-light text-crm-grey-h2"}
                                                        />
                                                    );
                                                })}

                                                {/* Status checkboxes */}
                                                {key === 'status' && statusOptions.map((statusVal: string) => {
                                                    // Map statusColorMap ('green', 'red', 'orange') to Tailwind background dots
                                                    const colorKey = statusColorMap[statusVal] || 'gray';
                                                    let dotClass = 'bg-crm-grey-h5';
                                                    if (colorKey === 'green') dotClass = 'bg-crm-success-500';
                                                    if (colorKey === 'yellow' || colorKey === 'orange') dotClass = 'bg-crm-warning-500';
                                                    if (colorKey === 'red') dotClass = 'bg-crm-danger-500';

                                                    return (
                                                        <CheckboxItem
                                                            key={statusVal}
                                                            label={statusVal}
                                                            checked={selectedStatus.includes(statusVal)}
                                                            onChange={() => toggleArrayElement(setSelectedStatus, statusVal)}
                                                            dot={dotClass}
                                                        />
                                                    )
                                                })}

                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </PopoverContent>
            </Popover>

            {/* ── Clear filters link ── */}
            {
                activeCount > 0 && (
                    <button
                        onClick={onClearAll}
                        className="text-sm font-medium text-crm-primary-normal hover:text-crm-primary-dark-hover transition-colors"
                    >
                        Clear filters
                    </button>
                )
            }
        </div >
    );
}
