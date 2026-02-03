import { useState, useRef, useEffect } from 'react';
import { Search, Inbox } from 'lucide-react';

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
    const [previewValue, setPreviewValue] = useState<string | null>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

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

    useEffect(() => {
        if (!isOpen) setPreviewValue(null);
    }, [isOpen]);

    const filtered = options.filter(c => c.toLowerCase().includes(search.toLowerCase()));

    const handleSelect = (val: string) => {
        onChange(val);
        setIsOpen(false);
        if (onClose) onClose();
        if (onConfirm) onConfirm();
    };

    const displayValue = (isOpen && previewValue) ? previewValue : (value || placeholder);

    return (
        <div ref={wrapperRef} className="relative w-full">
            {/* TRIGGER */}
            <div
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center justify-between w-full h-9 px-2 bg-white border border-blue-500 ring-2 ring-blue-100 rounded shadow-sm cursor-pointer transition-all`}
            >
                <span className={`text-[15px] ${displayValue !== placeholder ? 'text-gray-900' : 'text-gray-400'}`}>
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
                            className="w-full pl-9 pr-3 h-10 text-sm bg-white border border-gray-200 rounded-md focus:outline-none focus:border-[#5c5c9a]"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[240px] overflow-y-auto">
                        {/* EMPTY STATE */}
                        {filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-6 text-gray-400">
                                <Inbox className="size-8 mb-2 opacity-50" />
                                <span className="text-sm">{emptyMessage}</span>
                            </div>
                        ) : (
                            filtered.map((opt) => (
                                <div
                                    key={opt}
                                    onMouseEnter={() => setPreviewValue(opt)}
                                    onClick={() => handleSelect(opt)}
                                    className={`px-3 py-2.5 text-sm font-medium rounded-md cursor-pointer transition-colors hover:bg-gray-50 ${value === opt ? 'bg-[#F4F4F8]' : ''}`}
                                >
                                    <span className={value === opt ? 'font-bold text-gray-900' : 'text-gray-700'}>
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
