import { useState, useRef, useEffect } from 'react';
import { Search, X, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import axios from 'axios';

export interface ContactOption {
    id: string;
    name: string;
    email: string;
    type: string;
}

interface ContactSelectProps {
    selectedIds: string[];
    selectedItems?: ContactOption[]; // Added to maintain display of selected items
    onChange: (selectedIds: string[], selectedItems: ContactOption[]) => void;
    placeholder?: string;
    emptyMessage?: string;
}

const getBadgeStyle = (type: string) => {
    switch (type.toLowerCase()) {
        case "partner":
        case "partner's branch":
            return {
                bg: "bg-crm-success-50",
                text: "text-crm-success-600",
                border: "border-crm-success-200"
            };
        case "client":
            return {
                bg: "bg-blue-50",
                text: "text-crm-blue-normal",
                border: "border-blue-200"
            };
        case "internal team":
            return {
                bg: "bg-crm-primary-normal/10",
                text: "text-crm-primary-normal",
                border: "border-crm-primary-normal/20"
            };
        case "prospect":
            return {
                bg: "bg-crm-warning-50",
                text: "text-crm-warning-600",
                border: "border-crm-warning-200"
            };
        default:
            return {
                bg: "bg-gray-50",
                text: "text-gray-600",
                border: "border-gray-200"
            };
    }
};

export default function ContactSelect({
    selectedIds,
    selectedItems = [],
    onChange,
    placeholder = "Select contacts...",
    emptyMessage = "No contacts found"
}: ContactSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [options, setOptions] = useState<ContactOption[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);

    const wrapperRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    // Filtered available options (exclude already selected)
    const filteredOptions = options.filter(opt => !selectedIds.includes(opt.id));

    const fetchContacts = async (query = search) => {
        setIsLoading(true);
        try {
            const response = await axios.get(`/manage-email/search-contacts?q=${query}`);
            setOptions(response.data);
        } catch (error) {
            console.error("Failed to fetch contacts", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            fetchContacts(search);
        }, 300);
        return () => clearTimeout(debounceTimer);
    }, [search]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (isOpen) {
            if (searchInputRef.current) {
                setTimeout(() => {
                    searchInputRef.current?.focus();
                }, 50);
            }
            // Fetch initial data if empty
            if (options.length === 0) {
                fetchContacts("");
            }
        }
    }, [isOpen]);

    useEffect(() => {
        setHighlightedIndex(-1);
    }, [search, isOpen]);

    useEffect(() => {
        if (isOpen && highlightedIndex >= 0 && listRef.current) {
            const container = listRef.current;
            const highlightedEl = container.children[highlightedIndex] as HTMLElement;
            if (highlightedEl) {
                highlightedEl.scrollIntoView({ block: 'nearest' });
            }
        }
    }, [highlightedIndex, isOpen]);

    const handleSelect = (contact: ContactOption) => {
        const newIds = [...selectedIds, contact.id];
        const newItems = [...selectedItems, contact];
        onChange(newIds, newItems);
        setSearch("");
    };

    const handleRemove = (e: React.MouseEvent, idToRemove: string) => {
        e.stopPropagation();
        onChange(
            selectedIds.filter(id => id !== idToRemove),
            selectedItems.filter(item => item.id !== idToRemove)
        );
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightedIndex(prev => prev < filteredOptions.length - 1 ? prev + 1 : prev);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightedIndex(prev => prev > 0 ? prev - 1 : 0);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
                handleSelect(filteredOptions[highlightedIndex]);
            } else if (filteredOptions.length === 1 && search !== '') {
                handleSelect(filteredOptions[0]);
            }
        } else if (e.key === 'Escape') {
            setIsOpen(false);
        }
    };

    return (
        <div ref={wrapperRef} className="relative w-full">
            {/* Display / Trigger Field */}
            <div
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center justify-between min-h-8 w-full px-2 py-1 bg-gray-50 border rounded-md text-base cursor-pointer transition-all ${
                    isOpen ? 'border-crm-primary-normal ring-1 ring-crm-primary-normal' : 'border-gray-200 hover:border-gray-300'
                }`}
            >
                <div className="flex flex-wrap items-center gap-1 flex-1">
                    {selectedItems.length > 0 ? (
                        selectedItems.map(contact => (
                            <div
                                key={`chip-${contact.id}`}
                                className="flex items-center gap-1 px-1.5 py-0 bg-white border border-gray-200 rounded text-[11px] text-gray-700 font-medium shadow-xs active:scale-95 transition-transform"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {contact.name}
                                <button
                                    type="button"
                                    onClick={(e) => handleRemove(e, contact.id)}
                                    className="text-gray-400 hover:text-gray-600 focus:outline-none ml-0.5 rounded-full hover:bg-gray-100 p-0.5"
                                >
                                    <X className="h-2.5 w-2.5" />
                                </button>
                            </div>
                        ))
                    ) : (
                        <span className="text-gray-400 font-normal">{placeholder}</span>
                    )}
                </div>
                
                <div className="ml-1 flex items-center text-gray-400 scale-90">
                    {isOpen ? (
                        <div className="bg-gray-100 p-0.5 rounded-xs">
                            <ChevronUp className="h-3.5 w-3.5 text-gray-600" />
                        </div>
                    ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                    )}
                </div>
            </div>

            {/* Dropdown Content */}
            {isOpen && (
                <div className="absolute top-[calc(100%+4px)] left-0 w-full bg-white rounded-lg border border-gray-200 shadow-lg z-50 animate-in fade-in slide-in-from-top-1 duration-150 overflow-hidden">
                    {/* Search Field Inside Dropdown */}
                    <div className="px-2 pt-2 pb-1.5 border-b border-gray-50 bg-gray-50/30">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                            <input
                                ref={searchInputRef}
                                type="text"
                                className="w-full h-8 pl-8 pr-3 bg-white border border-gray-200 rounded-md text-base focus:border-crm-primary-normal focus:ring-1 focus:ring-crm-primary-normal outline-none transition-all placeholder:text-gray-400"
                                placeholder="Search here..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={handleKeyDown}
                                onClick={(e) => e.stopPropagation()}
                            />
                            {isLoading && (
                                <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 animate-spin" />
                            )}
                        </div>
                    </div>

                    {/* Options List */}
                    <div ref={listRef} className="max-h-[188px] overflow-y-auto custom-scrollbar">
                        {isLoading && options.length === 0 ? (
                            <div className="px-3 py-6 text-center">
                                <p className="text-xs text-gray-400">Searching...</p>
                            </div>
                        ) : filteredOptions.length === 0 ? (
                            <div className="px-3 py-6 text-center">
                                <p className="text-gray-400 text-base">{search ? emptyMessage : "Type to search contacts..."}</p>
                            </div>
                        ) : (
                            filteredOptions.map((opt, index) => {
                                const style = getBadgeStyle(opt.type);
                                return (
                                    <div
                                        key={`opt-${opt.id}`}
                                        onMouseEnter={() => setHighlightedIndex(index)}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleSelect(opt);
                                        }}
                                        className={`flex items-center justify-between px-3 py-2 cursor-pointer border-b border-gray-50 last:border-b-0 transition-colors ${
                                            highlightedIndex === index ? 'bg-gray-50' : 'bg-white'
                                        }`}
                                    >
                                        <div className="flex flex-col min-w-0 pr-3">
                                            <span className="text-[12px] font-semibold text-gray-900 truncate">
                                                {opt.name}
                                            </span>
                                            <span className="text-[11px] text-gray-500 truncate">
                                                {opt.email}
                                            </span>
                                        </div>
                                        <div className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-tight border ${style.bg} ${style.text} ${style.border}`}>
                                            {opt.type}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
