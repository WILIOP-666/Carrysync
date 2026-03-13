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
            badgeClass: 'bg-crm-success-50 text-crm-success-700 border-crm-success-200',
            dotClass: 'bg-crm-success-500'
        },
        {
            label: 'Inactive',
            badgeClass: 'bg-crm-danger-50 text-crm-danger-700 border-crm-danger-200',
            dotClass: 'bg-crm-danger-500'
        }
    ];

    return (
        <div ref={wrapperRef} className="relative w-full">
            <div
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center justify-between px-2 h-9 bg-white border border-crm-primary-normal ring-2 ring-crm-primary-normal/20 rounded shadow-sm cursor-pointer transition-all"
            >
                <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${value === 'Active' ? 'bg-crm-success-500' : 'bg-crm-danger-500'}`} />
                    <span className="text-[15px] font-medium text-crm-grey-h2">{value}</span>
                </div>
                <ChevronDown className="size-3.5 text-crm-grey-muted-text" />
            </div>

            {isOpen && (
                <div className={`absolute ${dropUp ? 'bottom-full mb-1' : 'top-full mt-1'} left-0 w-full min-w-[140px] bg-white border border-crm-stroke-light rounded-lg shadow-xl p-1.5 z-50 animate-in fade-in slide-in-from-top-1`}>
                    <div className="flex flex-col gap-1">
                        {options.map((opt) => (
                            <div
                                key={opt.label}
                                onClick={() => { onChange(opt.label); setIsOpen(false); if (onClose) onClose(); }}
                                className="px-2 py-1.5 rounded-md hover:bg-crm-hover-table-selection cursor-pointer transition-colors"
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