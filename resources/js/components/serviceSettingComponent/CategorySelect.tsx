import { useState, useRef, useEffect } from 'react';
import { Search, Inbox } from 'lucide-react'; // Tambahkan icon Inbox

interface CategorySelectProps {
    value?: string;
    onChange: (val: string) => void;
    options: string[];
    autoFocus?: boolean;
    onClose?: () => void;
    onConfirm?: () => void;
    dropUp?: boolean;
}

const CategorySelect = ({ value, onChange, options = [], autoFocus = false, onClose, onConfirm, dropUp = false }: CategorySelectProps) => {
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

    const handleSelect = (cat: string) => {
        onChange(cat);
        setIsOpen(false);
        if (onClose) onClose();
        if (onConfirm) onConfirm();
    };

    const displayValue = (isOpen && previewValue) ? previewValue : (value || "Select Category");

    return (
        <div ref={wrapperRef} className="relative w-full">
            {/* TRIGGER (Tetap sama) */}
            <div
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center justify-between w-full h-9 px-2 bg-white border border-blue-500 ring-2 ring-blue-100 rounded shadow-sm cursor-pointer transition-all`}
            >
                <span className={`text-[15px] ${displayValue !== "Select Category" ? 'text-gray-900' : 'text-gray-400'}`}>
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
                            placeholder="Type name..."
                            className="w-full pl-9 pr-3 h-10 text-sm bg-white border border-gray-200 rounded-md focus:outline-none focus:border-[#5c5c9a]"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[240px] overflow-y-auto">
                        {/* --- LOGIKA BARU: EMPTY STATE --- */}
                        {filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-6 text-gray-400">
                                <Inbox className="size-8 mb-2 opacity-50" />
                                <span className="text-sm">Category not found</span>
                            </div>
                        ) : (
                            filtered.map((cat) => (
                                <div
                                    key={cat}
                                    onMouseEnter={() => setPreviewValue(cat)}
                                    onClick={() => handleSelect(cat)}
                                    className={`px-3 py-2.5 text-sm font-medium rounded-md cursor-pointer transition-colors hover:bg-gray-50 ${value === cat ? 'bg-[#F4F4F8]' : ''}`}
                                >
                                    <span className={value === cat ? 'font-bold text-gray-900' : 'text-gray-700'}>
                                        {cat}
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

export default CategorySelect;