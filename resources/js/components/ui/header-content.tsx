import { useState } from 'react';
import { IconAssets } from '@/components/icon-assets';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { CalendarIcon, X } from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Branch {
    office_branch_id: number | string;
    office_name: string;
}

export interface DateRange {
    from: string; // YYYY-MM-DD
    to: string;   // YYYY-MM-DD
}

export type DateFilterValue =
    | 'today'
    | 'yesterday'
    | 'this_week'
    | 'last_week'
    | 'this_month'
    | 'last_month'
    | 'custom';

export interface HeaderContentProps {
    /** Page title shown next to the icon */
    title: string;
    /** SVG asset name inside /assets/*.svg (from icon-assets) */
    iconName?: string;
    /** List of office branches fetched from the backend */
    branches?: Branch[];
    /** Currently selected branch id. Pass "all" for "All Branches". */
    selectedBranch?: string;
    /** Fires whenever the user picks a branch */
    onBranchChange?: (branchId: string) => void;
    /** Currently selected preset date filter */
    selectedDate?: DateFilterValue | null;
    /** Custom range when selectedDate === "custom" */
    dateRange?: DateRange | null;
    /** Fires for preset selects */
    onDateChange?: (value: DateFilterValue) => void;
    /** Fires when a custom range is confirmed */
    onDateRangeChange?: (range: DateRange) => void;
    /** Optional search query */
    searchQuery?: string;
    /** Fires when search query changes */
    onSearchChange?: (query: string) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const DATE_PRESETS: { value: DateFilterValue; label: string }[] = [
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'this_week', label: 'This Week' },
    { value: 'last_week', label: 'Last Week' },
    { value: 'this_month', label: 'This Month' },
    { value: 'last_month', label: 'Last Month' },
    { value: 'custom', label: 'Custom Range…' },
];

