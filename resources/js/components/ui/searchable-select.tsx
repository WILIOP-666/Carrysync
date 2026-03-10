import { useState, useRef, useEffect } from 'react';
import { Search } from 'lucide-react';

interface SearchableSelectProps {
    value?: string;
    onChange: (val: string) => void;
    options: string[];
    autoFocus?: boolean;
    onClose?: () => void;
    onConfirm?: () => void;
    dropUp?: boolean;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyMessage?: string;
}

const SearchableSelect = ({
    value,
    onChange,
    options = [],
    autoFocus = false,
    onClose,
    onConfirm,
    dropUp = false,
    placeholder = "Select option...",
    searchPlaceholder = "Type name...",
    emptyMessage = "No results found"
}: SearchableSelectProps) => {
    const [isOpen, setIsOpen] = useState(autoFocus);
    const [search, setSearch] = useState("");
    const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            // @ts-ignore
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
                if (onClose) onClose();
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [onClose]);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    const filtered = options.filter(c => c.toLowerCase().includes(search.toLowerCase()));

    // Reset highlight when search changes
    useEffect(() => {
        setHighlightedIndex(-1);
    }, [search, isOpen]);

    // Handle scroll into view natively
    useEffect(() => {
        if (isOpen && highlightedIndex >= 0 && listRef.current) {
            const container = listRef.current;
            const highlightedEl = container.children[highlightedIndex] as HTMLElement;
            if (highlightedEl) {
                // Use native browser DOM nearest-neighbor scrolling calculations. This guarantees perfect bounds whether scrolling down or crawling back up.
                highlightedEl.scrollIntoView({ block: 'nearest' });
            }
        }
    }, [highlightedIndex, isOpen]);

    const handleSelect = (val: string) => {
        onChange(val);
        setIsOpen(false);
        setSearch("");
        if (onClose) onClose();
        if (onConfirm) onConfirm();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightedIndex(prev =>
                prev < filtered.length - 1 ? prev + 1 : prev
            );
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightedIndex(prev => prev > 0 ? prev - 1 : 0);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (highlightedIndex >= 0 && highlightedIndex < filtered.length) {
                handleSelect(filtered[highlightedIndex]);
            } else if (filtered.length === 1) {
                // Auto-select if there's only one option
                handleSelect(filtered[0]);
            }
        } else if (e.key === 'Escape') {
            setIsOpen(false);
            if (onClose) onClose();
        }
    };

    const displayValue = (value || placeholder);

    return (
        <div ref={wrapperRef} className="relative w-full">
            {/* TRIGGER */}
            <div
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center justify-between w-full h-9 px-3 bg-white border ${isOpen ? 'border-crm-primary-normal ring-2 ring-crm-primary-normal/20' : 'border-crm-stroke-hard hover:border-crm-primary-normal/50'} rounded shadow-sm cursor-pointer transition-all`}
            >
                <span className={`text-sm ${displayValue !== placeholder ? 'text-crm-grey-h1 font-medium' : 'text-crm-grey-muted-text'}`}>
                    {displayValue}
                </span>
            </div>

            {isOpen && (
                <div className={`absolute ${dropUp ? 'bottom-full mb-1' : 'top-full mt-1'} left-0 min-w-[320px] bg-white rounded-lg shadow-[0_10px_40px_-10px_rgba(0,0,0,0.2)] border border-gray-100 z-50 p-2 animate-in fade-in zoom-in-95 duration-100`}>
                    <div className="relative mb-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                        <input
                            ref={inputRef}
                            type="text"
                            placeholder={searchPlaceholder}
                            className="w-full pl-9 pr-3 h-9 text-sm text-crm-grey-h1 placeholder:text-crm-grey-muted-text bg-white border border-crm-stroke-hard rounded-md focus:outline-none focus:border-crm-primary-normal focus:ring-1 focus:ring-crm-primary-normal transition-shadow"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            onKeyDown={handleKeyDown}
                        />
                    </div>
                    <div ref={listRef} className="max-h-[240px] overflow-y-auto">
                        {/* EMPTY STATE */}
                        {filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-6 text-gray-400">
                                <div className="flex items-center justify-center w-[40px] h-[40px] border border-gray-200 rounded-xl mb-3 bg-white shadow-sm">
                                    <Search className="size-5 text-gray-400" strokeWidth={1.5} />
                                </div>
                                <span className="text-sm font-semibold text-gray-900">No Result Found</span>
                                <span className="text-xs mt-0.5 text-gray-500">
                                    {emptyMessage || "Please try a different keyword."}
                                </span>
                            </div>
                        ) : (
                            filtered.map((opt, index) => (
                                <div
                                    key={opt}
                                    onMouseEnter={() => {
                                        setHighlightedIndex(index);
                                    }}
                                    onClick={() => handleSelect(opt)}
                                    className={`px-3 py-2 text-sm rounded-md cursor-pointer transition-colors ${(value === opt || highlightedIndex === index) ? 'bg-crm-selected-table/50' : 'hover:bg-crm-grey-backdrop'}`}
                                >
                                    <span className={value === opt ? 'font-medium text-crm-primary-normal' : 'text-crm-grey-h1'}>
                                        {opt}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SearchableSelect;
