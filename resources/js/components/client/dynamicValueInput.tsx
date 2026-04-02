import React from 'react';
import axios from 'axios';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import SelectPills from '@/components/ui/select-pills';
import type { ColumnType, SelectOption, DateRange } from '@/types/filter';

/**
 * Custom hook for horizontal drag-to-scroll on a container.
 * Enables click-and-drag scrolling with hidden scrollbar.
 * Uses a 3px dead-zone so normal clicks still pass through.
 */
function useDragScroll() {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const isPointerDown = React.useRef(false);
    const isDragging = React.useRef(false);
    const startX = React.useRef(0);
    const scrollLeftStart = React.useRef(0);
    const DRAG_THRESHOLD = 3; // pixels before drag kicks in

    const onMouseDown = React.useCallback((e: React.MouseEvent) => {
        const el = containerRef.current;
        if (!el) return;
        if (e.button !== 0) return;
        isPointerDown.current = true;
        isDragging.current = false;
        startX.current = e.pageX;
        scrollLeftStart.current = el.scrollLeft;
    }, []);

    const onMouseMove = React.useCallback((e: React.MouseEvent) => {
        if (!isPointerDown.current) return;
        const el = containerRef.current;
        if (!el) return;

        const dx = e.pageX - startX.current;

        // Only start dragging after threshold is exceeded
        if (!isDragging.current) {
            if (Math.abs(dx) < DRAG_THRESHOLD) return;
            isDragging.current = true;
            el.style.cursor = 'grabbing';
            el.style.userSelect = 'none';
        }

        e.preventDefault();
        el.scrollLeft = scrollLeftStart.current - dx;
    }, []);

    const onMouseUp = React.useCallback(() => {
        isPointerDown.current = false;
        isDragging.current = false;
        const el = containerRef.current;
        if (el) {
            el.style.cursor = 'grab';
            el.style.userSelect = '';
        }
    }, []);

    const onMouseLeave = React.useCallback(() => {
        isPointerDown.current = false;
        isDragging.current = false;
        const el = containerRef.current;
        if (el) {
            el.style.cursor = 'grab';
            el.style.userSelect = '';
        }
    }, []);

    return {
        containerRef,
        dragHandlers: {
            onMouseDown,
            onMouseMove,
            onMouseUp,
            onMouseLeave,
        },
    };
}

interface DynamicValueInputProps {
    columnType: ColumnType;
    condition: string;
    value: string | string[] | DateRange;
    onChange: (value: string | string[] | DateRange) => void;
    options?: SelectOption[];
    validationError?: string;
    disabled?: boolean;
    columnKey?: string;
}