function formatDateLabel(value: DateFilterValue | null | undefined, range: DateRange | null | undefined): string {
    if (!value) return 'Date';
    if (value === 'custom' && range?.from && range?.to) {
        return `${range.from} → ${range.to}`;
    }
    return DATE_PRESETS.find((p) => p.value === value)?.label ?? 'Date';
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function HeaderContent({
    title,
    iconName,
    branches = [],
    selectedBranch,
    onBranchChange,
    selectedDate,
    dateRange,
    onDateChange,
    onDateRangeChange,
    searchQuery,
    onSearchChange,
}: HeaderContentProps) {
    // Local state for the custom date‑range picker
    const [customOpen, setCustomOpen] = useState(false);
    const [localFrom, setLocalFrom] = useState(dateRange?.from ?? '');
    const [localTo, setLocalTo] = useState(dateRange?.to ?? '');

    function handlePresetChange(value: string) {
        if (value === 'custom') {
            setCustomOpen(true);
        } else {
            setCustomOpen(false);
            onDateChange?.(value as DateFilterValue);
        }
    }

    function handleCustomConfirm() {
        if (localFrom && localTo) {
            onDateChange?.('custom');
            onDateRangeChange?.({ from: localFrom, to: localTo });
            setCustomOpen(false);
        }
    }

    function handleCustomClear() {
        setLocalFrom('');
        setLocalTo('');
        setCustomOpen(false);
        onDateChange?.(undefined as unknown as DateFilterValue); // clears filter
    }

    const showCustomPicker = selectedDate === 'custom' || customOpen;

    return (
        <div className="border-b border-gray-200 bg-white">
            <div className="flex items-center justify-between px-6 py-4">
                {/* ── Left: icon + title ── */}
                <div className="flex items-center gap-2">
                    <SidebarTrigger className="-ml-" />
                    <div className="h-4 w-px bg-gray-200 mx-0.5" />
                    {iconName && (
                        <IconAssets name={iconName} className="w-5 h-5" />
                    )}
                    <h1 className="text-base font-medium text-gray-700">{title}</h1>
                </div>

                {/* ── Right: filters ── */}
                <div className="flex items-center gap-2">
                    {/* Search filter */}
                    {onSearchChange && (
                        <div className="relative w-full md:w-64">
                            <IconAssets
                                name="search"
                                className="absolute left-3 top-2.5 opacity-70 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchQuery ?? ''}
                                onChange={(e) => onSearchChange(e.target.value)}
                                className="w-full pl-9 pr-3 h-8 border border-gray-300 rounded-md text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus-visible:outline-none" />
                        </div>
                    )}

                    {/* Branch filter */}
                    {(branches.length > 0 || onBranchChange) && (
                        <Select
                            value={selectedBranch ?? 'all'}
                            onValueChange={(val) => onBranchChange?.(val)}>
                            <SelectTrigger className="h-8 w-44 border-gray-300 text-xs">
                                <SelectValue placeholder="All Branches">
                                    {selectedBranch === 'all' || !selectedBranch ? 'All Branches' : (
                                        (() => {
                                            const b = branches.find(x => {
                                                const id = String(x.office_branch_id || (x as any).id || x.office_name || (x as any).branch_name);
                                                return id === String(selectedBranch);
                                            });
                                            return b ? (b.office_name || (b as any).branch_name || 'Selected') : 'All Branches';
                                        })()
                                    )}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Branches</SelectItem>
                                {branches.map((branch, index) => {
                                    const branchId = String(branch.office_branch_id || (branch as any).id || branch.office_name || (branch as any).branch_name || index);
                                    return (
                                        <SelectItem
                                            key={branchId}
                                            value={branchId}
                                        >
                                            {branch.office_name || (branch as any).branch_name}
                                        </SelectItem>
                                    );
                                })}
                            </SelectContent>
                        </Select>
                    )}

                    {/* Date filter (preset + custom range via popover) */}
                    {onDateChange && !showCustomPicker && (
                        <Select
                            value={selectedDate ?? ''}
                            onValueChange={handlePresetChange}>
                            <SelectTrigger className="h-8 w-36 border-gray-300 text-xs">
                                <SelectValue placeholder="Date">
                                    {formatDateLabel(selectedDate, dateRange)}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {DATE_PRESETS.map((p) => (
                                    <SelectItem key={p.value} value={p.value}>
                                        {p.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}

                    {/* Custom date‑range popover */}
                    {onDateChange && (
                        <Popover open={showCustomPicker} onOpenChange={setCustomOpen}>
                            <PopoverTrigger asChild>
                                {showCustomPicker ? (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 gap-1 text-xs border-gray-300 text-gray-600"
                                    >
                                        <CalendarIcon className="w-3.5 h-3.5" />
                                        {localFrom && localTo
                                            ? `${localFrom} → ${localTo}`
                                            : 'Pick range…'}
                                    </Button>
                                ) : (
                                    // invisible anchor – popover is triggered programmatically
                                    <span />
                                )}
                            </PopoverTrigger>

                            <PopoverContent className="w-72 p-4 space-y-3" align="end">
                                <p className="text-xs font-semibold text-gray-600 mb-1">
                                    Custom Date Range
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                        <label className="text-xs text-gray-500">From</label>
                                        <input
                                            type="date"
                                            value={localFrom}
                                            onChange={(e) => setLocalFrom(e.target.value)}
                                            className="w-full h-8 rounded-md border border-gray-300 px-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs text-gray-500">To</label>
                                        <input
                                            type="date"
                                            value={localTo}
                                            min={localFrom}
                                            onChange={(e) => setLocalTo(e.target.value)}
                                            className="w-full h-8 rounded-md border border-gray-300 px-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-between gap-2 pt-1">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 text-xs gap-1 text-gray-500"
                                        onClick={handleCustomClear}
                                    >
                                        <X className="w-3 h-3" /> Clear
                                    </Button>
                                    <Button
                                        size="sm"
                                        className="h-7 text-xs"
                                        disabled={!localFrom || !localTo}
                                        onClick={handleCustomConfirm}
                                    >
                                        Apply
                                    </Button>
                                </div>
                            </PopoverContent>
                        </Popover>
                    )}
                </div>
            </div>
        </div>
    );
}