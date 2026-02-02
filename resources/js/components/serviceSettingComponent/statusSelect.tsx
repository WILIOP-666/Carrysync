import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface StatusSelectProps {
    value: string;
    onChange: (val: string) => void;
    autoFocus?: boolean;
    onClose?: () => void;
    dropUp?: boolean;
}

const StatusSelect = ({
    value,
    onChange,
    autoFocus = false,
    onClose,
    dropUp = false
}: StatusSelectProps) => {
    const [isOpen, setIsOpen] = useState(autoFocus);
    const wrapperRef = useRef<HTMLDivElement>(null);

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

    const options = [
        {
            label: 'Active',
            badgeClass: 'bg-green-50 text-green-700 border-green-200',
            dotClass: 'bg-green-500'
        },
        {
            label: 'Inactive',
            badgeClass: 'bg-red-50 text-red-700 border-red-200',
            dotClass: 'bg-red-500'
        }
    ];

    return (
        // UBAH DISINI: Hapus 'max-w-[140px]' agar full width
        <div ref={wrapperRef} className="relative w-full">
            <div
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center justify-between px-2 h-9 bg-white border border-blue-500 ring-2 ring-blue-100 rounded shadow-sm cursor-pointer transition-all"
            >
                <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${value === 'Active' ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className="text-[15px] font-medium text-gray-700">{value}</span>
                </div>
                <ChevronDown className="size-3.5 text-gray-400" />
            </div>

            {isOpen && (
                // UBAH DISINI: 'w-full' agar lebar dropdown sama dengan trigger
                <div className={`absolute ${dropUp ? 'bottom-full mb-1' : 'top-full mt-1'} left-0 w-full min-w-[140px] bg-white border border-gray-100 rounded-lg shadow-xl p-1.5 z-50 animate-in fade-in slide-in-from-top-1`}>
                    <div className="flex flex-col gap-1">
                        {options.map((opt) => (
                            <div
                                key={opt.label}
                                onClick={() => { onChange(opt.label); setIsOpen(false); if (onClose) onClose(); }}
                                className="px-2 py-1.5 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
                            >
                                <div className={`inline-flex items-center gap-2 px-3 py-0.5 rounded-full border ${opt.badgeClass}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${opt.dotClass}`} />
                                    <span className="text-sm font-medium">{opt.label}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default StatusSelect;