const ComboboxInput = ({ value, onChange, options, disabled, validationError, columnKey }: any) => {
    const [open, setOpen] = React.useState(false);
    const selectedOption = options.find((opt: any) => opt.value === value);

    return (
        <div className="flex-1 min-w-0">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        disabled={disabled}
                        className={`flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${validationError ? 'border-red-500 focus:ring-red-500/20' : ''}`}
                    >
                        <span className="truncate">
                            {selectedOption ? selectedOption.label : "Select value..."}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </button>
                </PopoverTrigger>
                <PopoverContent className="w-full min-w-[200px] p-0" align="start">
                    <Command>
                        <CommandInput placeholder="Search..." className="h-9 text-xs" />
                        <CommandList>
                            <CommandEmpty className="py-2 text-center text-xs">No result found.</CommandEmpty>
                            <CommandGroup>
                                {options.map((opt: any) => (
                                    <CommandItem
                                        key={opt.value}
                                        value={opt.label}
                                        onSelect={() => {
                                            onChange(opt.value);
                                            setOpen(false);
                                        }}
                                        className="text-xs"
                                    >

                                        {columnKey === 'assignee' ? (
                                            <div className="flex items-center gap-2">
                                                {opt.avatar ? (
                                                    <img src={opt.avatar} alt={opt.label} className="w-5 h-5 rounded-full object-cover border border-gray-200 shrink-0" />
                                                ) : (
                                                    <div className="w-5 h-5 shrink-0">
                                                        <span data-slot="avatar-fallback" className="bg-[#c4c4f6] flex size-full items-center justify-center rounded-full text-[#6363AE] text-[9px] font-semibold uppercase">
                                                            {opt.label?.charAt(0) || '?'}
                                                        </span>
                                                    </div>
                                                )}
                                                <span>{opt.label}</span>
                                            </div>
                                        ) : (
                                            opt.avatar ? (
                                                <div className="flex items-center gap-2">
                                                    <img src={opt.avatar} alt={opt.label} className="w-5 h-5 rounded-full object-cover border border-gray-200 shrink-0" />
                                                    <span>{opt.label}</span>
                                                </div>
                                            ) : (
                                                opt.label
                                            )
                                        )}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
            {validationError && (
                <p className="text-red-500 text-[10px] mt-1">{validationError}</p>
            )}
        </div>
    );
};

// Multi-label button component for select type with pills and +N counter
const MultiLabelButton = ({ value, onChange, options, disabled, validationError, columnKey }: any) => {
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");
    const { containerRef: dragRef, dragHandlers } = useDragScroll();

    // Normalize value to array
    const normalizedValues = React.useMemo(() => {
        if (Array.isArray(value)) {
            return value;
        }
        if (typeof value === 'string' && value.trim() !== '') {
            return [value];
        }
        return [];
    }, [value]);

    // Get selected options
    const selectedOptions = React.useMemo(() => {
        return normalizedValues.map((v: string) => options.find((opt: any) => opt.value === v)).filter(Boolean);
    }, [normalizedValues, options]);

    const displayCount = Math.min(selectedOptions.length, 2);
    const displayedOptions = selectedOptions.slice(0, displayCount);
    const extraCount = selectedOptions.length - displayCount;

    const handleToggleOption = (opt: any) => {
        if (normalizedValues.includes(opt.value)) {
            // Remove from array
            onChange(normalizedValues.filter((v: string) => v !== opt.value));
        } else {
            // Add to array (Prepend)
            onChange([opt.value, ...normalizedValues]);
        }
    };

    const handleRemove = (e: React.MouseEvent, optValue: string) => {
        e.stopPropagation();
        onChange(normalizedValues.filter((v: string) => v !== optValue));
    };

    const filteredOptions = options.filter((opt: any) =>
        opt.label.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="flex-1 min-w-0">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        disabled={disabled}
                        className={`flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${validationError ? 'border-red-500 focus:ring-red-500/20' : ''}`}
                    >
                        <div
                            ref={dragRef}
                            className="flex items-center gap-1.5 flex-1 min-w-0 overflow-x-auto flex-nowrap py-0.5 scrollbar-hide"
                            style={{ cursor: 'grab' }}
                            {...dragHandlers}
                        >
                            {selectedOptions.length === 0 ? (
                                <span className="truncate text-muted-foreground">Search or enter value...</span>
                            ) : (
                                <>
                                    {displayedOptions.map((opt: any) => (
                                        <span
                                            key={opt.value}
                                            className="inline-flex items-center gap-1.5 bg-[#F9FAFB] border border-[#EAECF0] text-[#344054] px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap flex-shrink-0"
                                        >
                                            {columnKey === 'assignee' ? (
                                                opt.avatar ? (
                                                    <img src={opt.avatar} alt={opt.label} className="w-4 h-4 rounded-full object-cover shrink-0" />
                                                ) : (
                                                    <div className="w-4 h-4 shrink-0">
                                                        <span className="bg-[#c4c4f6] flex size-full items-center justify-center rounded-full text-[#6363AE] text-[8px] font-semibold uppercase">
                                                            {opt.label?.charAt(0) || '?'}
                                                        </span>
                                                    </div>
                                                )
                                            ) : null}
                                            {opt.label}
                                            <X
                                                className="h-3 w-3 shrink-0 text-gray-400 hover:text-gray-600 cursor-pointer"
                                                onClick={(e) => handleRemove(e, opt.value)}
                                            />
                                        </span>
                                    ))}
                                    {extraCount > 0 && (
                                        <span className="inline-flex items-center bg-[#F9FAFB] border border-[#EAECF0] text-[#344054] px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap flex-shrink-0">
                                            +{extraCount}
                                        </span>
                                    )}
                                </>
                            )}
                        </div>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </button>
                </PopoverTrigger>
                <PopoverContent className="w-full min-w-[200px] p-0" align="start">
                    <Command shouldFilter={false}>
                        <CommandInput
                            placeholder="Search..."
                            className="h-9 text-xs"
                            value={search}
                            onValueChange={setSearch}
                        />
                        <CommandList>
                            {filteredOptions.length === 0 && (
                                <CommandEmpty className="py-2 text-center text-xs">No result found.</CommandEmpty>
                            )}
                            <CommandGroup>
                                {filteredOptions.map((opt: any) => {
                                    const isSelected = normalizedValues.includes(opt.value);
                                    return (
                                        <CommandItem
                                            key={opt.value}
                                            value={opt.label}
                                            onSelect={() => {
                                                handleToggleOption(opt);
                                            }}
                                            className="text-xs"
                                        >
                                            <div className="flex items-center gap-2 w-full">
                                                {columnKey === 'assignee' ? (
                                                    opt.avatar ? (
                                                        <img src={opt.avatar} alt={opt.label} className="w-5 h-5 rounded-full object-cover border border-gray-200 shrink-0" />
                                                    ) : (
                                                        <div className="w-5 h-5 shrink-0">
                                                            <span data-slot="avatar-fallback" className="bg-[#c4c4f6] flex size-full items-center justify-center rounded-full text-[#6363AE] text-[9px] font-semibold uppercase">
                                                                {opt.label?.charAt(0) || '?'}
                                                            </span>
                                                        </div>
                                                    )
                                                ) : null}
                                                <span className="flex-1">{opt.label}</span>
                                                {isSelected && (
                                                    <Check className="h-4 w-4 text-[#5555B6]" />
                                                )}
                                            </div>
                                        </CommandItem>
                                    );
                                })}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
            {validationError && (
                <p className="text-red-500 text-[10px] mt-1">{validationError}</p>
            )}
        </div>
    );
};

const AsyncComboboxInput = ({ value, onChange, columnKey, disabled, validationError }: any) => {
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");
    const [options, setOptions] = React.useState<{ value: string, label: string, avatar?: string }[]>([]);
    const [loading, setLoading] = React.useState(false);
    const [avatarMap, setAvatarMap] = React.useState<Record<string, string>>({});
    const { containerRef: dragRef, dragHandlers } = useDragScroll();

    // Normalize value to array
    const normalizedValues = React.useMemo(() => {
        if (Array.isArray(value)) {
            return value;
        }
        if (typeof value === 'string' && value.trim() !== '') {
            return [value];
        }
        return [];
    }, [value]);

    const displayCount = Math.min(normalizedValues.length, 2);
    const displayedValues = normalizedValues.slice(0, displayCount);
    const extraCount = normalizedValues.length - displayCount;

    React.useEffect(() => {
        if (!open) {
            setSearch("");
            setOptions([]);
            return;
        }
        if (!search) {
            setOptions([]);
            return;
        }

        const timeoutId = setTimeout(async () => {
            setLoading(true);
            try {
                const response = await axios.get(`/clients/filter-suggestions?column=${columnKey}&keyword=${encodeURIComponent(search)}`);
                setOptions(response.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [search, open, columnKey]);

    const handleAddValue = (val: string, avatar?: string) => {
        if (!normalizedValues.includes(val)) {
            if (avatar) {
                setAvatarMap(prev => ({ ...prev, [val]: avatar }));
            }
            onChange([val, ...normalizedValues]);
        }
        setSearch("");
    };

    const handleRemoveValue = (e: React.MouseEvent, val: string) => {
        e.stopPropagation();
        onChange(normalizedValues.filter((v: string) => v !== val));
    };

    return (
        <div className="flex-1 min-w-0">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        disabled={disabled}
                        className={`flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${validationError ? 'border-red-500 focus:ring-red-500/20' : ''}`}
                    >
                        <div
                            ref={dragRef}
                            className="flex items-center gap-1.5 flex-1 min-w-0 overflow-x-auto flex-nowrap py-0.5 scrollbar-hide"
                            style={{ cursor: 'grab' }}
                            {...dragHandlers}
                        >
                            {normalizedValues.length === 0 ? (
                                <span className="truncate text-muted-foreground">Search or enter value...</span>
                            ) : (
                                <>
                                    {displayedValues.map((val: string) => (
                                        <span
                                            key={val}
                                            className="inline-flex items-center gap-1.5 bg-[#F9FAFB] border border-[#EAECF0] text-[#344054] px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap flex-shrink-0"
                                        >
                                            {columnKey === 'name' ? (
                                                avatarMap[val] ? (
                                                    <img src={avatarMap[val]} alt={val} className="w-4 h-4 rounded-full object-cover shrink-0" />
                                                ) : (
                                                    <div className="w-4 h-4 shrink-0">
                                                        <span className="bg-[#c4c4f6] flex size-full items-center justify-center rounded-full text-[#6363AE] text-[8px] font-semibold uppercase">
                                                            {val.charAt(0) || '?'}
                                                        </span>
                                                    </div>
                                                )
                                            ) : null}
                                            {val}
                                            <X
                                                className="h-3 w-3 shrink-0 text-gray-400 hover:text-gray-600 cursor-pointer"
                                                onClick={(e) => handleRemoveValue(e, val)}
                                            />
                                        </span>
                                    ))}
                                    {extraCount > 0 && (
                                        <span className="inline-flex items-center bg-[#F9FAFB] border border-[#EAECF0] text-[#344054] px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap flex-shrink-0">
                                            +{extraCount}
                                        </span>
                                    )}
                                </>
                            )}
                        </div>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </button>
                </PopoverTrigger>
                <PopoverContent className="w-full min-w-[200px] p-0" align="start">
                    <Command shouldFilter={false}>
                        <CommandInput
                            placeholder="Type to search..."
                            className="h-9 text-xs"
                            value={search}
                            onValueChange={setSearch}
                        />
                        <CommandList>
                            {loading && <div className="py-3 text-center text-xs text-gray-500">Searching...</div>}
                            {!loading && search && options.length === 0 && (
                                <CommandEmpty className="py-2 text-center text-xs text-gray-500">No suggestions found.</CommandEmpty>
                            )}
                            <CommandGroup>
                                {/* Allow user to add whatever they typed */}
                                {search && !normalizedValues.includes(search) && (
                                    <CommandItem
                                        value={search}
                                        onSelect={() => {
                                            handleAddValue(search);
                                        }}
                                        className="text-xs font-semibold text-[#5555B6]"
                                    >
                                        Add "{search}"
                                    </CommandItem>
                                )}
                                {options.map((opt: any) => {
                                    const isSelected = normalizedValues.includes(opt.value);
                                    return (
                                        <CommandItem
                                            key={opt.value}
                                            value={opt.value}
                                            onSelect={() => {
                                                if (!isSelected) {
                                                    handleAddValue(opt.value, opt.avatar);
                                                }
                                            }}
                                            className="text-xs"
                                        >
                                            <div className="flex items-center gap-2 w-full">
                                                {columnKey === 'name' ? (
                                                    opt.avatar ? (
                                                        <img src={opt.avatar} alt={opt.label} className="w-5 h-5 rounded-full object-cover border border-gray-200 shrink-0" />
                                                    ) : (
                                                        <div className="w-5 h-5 shrink-0">
                                                            <span data-slot="avatar-fallback" className="bg-[#c4c4f6] flex size-full items-center justify-center rounded-full text-[#6363AE] text-[9px] font-semibold uppercase">
                                                                {opt.label?.charAt(0) || '?'}
                                                            </span>
                                                        </div>
                                                    )
                                                ) : null}
                                                <span className="flex-1">{opt.label}</span>
                                                {isSelected && (
                                                    <Check className="h-4 w-4 text-[#5555B6]" />
                                                )}
                                            </div>
                                        </CommandItem>
                                    );
                                })}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
            {validationError && (
                <p className="text-red-500 text-[10px] mt-1">{validationError}</p>
            )}
        </div>
    );
};

export default function DynamicValueInput({
    columnType,
    condition,
    value,
    onChange,
    options = [],
    validationError,
    disabled = false,
    columnKey,
}: DynamicValueInputProps) {
    // Render text input as interactive Async Combobox
    if (columnType === 'text') {
        return (
            <AsyncComboboxInput
                value={value}
                onChange={onChange}
                columnKey={columnKey}
                disabled={disabled}
                validationError={validationError}
            />
        );
    }

    // Render number input
    if (columnType === 'number') {
        return (
            <div className="flex-1 min-w-0">
                <Input
                    type="number"
                    placeholder="Enter number..."
                    value={typeof value === 'string' ? value : ''}
                    onChange={(e) => onChange(e.target.value)}
                    disabled={disabled}
                    className={`h-9 text-xs ${validationError ? 'border-red-500 focus-visible:ring-red-500/20 focus-visible:border-red-500' : ''}`}
                />
                {validationError && (
                    <p className="text-red-500 text-[10px] mt-1">{validationError}</p>
                )}
            </div>
        );
    }

    // Render date input
    if (columnType === 'date') {
        // For "between" condition, show two date pickers
        if (condition === 'between') {
            const dateRange: DateRange = typeof value === 'object' && !Array.isArray(value)
                ? value as DateRange
                : { from: '', to: '' };

            return (
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <Input
                            type="date"
                            value={dateRange.from}
                            onChange={(e) => onChange({ ...dateRange, from: e.target.value })}
                            disabled={disabled}
                            className={`h-9 text-xs flex-1 ${validationError ? 'border-red-500 focus-visible:ring-red-500/20 focus-visible:border-red-500' : ''}`}
                        />
                        <span className="text-xs text-gray-400 flex-shrink-0">to</span>
                        <Input
                            type="date"
                            value={dateRange.to}
                            onChange={(e) => onChange({ ...dateRange, to: e.target.value })}
                            disabled={disabled}
                            className={`h-9 text-xs flex-1 ${validationError ? 'border-red-500 focus-visible:ring-red-500/20 focus-visible:border-red-500' : ''}`}
                        />
                    </div>
                    {validationError && (
                        <p className="text-red-500 text-[10px] mt-1">{validationError}</p>
                    )}
                </div>
            );
        }

        // Single date picker
        return (
            <div className="flex-1 min-w-0">
                <Input
                    type="date"
                    value={typeof value === 'string' ? value : ''}
                    onChange={(e) => onChange(e.target.value)}
                    disabled={disabled}
                    className={`h-9 text-xs ${validationError ? 'border-red-500 focus-visible:ring-red-500/20 focus-visible:border-red-500' : ''}`}
                />
                {validationError && (
                    <p className="text-red-500 text-[10px] mt-1">{validationError}</p>
                )}
            </div>
        );
    }

    // Render select dropdown with multi-label button
    if (columnType === 'select') {
        return (
            <MultiLabelButton
                value={value}
                onChange={onChange}
                options={options}
                disabled={disabled}
                validationError={validationError}
                columnKey={columnKey}
            />
        );
    }

    // Render multi-select for multi-tag
    if (columnType === 'multi-tag') {
        const arrayValue = Array.isArray(value) ? value : [];

        return (
            <div className="flex-1 min-w-0">
                <SelectPills
                    options={options}
                    value={arrayValue}
                    onChange={(val) => onChange(val)}
                    placeholder="Select tags..."
                    disabled={disabled}
                    className={validationError ? '[&>div]:border-red-500' : ''}
                />
                {validationError && (
                    <p className="text-red-500 text-[10px] mt-1">{validationError}</p>
                )}
            </div>
        );
    }

    // Fallback
    return (
        <div className="flex-1 min-w-0">
            <Input
                type="text"
                placeholder="Enter value..."
                value={typeof value === 'string' ? value : ''}
                onChange={(e) => onChange(e.target.value)}
                disabled={disabled}
                className="h-9 text-xs"
            />
        </div>
    );
}

/**
 * Local styles to hide scrollbars while maintaining drag-to-scroll
 */
const scrollbarHideStyles = `
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
`;

if (typeof document !== 'undefined') {
    const existingTag = document.querySelector('style[data-scrollbar-hide]');
    if (!existingTag) {
        const styleTag = document.createElement('style');
        styleTag.setAttribute('data-scrollbar-hide', 'true');
        styleTag.textContent = scrollbarHideStyles;
        document.head.appendChild(styleTag);
    }
}
