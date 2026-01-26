import { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';

interface InlineEditProps {
    value: string;
    onSave: (val: string) => void;
    className?: string;
    inputClassName?: string;
    placeholder?: string;
}

export default function InlineEdit({
    value,
    onSave,
    className = "",
    inputClassName = "",
    placeholder = "Enter text..."
}: InlineEditProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [tempValue, setTempValue] = useState(value);
    const inputRef = useRef<HTMLInputElement>(null);

    // Reset tempValue jika props value berubah
    useEffect(() => {
        setTempValue(value);
    }, [value]);

    // Auto focus saat mode edit aktif
    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isEditing]);

    const handleSave = () => {
        if (tempValue.trim() !== "") {
            onSave(tempValue);
        } else {
            setTempValue(value); // Revert jika kosong
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleSave();
        if (e.key === 'Escape') {
            setTempValue(value);
            setIsEditing(false);
        }
    };

    if (isEditing) {
        return (
            <div className="relative flex items-center w-full max-w-sm">
                <Input
                    ref={inputRef}
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                    onBlur={handleSave}
                    onKeyDown={handleKeyDown}
                    className={`h-8 py-1 px-2 text-sm bg-white border-blue-500 ring-2 ring-blue-100 shadow-sm ${inputClassName}`}
                    placeholder={placeholder}
                />
            </div>
        );
    }

    return (
        <span
            onClick={(e) => {
                e.stopPropagation(); // Mencegah trigger parent (seperti collapse)
                setIsEditing(true);
            }}
            className={`cursor-text hover:bg-gray-100 hover:text-gray-900 rounded px-1 -ml-1 transition-colors duration-200 border border-transparent hover:border-gray-200 ${className}`}
            title="Click to edit"
        >
            {value}
        </span>
    );
}
