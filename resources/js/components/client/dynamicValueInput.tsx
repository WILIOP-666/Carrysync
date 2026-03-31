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
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import SelectPills from '@/components/ui/select-pills';
import type { ColumnType, SelectOption, DateRange } from '@/types/filter';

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

const AsyncComboboxInput = ({ value, onChange, columnKey, disabled, validationError }: any) => {
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");
    const [options, setOptions] = React.useState<{value: string, label: string, avatar?: string}[]>([]);
    const [loading, setLoading] = React.useState(false);

    // Track selected options with their full data (label, avatar)
    const [selectedItems, setSelectedItems] = React.useState<{value: string, label: string, avatar?: string}[]>([]);

    // Initialize selectedItems from value if it's already an array or a string
    React.useEffect(() => {
        if (Array.isArray(value)) {
            // This is a bit tricky since we only have values, not labels/avatars.
            // But if they were already selected, they might be in our current options or selectedItems.
        } else if (typeof value === 'string' && value && selectedItems.length === 0) {
            // setSelectedItems([{ value, label: value }]);
        }
    }, [value]);

    const handleSelect = (item: {value: string, label: string, avatar?: string}) => {
        const isArray = Array.isArray(value);
        if (isArray) {
            const exists = value.find((v: string) => v === item.value);
            if (exists) {
                const newValue = value.filter((v: string) => v !== item.value);
                onChange(newValue);
                setSelectedItems(prev => prev.filter(i => i.value !== item.value));
            } else {
                onChange([...value, item.value]);
                setSelectedItems(prev => [...prev, item]);
            }
        } else {
            onChange(item.value);
            setSelectedItems([item]);
            setOpen(false);
        }
    };

    const removeItem = (val: string) => {
        if (Array.isArray(value)) {
            onChange(value.filter((v: string) => v !== val));
            setSelectedItems(prev => prev.filter(i => i.value !== val));
        } else {
            onChange('');
            setSelectedItems([]);
        }
    };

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

    return (
        <div className="flex-1 min-w-0">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <div
                        className={`flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-1.5 py-1 text-xs shadow-sm ring-offset-background focus-within:ring-1 focus-within:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${validationError ? 'border-red-500 focus-within:ring-red-500/20' : ''}`}
                        onClick={() => !disabled && setOpen(true)}
                    >
                        <div className="flex items-center gap-1 flex-1 min-w-0 overflow-x-auto no-scrollbar flex-nowrap">
                            {selectedItems.length > 0 ? (
                                selectedItems.map((item) => (
                                    <span
                                        key={item.value}
                                        className="inline-flex items-center gap-1 bg-[#F9FAFB] border border-[#EAECF0] text-[#344054] px-2 py-0.5 rounded-md text-[10px] font-medium whitespace-nowrap shrink-0"
                                    >
                                        {item.avatar ? (
                                            <img src={item.avatar} alt={item.label} className="w-3.5 h-3.5 rounded-full object-cover shrink-0" />
                                        ) : (
                                            <div className="w-3.5 h-3.5 shrink-0 bg-[#c4c4f6] flex items-center justify-center rounded-full text-[#6363AE] text-[7px] font-semibold uppercase">
                                                {item.label.charAt(0) || '?'}
                                            </div>
                                        )}
                                        {item.label}
                                        <X
                                            className="h-2.5 w-2.5 ml-0.5 cursor-pointer text-gray-400 hover:text-gray-600"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                removeItem(item.value);
                                            }}
                                        />
                                    </span>
                                ))
                            ) : (
                                <span className="text-muted-foreground px-1.5">Search...</span>
                            )}
                        </div>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </div>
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
                                {/* Allow user to select whatever they typed */}
                                {search && !options.find(o => o.value === search) && (
                                    <CommandItem
                                        value={search}
                                        onSelect={() => {
                                            handleSelect({ value: search, label: search });
                                        }}
                                        className="text-xs font-semibold text-[#5555B6]"
                                    >
                                        Use "{search}"
                                    </CommandItem>
                                )}
                                {options.map((opt: any) => (
                                    <CommandItem
                                        key={opt.value}
                                        value={opt.value}
                                        onSelect={() => {
                                            handleSelect(opt);
                                        }}
                                        className="text-xs"
                                    >

                                        {columnKey === 'name' ? (
                                            <div className="flex items-center gap-2">
                                                <div className="w-5 h-5 shrink-0">
                                                    <span data-slot="avatar-fallback" className="bg-[#c4c4f6] flex size-full items-center justify-center rounded-full text-[#6363AE] text-[9px] font-semibold uppercase">
                                                        {opt.label?.charAt(0) || '?'}
                                                    </span>
                                                </div>
                                                <span>{opt.label}</span>
                                            </div>
                                        ) : (
                                            opt.label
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

    // Render select dropdown
    if (columnType === 'select') {
        if (columnKey === 'name' || columnKey === 'assignee') {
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
        return (
            <ComboboxInput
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
